import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, FileText, DollarSign, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { createTrip } from '../../lib/db';
import { popularDestinations } from '../../data/mockData';

export default function CreateTripPage() {
  const navigate = useNavigate();
  const { session } = useApp();
  const [form, setForm] = useState({ title: '', destination: '', start_date: '', end_date: '', budget: '', notes: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title || !form.start_date) { setError('Trip name and start date are required.'); return; }
    setLoading(true);
    try {
      const trip = await createTrip(session.user.id, {
        title: form.title,
        destination: form.destination,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        budget: parseFloat(form.budget) || 0,
        notes: form.notes,
        status: 'planned',
      });
      navigate(`/trips/${trip.id}/build`);
    } catch (err) {
      setError(err.message || 'Failed to create trip. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Plan a New Trip</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Fill in the details to start your journey</p>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Form */}
        <div className="lg:col-span-3 card p-6 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label-text mb-1.5 block">Trip Name *</label>
              <input type="text" value={form.title} onChange={handleChange('title')} placeholder="e.g. Europe Summer Adventure" className="input-field" required />
            </div>

            <div>
              <label className="label-text mb-1.5 block">Destination / Place</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" value={form.destination} onChange={handleChange('destination')} placeholder="e.g. Paris, France" className="input-field pl-9" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-text mb-1.5 block">Start Date *</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="date" value={form.start_date} onChange={handleChange('start_date')} className="input-field pl-9" required />
                </div>
              </div>
              <div>
                <label className="label-text mb-1.5 block">End Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="date" value={form.end_date} onChange={handleChange('end_date')} className="input-field pl-9" />
                </div>
              </div>
            </div>

            <div>
              <label className="label-text mb-1.5 block">Total Budget (₹)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="number" value={form.budget} onChange={handleChange('budget')} placeholder="e.g. 50000" min="0" className="input-field pl-9" />
              </div>
            </div>

            <div>
              <label className="label-text mb-1.5 block">Trip Description</label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <textarea value={form.notes} onChange={handleChange('notes')} placeholder="Describe your trip plans..." rows={3} className="input-field pl-9 resize-none" />
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary justify-center py-3">
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating...</>
              ) : (
                <>Continue to Itinerary Builder <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>
        </div>

        {/* Suggestions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-4">
            <h2 className="section-title mb-3">Suggested Destinations</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Tap to add to your trip</p>
            <div className="grid grid-cols-2 gap-2">
              {popularDestinations.map((dest) => (
                <button key={dest.id} onClick={() => setForm((f) => ({ ...f, destination: `${dest.name}, ${dest.country}` }))} className="relative overflow-hidden rounded-xl group h-24">
                  <img src={dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" onError={(e) => { e.target.style.display='none'; e.target.parentElement.classList.add('bg-slate-200','dark:bg-slate-700'); }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-2 text-left">
                    <p className="text-white text-xs font-semibold leading-tight">{dest.name}</p>
                    <p className="text-slate-300 text-xs">{dest.country}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
