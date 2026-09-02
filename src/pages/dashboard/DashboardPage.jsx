import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, MapPin, Calendar, DollarSign, ChevronRight, Star, MoreHorizontal, Briefcase, Map, CheckSquare, FileText, Users, Loader2, Trash2 } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { useApp } from '../../context/AppContext';
import { fetchTrips, fetchDashboardStats, deleteTrip } from '../../lib/db';
import { popularDestinations, trips as mockTripsData, budgetOverview } from '../../data/mockData';
import { formatCurrency } from '../../lib/utils';

const quickActions = [
  { label: 'Search Cities', icon: MapPin, to: '/search?type=city', color: 'text-blue-500' },
  { label: 'Search Activities', icon: Map, to: '/search?type=activity', color: 'text-emerald-500' },
  { label: 'Packing Checklist', icon: CheckSquare, to: '/checklist', color: 'text-emerald-500' },
  { label: 'Trip Notes', icon: FileText, to: '/notes', color: 'text-blue-500' },
  { label: 'Community', icon: Users, to: '/community', color: 'text-purple-500' },
];

function TripDateBadge({ date }) {
  const d = new Date(date);
  return (
    <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-sm text-white rounded-lg px-2 py-1 text-center min-w-[44px]">
      <div className="text-xs font-medium text-slate-300 leading-none">{d.toLocaleString('en-US', { month: 'short' }).toUpperCase()}</div>
      <div className="text-lg font-bold leading-tight">{d.getDate()}</div>
    </div>
  );
}

function UpcomingTripCard({ trip, onDelete }) {
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (trip.isMock) {
      alert("This is example data. You can only delete trips you've created!");
      return;
    }
    if (!window.confirm(`Delete "${trip.title}"?`)) return;
    setDeleting(true);
    await onDelete(trip.id);
  };

  return (
    <div className="card overflow-hidden cursor-pointer hover:shadow-card-hover transition-shadow group relative" onClick={() => navigate(`/trips/${trip.id}`)}>
      <div className="relative h-40 bg-slate-200 dark:bg-slate-700 overflow-hidden">
        {trip.cover_image ? (
          <img src={trip.cover_image} alt={trip.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onError={(e) => { e.target.style.display='none'; }} />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center">
            <MapPin className="w-8 h-8 text-white/60" />
          </div>
        )}
        {trip.start_date && <TripDateBadge date={trip.start_date} />}
        
        <button 
          onClick={handleDelete}
          disabled={deleting}
          className="absolute top-2 left-2 p-1.5 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-lg text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-white dark:hover:bg-slate-800 shadow-sm z-10"
          title="Delete Trip"
        >
          {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
        </button>
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-slate-900 dark:text-white text-sm truncate">{trip.title}</h3>
        <div className="mt-1.5 space-y-1">
          {trip.destination && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <MapPin className="w-3 h-3" /><span>{trip.destination}</span>
            </div>
          )}
          {trip.start_date && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Calendar className="w-3 h-3" />
              <span>{new Date(trip.start_date).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <DollarSign className="w-3 h-3" /><span>{formatCurrency(trip.budget || 0)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const RADIAN = Math.PI / 180;
const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.08) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>{`${(percent * 100).toFixed(0)}%`}</text>;
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, session } = useApp();
  const [trips, setTrips] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id) return;
    const uid = session.user.id;
    Promise.all([fetchTrips(uid), fetchDashboardStats(uid)])
      .then(([tripsData, statsData]) => {
        if (tripsData && tripsData.length > 0) {
          setTrips(tripsData);
        } else {
          setTrips(mockTripsData.map(t => ({
            id: t.id,
            title: t.name,
            destination: t.destination,
            start_date: t.startDate,
            budget: t.budget,
            cover_image: t.coverImage,
            status: t.status,
            isMock: true
          })));
        }

        if (statsData && statsData.totalTrips > 0) {
          setStats(statsData);
        } else {
          setStats({
            totalTrips: 6,
            upcomingTrips: 3,
            totalBudget: budgetOverview.total,
            totalSpent: budgetOverview.spent,
            remaining: budgetOverview.remaining,
            categories: budgetOverview.categories
          });
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [session]);

  const handleDeleteTrip = async (id) => {
    try {
      await deleteTrip(id);
      setTrips(prev => prev.filter(t => t.id !== id));
      // Refresh stats
      const uid = session.user.id;
      const statsData = await fetchDashboardStats(uid);
      setStats(statsData);
    } catch (e) {
      console.error(e);
    }
  };

  const upcomingTrips = trips.filter((t) => t.status === 'planned' || t.status === 'upcoming');
  const hasRealExpenses = stats && stats.totalSpent > 0;

  // Use real categories if expenses exist, otherwise use mock categories for the "Mock Chart"
  const chartData = hasRealExpenses ? stats.categories : budgetOverview.categories;

  const statCards = [
    { label: 'Total Trips', value: stats?.totalTrips ?? '—', sub: 'All time trips', icon: Briefcase, iconBg: 'bg-blue-100 dark:bg-blue-900/40', iconColor: 'text-blue-600 dark:text-blue-400' },
    { label: 'Upcoming Trips', value: stats?.upcomingTrips ?? '—', sub: 'Next 30 days', icon: Map, iconBg: 'bg-emerald-100 dark:bg-emerald-900/40', iconColor: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Total Budget', value: stats ? formatCurrency(stats.totalBudget) : '—', sub: 'Across all trips', icon: DollarSign, iconBg: 'bg-purple-100 dark:bg-purple-900/40', iconColor: 'text-purple-600 dark:text-purple-400' },
    { label: 'Total Spent', value: stats ? formatCurrency(stats.totalSpent) : '—', sub: 'Across all trips', icon: DollarSign, iconBg: 'bg-orange-100 dark:bg-orange-900/40', iconColor: 'text-orange-600 dark:text-orange-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Hello, {user?.firstName || 'Traveller'}! 👋</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Where do you want to explore next?</p>
        </div>
        <button onClick={() => navigate('/trips/new')} className="btn-primary flex-shrink-0">
          <PlusCircle className="w-4 h-4" /> Create New Trip
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.iconBg}`}><s.icon className={`w-5 h-5 ${s.iconColor}`} /></div>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white truncate">{loading ? <Loader2 className="w-4 h-4 animate-spin inline" /> : s.value}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">{s.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="card p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Upcoming Trips</h2>
              <button onClick={() => navigate('/trips')} className="text-sm text-primary-600 dark:text-primary-400 hover:underline font-medium">View All</button>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary-500" /></div>
            ) : upcomingTrips.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {upcomingTrips.slice(0, 3).map((trip) => <UpcomingTripCard key={trip.id} trip={trip} onDelete={handleDeleteTrip} />)}
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-slate-400 text-sm">No upcoming trips yet.</p>
                <button onClick={() => navigate('/trips/new')} className="mt-2 text-primary-600 dark:text-primary-400 text-sm hover:underline">Create your first trip!</button>
              </div>
            )}
            <button onClick={() => navigate('/trips')} className="mt-4 w-full py-2 text-sm text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
              View All Trips
            </button>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Popular Destinations</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {popularDestinations.slice(0, 4).map((dest) => (
                <div key={dest.id} className="relative overflow-hidden rounded-xl cursor-pointer group" onClick={() => navigate(`/search?type=city&q=${dest.name}`)}>
                  <div className="h-28 bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <img src={dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" onError={(e) => { e.target.style.display='none'; }} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-2">
                    <p className="text-white text-xs font-semibold">{dest.name}, {dest.country}</p>
                    <div className="flex items-center gap-1 mt-0.5"><Star className="w-3 h-3 text-yellow-400 fill-yellow-400" /><span className="text-yellow-400 text-xs font-medium">{dest.rating}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="section-title">Budget Overview</h2>
              {!hasRealExpenses && <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Sample</span>}
            </div>
            
            <div className="flex gap-3 h-32 items-center">
              <div className="w-32 h-32 flex-shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                      data={chartData} 
                      cx="50%" 
                      cy="50%" 
                      innerRadius={28} 
                      outerRadius={52} 
                      paddingAngle={2} 
                      dataKey={hasRealExpenses ? "value" : "amount"} 
                      labelLine={false} 
                      label={CustomLabel}
                    >
                      {chartData.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(value) => hasRealExpenses ? `${value}%` : formatCurrency(value)} contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-1.5 min-w-0">
                {chartData.map((cat) => (
                  <div key={cat.name} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                      <span className="text-xs text-slate-600 dark:text-slate-300 truncate">{cat.name}</span>
                    </div>
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{hasRealExpenses ? `${cat.value}%` : formatCurrency(cat.amount)}</span>
                  </div>
                ))}
              </div>
            </div>

            {stats && (
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 grid grid-cols-3 gap-2">
                <div className="text-center"><p className="text-xs text-slate-500 dark:text-slate-400">Budget</p><p className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(stats.totalBudget)}</p></div>
                <div className="text-center"><p className="text-xs text-slate-500 dark:text-slate-400">Spent</p><p className="text-sm font-bold text-slate-900 dark:text-white">{formatCurrency(stats.totalSpent)}</p></div>
                <div className="text-center"><p className="text-xs text-slate-500 dark:text-slate-400">Left</p><p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(stats.remaining)}</p></div>
              </div>
            )}
            
            {!hasRealExpenses && (
              <div className="mt-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg p-2 flex items-center gap-2">
                <div className="w-1 h-1 bg-primary-500 rounded-full animate-pulse" />
                <p className="text-[10px] text-primary-700 dark:text-primary-300">Add expenses to see your real budget distribution!</p>
              </div>
            )}
          </div>

          <div className="card p-4">
            <h2 className="section-title mb-3">Quick Actions</h2>
            <div className="space-y-1">
              {quickActions.map((action) => (
                <button key={action.label} onClick={() => navigate(action.to)} className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group">
                  <div className="flex items-center gap-3"><action.icon className={`w-4 h-4 ${action.color}`} /><span className="text-sm text-slate-700 dark:text-slate-200">{action.label}</span></div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
