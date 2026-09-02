import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Clock, DollarSign, ChevronDown, ChevronUp, ArrowDown, Calendar, Loader2, Trash2 } from 'lucide-react';
import { fetchTrip, fetchSections, deleteTrip } from '../../lib/db';
import { formatCurrency } from '../../lib/utils';

function SectionCard({ section, expanded, onToggle, index }) {
  return (
    <div className="card overflow-hidden">
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-600 rounded-xl flex flex-col items-center justify-center text-white flex-shrink-0">
            <span className="text-xs font-medium leading-none">Step</span>
            <span className="text-lg font-bold leading-tight">{index + 1}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900 dark:text-white">{section.title}</span>
            </div>
            <div className="flex items-center gap-3 mt-0.5">
              {section.start_date && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Calendar className="w-3 h-3" /> {new Date(section.start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>
              )}
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <DollarSign className="w-3 h-3" /> {formatCurrency(section.budget || 0)}
              </span>
              {(section.lat || section.lng) && (
                <span className="flex items-center gap-1 text-xs text-emerald-500">
                  <MapPin className="w-3 h-3" /> Map Ready
                </span>
              )}
            </div>
          </div>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </div>

      {expanded && (
        <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30">
          <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{section.description || "No description provided."}</p>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
              <p className="text-[10px] uppercase text-slate-400 font-bold">Planned Date</p>
              <p className="text-sm text-slate-700 dark:text-slate-200">{section.start_date ? new Date(section.start_date).toLocaleDateString('en-IN', { dateStyle: 'long' }) : '—'}</p>
            </div>
            <div className="p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
              <p className="text-[10px] uppercase text-slate-400 font-bold">Allocated Budget</p>
              <p className="text-sm text-slate-700 dark:text-slate-200">{formatCurrency(section.budget || 0)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ItineraryViewPage() {
  const { id: tripId } = useParams();
  const [trip, setTrip] = useState(null);
  const [sections, setSections] = useState([]);
  const [expandedSections, setExpandedSections] = useState({});
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!tripId) return;
    Promise.all([fetchTrip(tripId), fetchSections(tripId)])
      .then(([tripData, sectionsData]) => {
        setTrip(tripData);
        setSections(sectionsData);
        // Expand first section by default
        if (sectionsData.length > 0) {
          setExpandedSections({ [sectionsData[0].id]: true });
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [tripId]);

  const toggleSection = (id) => {
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${trip.title}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await deleteTrip(tripId);
      navigate('/trips');
    } catch (e) {
      console.error(e);
      setDeleting(false);
    }
  };

  const totalCost = sections.reduce((sum, s) => sum + (parseFloat(s.budget) || 0), 0);

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>;
  }

  if (!trip) {
    return <div className="p-12 text-center text-slate-500">Trip not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Itinerary: {trip.title}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {sections.length} stages · {trip.destination || 'Multiple Locations'} · {formatCurrency(totalCost)} estimated
          </p>
        </div>
        <button 
          onClick={handleDelete} 
          disabled={deleting}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 dark:bg-red-900/20 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors flex-shrink-0"
        >
          {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
          Delete Trip
        </button>
      </div>

      <div className="space-y-4">
        {sections.map((section, idx) => (
          <SectionCard
            key={section.id}
            section={section}
            index={idx}
            expanded={!!expandedSections[section.id]}
            onToggle={() => toggleSection(section.id)}
          />
        ))}

        {sections.length === 0 && (
          <div className="card p-12 text-center">
            <p className="text-slate-400 text-sm">No itinerary sections found. Go to the builder to add some!</p>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="card p-4">
        <h2 className="section-title mb-3">Trip Overview</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <p className="text-xs text-slate-400 mb-1">Stages</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">{sections.length}</p>
          </div>
          <div className="text-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <p className="text-xs text-slate-400 mb-1">Trip Budget</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">{formatCurrency(trip.budget || 0)}</p>
          </div>
          <div className="text-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <p className="text-xs text-slate-400 mb-1">Stage Total</p>
            <p className="text-xl font-bold text-primary-600 dark:text-primary-400">{formatCurrency(totalCost)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
