import { useState, useEffect } from 'react';
import { Plus, Trash2, RotateCcw, Package, CheckSquare, Loader2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { fetchChecklist, addChecklistItem, toggleChecklistItem, deleteChecklistItem } from '../../lib/db';

const QUICK_ADDS = ['Sunscreen', 'Power Bank', 'Travel Pillow', 'Snacks', 'Passport', 'Travel Adapter', 'First Aid Kit', 'Earphones'];

function CategorySection({ name, items, onToggle, onDelete }) {
  const packed = items.filter((i) => i.packed).length;
  const total = items.length;
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900 dark:text-white text-sm">{name}</span>
          <span className="text-xs text-slate-400 dark:text-slate-500">{packed}/{total}</span>
        </div>
        <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-600 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${total > 0 ? (packed / total) * 100 : 0}%` }} />
        </div>
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors group">
            <input type="checkbox" checked={item.packed} onChange={() => onToggle(item.id, !item.packed)} className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer" />
            <span className={`flex-1 text-sm transition-colors ${item.packed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>{item.item}</span>
            <button onClick={() => onDelete(item.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        ))}
        {items.length === 0 && <p className="px-4 py-3 text-xs text-slate-400">No items yet.</p>}
      </div>
    </div>
  );
}

export default function PackingChecklistPage() {
  const { session } = useApp();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newItem, setNewItem] = useState({ show: false, category: 'General', text: '' });
  const [categories] = useState(['General', 'Documents', 'Clothing', 'Electronics', 'Health', 'Toiletries']);

  useEffect(() => {
    if (!session?.user?.id) return;
    fetchChecklist(session.user.id).then(setItems).catch(console.error).finally(() => setLoading(false));
  }, [session]);

  const grouped = categories.reduce((acc, cat) => {
    acc[cat] = items.filter((i) => i.category === cat);
    return acc;
  }, {});

  const packedCount = items.filter((i) => i.packed).length;
  const totalCount = items.length;
  const progress = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  const handleToggle = async (id, packed) => {
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, packed } : i));
    try { await toggleChecklistItem(id, packed); } catch (e) { console.error(e); }
  };

  const handleDelete = async (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    try { await deleteChecklistItem(id); } catch (e) { console.error(e); }
  };

  const handleAdd = async (itemName, category = 'General') => {
    if (!itemName.trim()) return;
    try {
      const saved = await addChecklistItem(session.user.id, { item: itemName, category, packed: false });
      setItems((prev) => [...prev, saved]);
    } catch (e) { console.error(e); }
  };

  const confirmAdd = () => {
    handleAdd(newItem.text, newItem.category);
    setNewItem((n) => ({ ...n, show: false, text: '' }));
  };

  const resetAll = async () => {
    const unpacked = items.map((i) => ({ ...i, packed: false }));
    setItems(unpacked);
    try {
      await Promise.all(items.filter((i) => i.packed).map((i) => toggleChecklistItem(i.id, false)));
    } catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Packing Checklist</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Stay organized for your trip</p>
        </div>
        <button onClick={() => setNewItem((n) => ({ ...n, show: true }))} className="btn-primary"><Plus className="w-4 h-4" /> Add Item</button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          {/* Progress Bar */}
          <div className="card p-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Progress: {packedCount}/{totalCount} items packed</span>
              <div className="flex gap-2">
                <button onClick={resetAll} className="btn-secondary flex items-center gap-1.5 text-xs"><RotateCcw className="w-3.5 h-3.5" /> Reset</button>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs text-slate-500">{progress}% complete</span>
                <span className="text-xs font-bold text-primary-600 dark:text-primary-400">{progress}%</span>
              </div>
              <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-primary-600 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16"><Loader2 className="w-7 h-7 animate-spin text-primary-500" /></div>
          ) : (
            <div className="space-y-3">
              {categories.map((cat) => (
                <CategorySection key={cat} name={cat} items={grouped[cat] || []} onToggle={handleToggle} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-3"><Package className="w-4 h-4 text-primary-600 dark:text-primary-400" /><h2 className="section-title">Packing Stats</h2></div>
            <div className="space-y-3">
              {categories.map((cat) => {
                const catItems = grouped[cat] || [];
                const p = catItems.filter((i) => i.packed).length;
                const t = catItems.length;
                const pct = t > 0 ? Math.round((p / t) * 100) : 0;
                return (
                  <div key={cat}>
                    <div className="flex justify-between items-center mb-1"><span className="text-xs font-medium text-slate-700 dark:text-slate-200">{cat}</span><span className="text-xs text-slate-400">{p}/{t}</span></div>
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center gap-2 mb-3"><CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /><h2 className="section-title">Quick Add</h2></div>
            <div className="space-y-2">
              {QUICK_ADDS.map((item) => (
                <button key={item} onClick={() => handleAdd(item)} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors text-left">
                  <Plus className="w-3.5 h-3.5 text-primary-500" /> {item}
                </button>
              ))}
            </div>
          </div>

          <div className="card p-4 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800">
            <h2 className="section-title text-emerald-800 dark:text-emerald-300 mb-2">💡 Packing Tips</h2>
            <ul className="space-y-1.5 text-xs text-emerald-700 dark:text-emerald-400">
              <li>• Roll clothes to save space</li>
              <li>• Pack documents in carry-on</li>
              <li>• Keep liquids under 100ml</li>
              <li>• Bring a universal adapter</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Add item modal */}
      {newItem.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="card p-6 w-80 space-y-4">
            <h3 className="font-semibold text-slate-900 dark:text-white">Add Item</h3>
            <div>
              <label className="label-text mb-1.5 block">Category</label>
              <select value={newItem.category} onChange={(e) => setNewItem((n) => ({ ...n, category: e.target.value }))} className="input-field">
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <input type="text" value={newItem.text} onChange={(e) => setNewItem((n) => ({ ...n, text: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && confirmAdd()} placeholder="Item name..." className="input-field" autoFocus />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setNewItem((n) => ({ ...n, show: false, text: '' }))} className="btn-secondary text-sm">Cancel</button>
              <button onClick={confirmAdd} className="btn-primary text-sm">Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
