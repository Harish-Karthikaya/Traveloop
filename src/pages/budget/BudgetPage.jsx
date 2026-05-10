import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, TrendingDown, AlertTriangle, Plus, Trash2, ChevronDown, Loader2 } from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { fetchTrips, fetchExpenses, addExpense, deleteExpense } from '../../lib/db';
import { formatCurrency } from '../../lib/utils';
import { budgetOverview, trips as mockTripsData } from '../../data/mockData';

const CATEGORY_COLORS = {
  'Hotel / Stay': '#3b82f6',
  'Transport': '#f97316',
  'Food & Dining': '#10b981',
  'Activities': '#f59e0b',
  'Shopping': '#8b5cf6',
  'Other': '#64748b',
};
const CATEGORIES = Object.keys(CATEGORY_COLORS);

const MOCK_CAT_MAP = {
  'Stay': 'Hotel / Stay',
  'Transport': 'Transport',
  'Food': 'Food & Dining',
  'Activities': 'Activities',
  'Shopping': 'Shopping'
};

function AddExpenseModal({ trips, onSave, onClose }) {
  const [form, setForm] = useState({ trip_id: trips[0]?.id || '', category: CATEGORIES[0], description: '', amount: '', expense_date: new Date().toISOString().split('T')[0] });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.amount || !form.category) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="card p-6 w-full max-w-md mx-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 dark:text-white">Add Expense</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">✕</button>
        </div>
        <div className="space-y-3">
          {trips.length > 0 && (
            <div>
              <label className="label-text mb-1 block">Trip</label>
              <select value={form.trip_id} onChange={(e) => setForm(f => ({ ...f, trip_id: e.target.value }))} className="input-field">
                <option value="">No specific trip</option>
                {trips.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="label-text mb-1 block">Category</label>
            <select value={form.category} onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))} className="input-field">
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label-text mb-1 block">Description</label>
            <input type="text" value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} placeholder="e.g. Hotel booking, Paris" className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text mb-1 block">Amount (₹)</label>
              <input type="number" value={form.amount} onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))} placeholder="0" min="0" className="input-field" autoFocus />
            </div>
            <div>
              <label className="label-text mb-1 block">Date</label>
              <input type="date" value={form.expense_date} onChange={(e) => setForm(f => ({ ...f, expense_date: e.target.value }))} className="input-field" />
            </div>
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving || !form.amount} className="btn-primary">
            {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Plus className="w-4 h-4" />}
            Add Expense
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BudgetPage() {
  const { session } = useApp();
  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState('all');
  const [isMock, setIsMock] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) return;
    const uid = session.user.id;
    Promise.all([fetchTrips(uid), fetchExpenses(uid)])
      .then(([t, e]) => { 
        setTrips(t && t.length > 0 ? t : mockTripsData.map(trip => ({ id: trip.id, title: trip.name, budget: trip.budget })));
        
        if (!e || e.length === 0) {
          setIsMock(true);
          const mockExp = [];
          budgetOverview.categories.forEach(c => {
            mockExp.push({
              id: `mock-${c.name}`,
              category: MOCK_CAT_MAP[c.name] || c.name,
              description: `Example ${c.name} expense`,
              amount: c.amount,
              expense_date: new Date().toISOString().split('T')[0],
              isMock: true
            });
          });
          setExpenses(mockExp);
        } else {
          setIsMock(false);
          setExpenses(e); 
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [session]);

  const filtered = selectedTripId === 'all' ? expenses : expenses.filter(e => e.trip_id === selectedTripId);

  const byCategory = CATEGORIES.map(cat => ({
    name: cat,
    amount: filtered.filter(e => e.category === cat).reduce((s, e) => s + parseFloat(e.amount || 0), 0),
    color: CATEGORY_COLORS[cat],
  })).filter(c => c.amount > 0);

  const totalSpent = filtered.reduce((s, e) => s + parseFloat(e.amount || 0), 0);
  const selectedTrip = trips.find(t => t.id === selectedTripId);
  
  const totalBudget = selectedTripId === 'all'
    ? (trips.reduce((s, t) => s + parseFloat(t.budget || 0), 0) || budgetOverview.total)
    : parseFloat(selectedTrip?.budget || 0);
  
  const remaining = totalBudget - totalSpent;

  const dailyMap = {};
  filtered.slice(-14).forEach(e => {
    const d = e.expense_date || (e.created_at ? e.created_at.split('T')[0] : 'Unknown');
    dailyMap[d] = (dailyMap[d] || 0) + parseFloat(e.amount || 0);
  });
  const dailyData = Object.entries(dailyMap).slice(-7).map(([date, actual]) => ({
    day: date !== 'Unknown' ? new Date(date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) : '?',
    actual,
  }));

  const handleAddExpense = async (form) => {
    try {
      const saved = await addExpense(session.user.id, {
        trip_id: form.trip_id || null,
        category: form.category,
        description: form.description,
        amount: parseFloat(form.amount),
        expense_date: form.expense_date,
      });
      if (isMock) {
        setExpenses([saved]);
        setIsMock(false);
      } else {
        setExpenses(prev => [saved, ...prev]);
      }
      setShowModal(false);
    } catch (err) { console.error(err); }
  };

  const handleDeleteExpense = async (id) => {
    if (id.toString().startsWith('mock')) return;
    setExpenses(prev => prev.filter(e => e.id !== id));
    try { await deleteExpense(id); } catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Budget & Expenses {isMock && <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 text-xs ml-2">EXAMPLE MODE</span>}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Track your spending across all trips</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <select value={selectedTripId} onChange={(e) => setSelectedTripId(e.target.value)} className="input-field appearance-none pr-8 w-48">
              <option value="all">All Trips</option>
              {trips.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary"><Plus className="w-4 h-4" /> Add Expense</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Budget', value: formatCurrency(totalBudget), icon: DollarSign, color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' },
          { label: 'Total Spent', value: formatCurrency(totalSpent), icon: TrendingUp, color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' },
          { label: remaining >= 0 ? 'Remaining' : 'Over Budget', value: formatCurrency(Math.abs(remaining)), icon: remaining >= 0 ? TrendingDown : AlertTriangle, color: remaining >= 0 ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' },
          { label: 'Budget Used', value: totalBudget > 0 ? `${Math.round((totalSpent / totalBudget) * 100)}%` : '—', icon: DollarSign, color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.color}`}><s.icon className="w-5 h-5" /></div>
            <div><p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p><div className="text-base font-bold text-slate-900 dark:text-white">{loading ? <Loader2 className="w-4 h-4 animate-spin inline" /> : s.value}</div></div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="section-title mb-4">Spending by Category</h2>
          {loading ? <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary-500" /></div> :
            byCategory.length > 0 ? (
              <div className="space-y-3">
                {byCategory.map(cat => {
                  const pct = totalBudget > 0 ? Math.round((cat.amount / totalBudget) * 100) : 0;
                  return (
                    <div key={cat.name}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                          <span className="text-sm text-slate-700 dark:text-slate-200">{cat.name}</span>
                        </div>
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(cat.amount)}</span>
                      </div>
                      <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: cat.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : <p className="text-slate-400 text-sm text-center py-6">No expenses logged yet. Click "Add Expense" to start tracking!</p>
          }
        </div>

        <div className="card p-5">
          <h2 className="section-title mb-4">Budget Distribution</h2>
          {byCategory.length > 0 ? (
            <>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byCategory} cx="50%" cy="50%" outerRadius={80} dataKey="amount" paddingAngle={2}>
                      {byCategory.map((c, i) => <Cell key={i} fill={c.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {byCategory.map(cat => (
                  <div key={cat.name} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{cat.name.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-48">
              <p className="text-slate-400 text-sm">Add expenses to see distribution</p>
            </div>
          )}
        </div>
      </div>

      {dailyData.length > 0 && (
        <div className="card p-5">
          <h2 className="section-title mb-1">Daily Spending</h2>
          <p className="text-xs text-slate-400 mb-4">Your actual expenses over the last 7 days</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                <Bar dataKey="actual" fill="#3b82f6" name="Spent" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="card p-5">
          <h2 className="section-title mb-4">Recent Transactions</h2>
          <div className="space-y-2">
            {filtered.slice(0, 10).map(exp => (
              <div key={exp.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0 group">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: CATEGORY_COLORS[exp.category] || '#64748b' }} />
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{exp.description || exp.category}</p>
                    <p className="text-xs text-slate-400">{exp.category} · {exp.expense_date || (exp.created_at ? exp.created_at.split('T')[0] : 'Unknown')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(exp.amount)}</span>
                  {!exp.isMock && (
                    <button onClick={() => handleDeleteExpense(exp.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {remaining < 0 && (
        <div className="card p-4 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-800 dark:text-red-300 text-sm">Over Budget Alert</p>
              <p className="text-red-600 dark:text-red-400 text-xs mt-0.5">You have exceeded your budget by {formatCurrency(Math.abs(remaining))}. Consider adjusting your spending plan.</p>
            </div>
          </div>
        </div>
      )}

      {showModal && <AddExpenseModal trips={trips} onSave={handleAddExpense} onClose={() => setShowModal(false)} />}
    </div>
  );
}
