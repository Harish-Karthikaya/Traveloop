import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Trash2, GripVertical, Calendar, DollarSign, ChevronDown, ChevronUp, Save, Loader2, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { fetchAllUserSections, saveSections } from '../../lib/db';
import RouteMapPreview from '../../components/trips/RouteMapPreview';

const blankSection = (idx) => ({ 
  id: `new-${Date.now()}-${idx}`, 
  title: `Section ${idx + 1}`, 
  description: '', 
  startDate: '', 
  endDate: '', 
  budget: '', 
  lat: '', 
  lng: '', 
  expanded: true 
});

export default function ItineraryBuilderPage() {
  const navigate = useNavigate();
  const { id: tripId } = useParams();
  const { session } = useApp();
  const [sections, setSections] = useState([blankSection(0), blankSection(1), blankSection(2)]);
  const [loading, setLoading] = useState(!!tripId);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!tripId || !session?.user?.id) return;
    fetchAllUserSections(session.user.id)
      .then((data) => {
        const tripSections = data.filter((s) => s.trip_id === tripId);
        if (tripSections.length > 0) {
          setSections(tripSections.map((s) => ({
            id: s.id,
            title: s.title,
            description: s.description || '',
            startDate: s.start_date || '',
            endDate: s.end_date || '',
            budget: s.budget?.toString() || '',
            lat: s.lat?.toString() || '',
            lng: s.lng?.toString() || '',
            expanded: false,
          })));
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [tripId, session]);

  const addSection = () => setSections((s) => [...s, blankSection(s.length)]);
  const removeSection = (id) => setSections((s) => s.filter((sec) => sec.id !== id));
  const updateSection = (id, field, value) => setSections((s) => s.map((sec) => sec.id === id ? { ...sec, [field]: value } : sec));
  const toggleExpanded = (id) => setSections((s) => s.map((sec) => sec.id === id ? { ...sec, expanded: !sec.expanded } : sec));

  const handleSave = async () => {
    if (!session?.user?.id) return;
    setSaving(true);
    try {
      const effectiveTripId = tripId || 'standalone';
      await saveSections(session.user.id, effectiveTripId, sections);
      setSaved(true);
      setTimeout(() => { setSaved(false); if (tripId) navigate(`/trips/${tripId}`); }, 1200);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const mapStops = sections
    .filter(s => s.lat && s.lng)
    .map(s => ({
      name: s.title,
      description: s.description,
      lat: parseFloat(s.lat),
      lng: parseFloat(s.lng)
    }));

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Itinerary Builder</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Build your trip day by day, section by section</p>
        </div>
        <button onClick={handleSave} disabled={saving} className={`btn-primary ${saved ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saved ? 'Saved!' : 'Save Itinerary'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* LEFT: Section builder */}
        <div className="lg:col-span-2 space-y-4">
          {sections.map((section, idx) => (
            <div key={section.id} className="card overflow-hidden">
              <div className="flex items-center gap-3 p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors" onClick={() => toggleExpanded(section.id)}>
                <div className="text-slate-300 dark:text-slate-600 cursor-grab"><GripVertical className="w-4 h-4" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 px-2 py-0.5 rounded-full">Section {idx + 1}</span>
                    <h3 className="font-medium text-slate-900 dark:text-white text-sm truncate">{section.title || `Section ${idx + 1}`}</h3>
                  </div>
                  {!section.expanded && section.description && <p className="text-xs text-slate-400 mt-0.5 truncate">{section.description}</p>}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); removeSection(section.id); }} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  {section.expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </div>

              {section.expanded && (
                <div className="px-4 pb-4 space-y-4 border-t border-slate-100 dark:border-slate-700 pt-4">
                  <div>
                    <label className="label-text mb-1.5 block">Section Title</label>
                    <input type="text" value={section.title} onChange={(e) => updateSection(section.id, 'title', e.target.value)} placeholder="e.g. Day 1 – Arrival in Paris" className="input-field" />
                  </div>
                  <div>
                    <label className="label-text mb-1.5 block">Description</label>
                    <textarea value={section.description} onChange={(e) => updateSection(section.id, 'description', e.target.value)} placeholder="All the necessary information about this section..." rows={2} className="input-field resize-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label-text mb-1.5 block"><Calendar className="w-3 h-3 inline mr-1" />Start Date</label>
                      <input type="date" value={section.startDate} onChange={(e) => updateSection(section.id, 'startDate', e.target.value)} className="input-field" />
                    </div>
                    <div>
                      <label className="label-text mb-1.5 block"><Calendar className="w-3 h-3 inline mr-1" />End Date</label>
                      <input type="date" value={section.endDate} onChange={(e) => updateSection(section.id, 'endDate', e.target.value)} className="input-field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1">
                      <label className="label-text mb-1.5 block"><DollarSign className="w-3 h-3 inline mr-1" />Budget (₹)</label>
                      <input type="number" value={section.budget} onChange={(e) => updateSection(section.id, 'budget', e.target.value)} placeholder="0" className="input-field" />
                    </div>
                    <div>
                      <label className="label-text mb-1.5 block"><MapPin className="w-3 h-3 inline mr-1" />Latitude</label>
                      <input type="number" step="any" value={section.lat} onChange={(e) => updateSection(section.id, 'lat', e.target.value)} placeholder="e.g. 48.8584" className="input-field" />
                    </div>
                    <div>
                      <label className="label-text mb-1.5 block"><MapPin className="w-3 h-3 inline mr-1" />Longitude</label>
                      <input type="number" step="any" value={section.lng} onChange={(e) => updateSection(section.id, 'lng', e.target.value)} placeholder="e.g. 2.2945" className="input-field" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          <button onClick={addSection} className="w-full py-3 border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl text-sm font-medium text-slate-400 hover:border-primary-400 hover:text-primary-500 hover:bg-primary-50/30 dark:hover:bg-primary-900/10 transition-colors flex items-center justify-center gap-2">
            <Plus className="w-4 h-4" /> Add another Section
          </button>
        </div>

        {/* RIGHT: Map */}
        <div className="lg:sticky lg:top-24">
          <RouteMapPreview stops={mapStops} />
        </div>
      </div>
    </div>
  );
}
