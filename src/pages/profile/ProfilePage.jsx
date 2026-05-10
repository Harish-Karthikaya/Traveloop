import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Edit2, Save, MapPin, Mail, Globe, Loader2, Eye, LogOut, Database, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { fetchTrips, fetchProfile, updateProfile, seedUserData } from '../../lib/db';
import * as mockData from '../../data/mockData';

export default function ProfilePage() {
  const { user, session, logout } = useApp();
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    city: '',
    country: '',
  });

  useEffect(() => {
    if (!session?.user?.id) return;
    const uid = session.user.id;
    Promise.all([fetchTrips(uid), fetchProfile(uid)])
      .then(([tripsData, profile]) => {
        setTrips(tripsData);
        if (profile) {
          setForm({
            first_name: profile.first_name || user?.firstName || '',
            last_name: profile.last_name || '',
            city: profile.city || '',
            country: profile.country || '',
          });
        } else {
          setForm({
            first_name: user?.firstName || '',
            last_name: '',
            city: '',
            country: '',
          });
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [session, user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(session.user.id, form);
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    if (!window.confirm("This will upload example mock data to your account so you can see how Traveloop works with real data. Continue?")) return;
    setSeeding(true);
    try {
      await seedUserData(session.user.id, mockData);
      alert("Success! Example data has been uploaded to your Supabase account. Refreshing...");
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("Failed to seed data. Please try again.");
    } finally {
      setSeeding(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const upcomingTrips = trips.filter(t => t.status === 'planned' || t.status === 'upcoming');
  const completedTrips = trips.filter(t => t.status === 'completed');
  const displayName = `${form.first_name} ${form.last_name}`.trim() || user?.name || 'Traveller';
  const initials = (form.first_name?.[0] || user?.firstName?.[0] || 'T').toUpperCase();

  const Field = ({ label, field, type = 'text', icon: Icon }) => (
    <div>
      <label className="label-text mb-1.5 block">{label}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />}
        <input
          type={type}
          value={form[field] || ''}
          onChange={(e) => setForm(f => ({ ...f, [field]: e.target.value }))}
          disabled={!editing}
          className={`input-field ${Icon ? 'pl-9' : ''} ${!editing ? 'bg-slate-50 dark:bg-slate-800/30 cursor-default' : ''}`}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Profile & Settings</h1>
        {saved && (
          <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5">
            <Save className="w-4 h-4" /> Changes saved!
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <div className="lg:col-span-1">
          <div className="card p-6 text-center space-y-4">
            <div className="relative inline-block">
              {user?.avatar ? (
                <img src={user.avatar} alt={displayName} className="w-24 h-24 rounded-full object-cover mx-auto border-4 border-white dark:border-slate-800 shadow-lg" />
              ) : (
                <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto shadow-lg">
                  {initials}
                </div>
              )}
              <button className="absolute bottom-0 right-0 w-8 h-8 bg-primary-600 hover:bg-primary-700 text-white rounded-full flex items-center justify-center shadow-lg transition-colors">
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">{displayName}</h2>
              <p className="text-slate-400 text-sm mt-0.5">{session?.user?.email || user?.email}</p>
              {(form.city || form.country) && (
                <div className="flex items-center justify-center gap-1 mt-1 text-slate-400 text-xs">
                  <MapPin className="w-3 h-3" /> {[form.city, form.country].filter(Boolean).join(', ')}
                </div>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-primary-500" /></div>
            ) : (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-700">
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-2">
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{trips.length}</p>
                    <p className="text-xs text-slate-400">Total Trips</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-2">
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{upcomingTrips.length}</p>
                    <p className="text-xs text-slate-400">Upcoming</p>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <button onClick={() => setEditing(!editing)} className={`w-full ${editing ? 'btn-secondary' : 'btn-primary'} justify-center`}>
                <Edit2 className="w-4 h-4" />{editing ? 'Cancel' : 'Edit Profile'}
              </button>
              {editing && (
                <button onClick={handleSave} disabled={saving} className="w-full btn-primary justify-center bg-emerald-600 hover:bg-emerald-700">
                  {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
              )}
              
              {/* Seeding Section */}
              <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-700">
                <p className="text-[10px] text-slate-400 uppercase font-bold mb-2">Developer Tools</p>
                <button 
                  onClick={handleSeed} 
                  disabled={seeding}
                  className="w-full btn-secondary text-xs py-2 justify-center flex items-center gap-2 border-dashed border-2 border-slate-200 dark:border-slate-700 hover:border-primary-400 hover:text-primary-600 transition-all"
                >
                  {seeding ? <Loader2 className="w-3 h-3 animate-spin" /> : <Database className="w-3 h-3" />}
                  Seed Sample Data to Supabase
                </button>
                <p className="text-[9px] text-slate-400 mt-2 px-2 italic">Uploads example trips and itineraries to your account.</p>
              </div>

              <button onClick={handleLogout} className="w-full text-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 mt-4">
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Details + trips */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-5 space-y-4">
            <h2 className="section-title">Personal Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="First Name" field="first_name" />
              <Field label="Last Name" field="last_name" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-text mb-1.5 block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="email" value={session?.user?.email || ''} disabled className="input-field pl-9 bg-slate-50 dark:bg-slate-800/30 cursor-default" />
                </div>
              </div>
              <Field label="Country" field="country" icon={Globe} />
            </div>
            <Field label="City" field="city" icon={MapPin} />
          </div>

          {/* Upcoming trips */}
          {upcomingTrips.length > 0 && (
            <div className="card p-5">
              <h2 className="section-title mb-3">Upcoming Trips</h2>
              <div className="grid grid-cols-3 gap-3">
                {upcomingTrips.map(trip => (
                  <div key={trip.id} className="overflow-hidden rounded-xl border border-slate-100 dark:border-slate-700 hover:shadow-card-hover transition-shadow">
                    <div className="h-20 bg-gradient-to-br from-primary-400 to-purple-500 overflow-hidden">
                      {trip.cover_image && <img src={trip.cover_image} alt={trip.title} className="w-full h-full object-cover" onError={(e) => { e.target.style.display='none'; }} />}
                    </div>
                    <div className="p-2">
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">{trip.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5 truncate">{trip.destination || '—'}</p>
                      <button onClick={() => navigate(`/trips/${trip.id}`)} className="mt-1.5 w-full btn-primary text-xs py-1 justify-center"><Eye className="w-3 h-3" /> View</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Completed trips */}
          {completedTrips.length > 0 && (
            <div className="card p-5">
              <h2 className="section-title mb-3">Completed Trips</h2>
              <div className="grid grid-cols-3 gap-3">
                {completedTrips.map(trip => (
                  <div key={trip.id} className="overflow-hidden rounded-xl border border-slate-100 dark:border-slate-700 hover:shadow-card-hover transition-shadow">
                    <div className="h-20 bg-slate-300 dark:bg-slate-600 overflow-hidden">
                      {trip.cover_image && <img src={trip.cover_image} alt={trip.title} className="w-full h-full object-cover grayscale" onError={(e) => { e.target.style.display='none'; }} />}
                    </div>
                    <div className="p-2">
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">{trip.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5 truncate">{trip.destination || '—'}</p>
                      <button onClick={() => navigate(`/trips/${trip.id}`)} className="mt-1.5 w-full btn-secondary text-xs py-1 justify-center"><Eye className="w-3 h-3" /> View</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && trips.length === 0 && (
            <div className="card p-8 text-center bg-slate-50 dark:bg-slate-800/30 border-dashed border-2 border-slate-200 dark:border-slate-700">
              <Sparkles className="w-8 h-8 text-primary-400 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-slate-300 font-medium">Your trip list is empty.</p>
              <p className="text-slate-400 text-xs mt-1 max-w-[200px] mx-auto">Create a new trip or use the "Seed Sample Data" button on the left to fill your dashboard with examples!</p>
              <button onClick={() => navigate('/trips/new')} className="mt-4 btn-primary text-xs py-2 px-4 mx-auto">Create your first trip</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
