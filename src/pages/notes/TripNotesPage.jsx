import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ChevronDown, X, Save, StickyNote, Calendar, Loader2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { fetchNotes, saveNote, deleteNote as dbDeleteNote } from '../../lib/db';

function NoteCard({ note, onEdit, onDelete }) {
  return (
    <div className="card p-4 hover:shadow-card-hover transition-shadow group">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 dark:text-white text-sm">{note.title}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{note.content}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">
              {new Date(note.updated_at || note.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button onClick={() => onEdit(note)} className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
          <button onClick={() => onDelete(note.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      </div>
    </div>
  );
}

function NoteModal({ note, onSave, onClose }) {
  const [form, setForm] = useState({ title: note?.title || '', content: note?.content || '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    await onSave({ ...note, ...form });
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="card p-6 w-full max-w-md mx-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 dark:text-white">{note ? 'Edit Note' : 'Add Note'}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-3">
          <input type="text" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Note title..." className="input-field" autoFocus />
          <textarea value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} placeholder="Write your note here..." rows={4} className="input-field resize-none" />
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving || !form.title.trim()} className="btn-primary">
            {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
            Save Note
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TripNotesPage() {
  const { session } = useApp();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | noteObject

  useEffect(() => {
    if (!session?.user?.id) return;
    fetchNotes(session.user.id).then(setNotes).catch(console.error).finally(() => setLoading(false));
  }, [session]);

  const handleSave = async (form) => {
    try {
      const saved = await saveNote(session.user.id, form);
      if (form.id) {
        setNotes((n) => n.map((note) => note.id === saved.id ? saved : note));
      } else {
        setNotes((n) => [saved, ...n]);
      }
      setModal(null);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this note?')) return;
    try { await dbDeleteNote(id); setNotes((n) => n.filter((note) => note.id !== id)); } catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Trip Notes</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Jot down important details for your trips</p>
        </div>
        <button onClick={() => setModal('add')} className="btn-primary"><Plus className="w-4 h-4" /> Add Note</button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Notes feed */}
        <div className="xl:col-span-2 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>
          ) : (
            <div className="space-y-3">
              {notes.map((note) => (
                <NoteCard key={note.id} note={note} onEdit={(n) => setModal(n)} onDelete={handleDelete} />
              ))}
              {!notes.length && (
                <div className="card p-12 text-center">
                  <StickyNote className="w-10 h-10 text-slate-200 dark:text-slate-700 mx-auto mb-3" />
                  <p className="text-slate-400 text-sm">No notes yet. <button onClick={() => setModal('add')} className="text-primary-600 hover:underline">Add one!</button></p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-3">
              <StickyNote className="w-4 h-4 text-primary-600 dark:text-primary-400" />
              <h2 className="section-title">Notes Summary</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center">
                <p className="text-xl font-bold text-slate-900 dark:text-white">{notes.length}</p>
                <p className="text-xs text-slate-400">Total Notes</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-center">
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {new Set(notes.map((n) => new Date(n.created_at).toLocaleDateString())).size}
                </p>
                <p className="text-xs text-slate-400">Days Written</p>
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="section-title">Recent Notes</h2>
            </div>
            <div className="space-y-2">
              {notes.slice(0, 5).map((note) => (
                <div key={note.id} className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <span className="text-sm text-slate-700 dark:text-slate-200 truncate flex-1">{note.title}</span>
                  <button onClick={() => setModal(note)} className="text-xs text-primary-500 hover:underline ml-2 flex-shrink-0">Edit</button>
                </div>
              ))}
              {!notes.length && <p className="text-xs text-slate-400">No notes yet.</p>}
            </div>
          </div>

          <div className="card p-4">
            <h2 className="section-title mb-3">Quick Note</h2>
            <button onClick={() => setModal('add')} className="w-full btn-primary text-sm justify-center"><Plus className="w-3.5 h-3.5" /> New Note</button>
          </div>
        </div>
      </div>

      {modal && (
        <NoteModal note={modal === 'add' ? null : modal} onSave={handleSave} onClose={() => setModal(null)} />
      )}
    </div>
  );
}
