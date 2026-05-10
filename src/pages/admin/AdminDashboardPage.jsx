import { useState } from 'react';
import { Users, MapPin, Activity, TrendingUp, ArrowUp } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { adminStats } from '../../data/mockData';
import { formatCurrency } from '../../lib/utils';

const tabs = [
  { id: 'users', label: 'Manage Users', icon: Users },
  { id: 'cities', label: 'Popular Cities', icon: MapPin },
  { id: 'activities', label: 'Popular Activities', icon: Activity },
  { id: 'trends', label: 'User Trends & Analytics', icon: TrendingUp },
];

const summaryCards = [
  { label: 'Total Users', value: adminStats.totalUsers.toLocaleString(), icon: Users, color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400', growth: '+12%' },
  { label: 'Total Trips', value: adminStats.totalTrips.toLocaleString(), icon: MapPin, color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400', growth: '+18%' },
  { label: 'Active Users', value: adminStats.activeUsers.toLocaleString(), icon: Activity, color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400', growth: '+7%' },
  { label: 'Revenue', value: formatCurrency(adminStats.revenue), icon: TrendingUp, color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400', growth: '+24%' },
];

// Mock user list
const mockUsers = [
  { id: 1, name: 'Aanya Sharma', email: 'aanya@email.com', city: 'Mumbai', trips: 7, status: 'active' },
  { id: 2, name: 'Riya Mehta', email: 'riya@email.com', city: 'Delhi', trips: 4, status: 'active' },
  { id: 3, name: 'Karan Singh', email: 'karan@email.com', city: 'Bangalore', trips: 9, status: 'active' },
  { id: 4, name: 'Priya Nair', email: 'priya@email.com', city: 'Chennai', trips: 3, status: 'inactive' },
  { id: 5, name: 'Arjun Verma', email: 'arjun@email.com', city: 'Pune', trips: 12, status: 'active' },
];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('users');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Platform overview and analytics</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((s) => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.color}`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
              <p className="text-base font-bold text-slate-900 dark:text-white truncate">{s.value}</p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                <ArrowUp className="w-3 h-3" /> {s.growth} this month
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-700 pb-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab.id
                ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'users' && (
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <h2 className="section-title">All Users</h2>
            <span className="text-xs text-slate-400">{mockUsers.length} users</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
                  <th className="text-left px-4 py-3 label-text">Name</th>
                  <th className="text-left px-4 py-3 label-text">Email</th>
                  <th className="text-left px-4 py-3 label-text">City</th>
                  <th className="text-center px-4 py-3 label-text">Trips</th>
                  <th className="text-center px-4 py-3 label-text">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {mockUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                          {user.name[0]}
                        </div>
                        <span className="font-medium text-slate-800 dark:text-slate-100">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{user.email}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{user.city}</td>
                    <td className="px-4 py-3 text-center font-medium text-slate-700 dark:text-slate-200">{user.trips}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`badge text-xs ${user.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'}`}>
                        {user.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'cities' && (
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
            <h2 className="section-title">Top Popular Cities</h2>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {adminStats.topCities.map((city, idx) => (
              <div key={city.city} className="flex items-center gap-4 px-4 py-3 hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                <span className="text-lg font-bold text-slate-200 dark:text-slate-600 w-8">#{idx + 1}</span>
                <div className="flex-1">
                  <p className="font-medium text-slate-800 dark:text-slate-100 text-sm">{city.city}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 rounded-full"
                        style={{ width: `${(city.trips / adminStats.topCities[0].trips) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-400">{city.trips} trips</span>
                  </div>
                </div>
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{city.growth}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'activities' && (
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
            <h2 className="section-title">Top Popular Activities</h2>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {adminStats.topActivities.map((act, idx) => (
              <div key={act.activity} className="flex items-center gap-4 px-4 py-3 hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                <span className="text-lg font-bold text-slate-200 dark:text-slate-600 w-8">#{idx + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-slate-800 dark:text-slate-100 text-sm">{act.activity}</p>
                    <span className="text-xs px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-full">{act.category}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${(act.count / adminStats.topActivities[0].count) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-400">{act.count} bookings</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'trends' && (
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="section-title mb-1">User & Trip Growth</h2>
            <p className="text-xs text-slate-400 mb-4">Monthly trend over the last 5 months</p>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={adminStats.monthlyTrend} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  <Line type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="Users" />
                  <Line type="monotone" dataKey="trips" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} name="Trips" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-4 justify-center mt-2">
              <div className="flex items-center gap-1.5"><div className="w-3 h-0.5 bg-blue-500 rounded" /><span className="text-xs text-slate-500">Users</span></div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-0.5 bg-emerald-500 rounded" /><span className="text-xs text-slate-500">Trips</span></div>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="section-title mb-1">Monthly Trip Volume</h2>
            <p className="text-xs text-slate-400 mb-4">Number of trips created per month</p>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={adminStats.monthlyTrend} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                  <Bar dataKey="trips" fill="#3b82f6" name="Trips" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
