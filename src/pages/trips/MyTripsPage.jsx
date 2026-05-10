import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, DollarSign, MoreHorizontal, PlusCircle, Eye, Edit, Trash2, Loader2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { fetchTrips, deleteTrip } from '../../lib/db';
import { formatCurrency } from '../../lib/utils';
import { trips as mockTrips } from '../../data/mockData';

const STATUS_COLORS = {
  planned: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  ongoing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  completed: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};

function TripCard({ trip, onDelete, isMock }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (isMock) {
      alert("This is example data. You can only delete trips you've created!");
      return;
    }
    if (!window.confirm(`Delete "${trip.title}"? This cannot be undone.`)) return;
    setDeleting(true);
    await onDelete(trip.id);
  };

  return (
    <div className="card overflow-hidden hover:shadow-card-hover transition-shadow">
      <div className="flex">
        <div className="w-28 h-24 flex-shrink-0 bg-slate-200 dark:bg-slate-700 overflow-hidden">
          {trip.cover_image ? (
            <img src={trip.cover_image} alt={trip.title} className="w-full h-full object-cover" onError={(e) => { e.target.style.display='none'; }} />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center">
              <MapPin className="w-6 h-6 text-white/60" />
            </div>
          )}
        </div>
        <div className="flex-1 p-3 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-slate-900 dark:text-white text-sm truncate">{trip.title}</h3>
                <span className={`badge text-xs px-2 py-0.5 ${STATUS_COLORS[trip.status] || STATUS_COLORS.planned}`}>
                  {trip.status?.charAt(0).toUpperCase() + trip.status?.slice(1) || 'Planned'}
                </span>
                {isMock && <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 text-[10px]">EXAMPLE</span>}
              </div>
              <div className="mt-1 space-y-0.5">
                {trip.destination && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><MapPin className="w-3 h-3" /> {trip.destination}</div>
                )}
                {trip.start_date && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Calendar className="w-3 h-3" />
                    {new Date(trip.start_date).toLocaleDateString('en-IN', { day:'2-digit', month:'short' })}
                    {trip.end_date && ` – ${new Date(trip.end_date).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}`}
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <DollarSign className="w-3 h-3" /> {formatCurrency(trip.budget || 0)}
                </div>
              </div>
            </div>
            <div className="relative flex-shrink-0">
              <button onClick={() => setMenuOpen(!menuOpen)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
                {deleting ? <Loader2 className="w-4 h-4 animate-spin text-slate-400" /> : <MoreHorizontal className="w-4 h-4 text-slate-400" />}
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-1 w-36 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg z-20 overflow-hidden">
                    <button onClick={() => { navigate(`/trips/${trip.id}`); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"><Eye className="w-3.5 h-3.5" /> View</button>
                    {!isMock && (
                      <button onClick={() => { navigate(`/trips/${trip.id}/build`); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"><Edit className="w-3.5 h-3.5" /> Edit</button>
                    )}
                    <button onClick={() => { setMenuOpen(false); handleDelete(); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, items, onDelete }) {
  if (!items.length) return null;
  return (
    <div>
      <h2 className="section-title mb-3">{title}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {items.map((trip) => <TripCard key={trip.id} trip={trip} onDelete={onDelete} isMock={trip.isMock} />)}
      </div>
    </div>
  );
}

export default function MyTripsPage() {
  const navigate = useNavigate();
  const { session } = useApp();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!session?.user?.id) return;
    fetchTrips(session.user.id)
      .then((data) => {
        if (data.length === 0) {
          setTrips(mockTrips.map(t => ({
            id: t.id,
            title: t.name,
            destination: t.destination,
            start_date: t.startDate,
            end_date: t.endDate,
            budget: t.budget,
            cover_image: t.coverImage,
            status: t.status,
            isMock: true
          })));
        } else {
          setTrips(data);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [session]);

  const handleDelete = async (id) => {
    try { await deleteTrip(id); setTrips((t) => t.filter((trip) => trip.id !== id)); } catch (e) { console.error(e); }
  };

  const filtered = trips.filter((t) =>
    (filter === 'all' || t.status === filter) &&
    ((t.title || '').toLowerCase().includes(search.toLowerCase()) || (t.destination || '').toLowerCase().includes(search.toLowerCase()))
  );

  const ongoing = filtered.filter((t) => t.status === 'ongoing');
  const planned = filtered.filter((t) => t.status === 'planned' || t.status === 'upcoming');
  const completed = filtered.filter((t) => t.status === 'completed');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="page-title">My Trips</h1>
        <button onClick={() => navigate('/trips/new')} className="btn-primary"><PlusCircle className="w-4 h-4" /> New Trip</button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search trips..." className="input-field pl-9" />
        </div>
        <div className="flex gap-2">
          {['all', 'ongoing', 'planned', 'completed'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>
      ) : (
        <div className="space-y-6">
          <Section title="Ongoing" items={ongoing} onDelete={handleDelete} />
          <Section title="Upcoming / Planned" items={planned} onDelete={handleDelete} />
          <Section title="Completed" items={completed} onDelete={handleDelete} />
          {!filtered.length && (
            <div className="card p-12 text-center">
              <p className="text-slate-400 dark:text-slate-500 text-sm">
                No trips found.{' '}
                <button onClick={() => navigate('/trips/new')} className="text-primary-600 hover:underline">Create one!</button>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
