import { useState, useEffect } from 'react';
import { Search, MapPin, DollarSign, Star, PlusCircle, Filter, Loader2 } from 'lucide-react';
import { cities, activities } from '../../data/mockData';
import { formatCurrency } from '../../lib/utils';
import { useApp } from '../../context/AppContext';
import { fetchSavedItems, saveItem, unsaveItem } from '../../lib/db';

const typeColors = {
  Adventure: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  Sightseeing: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Food: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  Shopping: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  Culture: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
};

const costColors = {
  Low: 'text-emerald-600 dark:text-emerald-400',
  Medium: 'text-yellow-600 dark:text-yellow-400',
  High: 'text-orange-600 dark:text-orange-400',
  'Very High': 'text-red-600 dark:text-red-400',
};

export default function SearchPage() {
  const { session } = useApp();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('city');
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id) return;
    fetchSavedItems(session.user.id)
      .then((items) => {
        const ids = new Set(items.map(i => `${i.type}_${i.item_id}`));
        setSavedIds(ids);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [session]);

  const filteredCities = cities.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.country.toLowerCase().includes(query.toLowerCase()) ||
      c.region.toLowerCase().includes(query.toLowerCase())
  );

  const filteredActivities = activities.filter(
    (a) =>
      a.name.toLowerCase().includes(query.toLowerCase()) ||
      a.city.toLowerCase().includes(query.toLowerCase()) ||
      a.type.toLowerCase().includes(query.toLowerCase())
  );

  const toggleSave = async (item, type) => {
    if (!session?.user?.id) return;
    const key = `${type}_${item.id}`;
    const isSaved = savedIds.has(key);

    // Optimistic UI
    setSavedIds(prev => {
      const next = new Set(prev);
      isSaved ? next.delete(key) : next.add(key);
      return next;
    });

    try {
      if (isSaved) {
        await unsaveItem(session.user.id, item.id.toString(), type);
      } else {
        await saveItem(session.user.id, {
          item_id: item.id.toString(),
          type,
          name: item.name,
          data: item
        });
      }
    } catch (err) {
      console.error(err);
      // Rollback
      setSavedIds(prev => {
        const next = new Set(prev);
        isSaved ? next.add(key) : next.delete(key);
        return next;
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Search</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Discover cities and activities for your next trip</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {['city', 'activity'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            {t === 'city' ? '🌆 City Search' : '🎯 Activity Search'}
          </button>
        ))}
      </div>

      {/* Search bar */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tab === 'city' ? 'Search cities, countries, regions...' : 'Search activities, types, cities...'}
            className="input-field pl-9"
          />
        </div>
        <button className="btn-secondary flex items-center gap-2">
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>

      {/* Results */}
      <div className="space-y-2">
        <p className="label-text">
          {loading ? 'Loading...' : `${tab === 'city' ? filteredCities.length : filteredActivities.length} Results`}
        </p>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>
        ) : (
          <>
            {tab === 'city' && (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                {filteredCities.map((city) => (
                  <div key={city.id} className="card p-4 flex items-center gap-4 hover:shadow-card-hover transition-shadow">
                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-900 dark:text-white text-sm">{city.name}</span>
                        <span className="text-slate-400 text-sm">·</span>
                        <span className="text-slate-500 dark:text-slate-400 text-sm">{city.country}</span>
                        <span className="badge bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs">{city.region}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{city.description}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className={`text-xs font-medium ${costColors[city.costIndex]}`}>
                          Cost: {city.costIndex}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                          {city.popularity}/100 popularity
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleSave(city, 'city')}
                      className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        savedIds.has(`city_${city.id}`)
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                          : 'btn-primary'
                      }`}
                    >
                      {savedIds.has(`city_${city.id}`) ? '✓ Saved' : '+ Save'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {tab === 'activity' && (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                {filteredActivities.map((activity) => (
                  <div key={activity.id} className="card p-4 flex items-center gap-4 hover:shadow-card-hover transition-shadow">
                    <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-lg">
                        {activity.type === 'Adventure' ? '🏄' : activity.type === 'Food' ? '🍽️' : activity.type === 'Sightseeing' ? '🗺️' : activity.type === 'Culture' ? '🏛️' : '🛍️'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-900 dark:text-white text-sm">{activity.name}</span>
                        <span className={`badge text-xs ${typeColors[activity.type] || 'bg-slate-100 text-slate-600'}`}>
                          {activity.type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{activity.description}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <MapPin className="w-3 h-3" /> {activity.city}
                        </span>
                        <span className="text-xs text-slate-400">⏱ {activity.duration}</span>
                        <span className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 font-medium">
                          <DollarSign className="w-3 h-3" />{formatCurrency(activity.cost)}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-yellow-500">
                          <Star className="w-3 h-3 fill-current" /> {activity.rating}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleSave(activity, 'activity')}
                      className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        savedIds.has(`activity_${activity.id}`)
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                          : 'btn-primary'
                      }`}
                    >
                      {savedIds.has(`activity_${activity.id}`) ? '✓ Saved' : '+ Save'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
