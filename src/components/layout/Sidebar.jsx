import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Briefcase, PlusCircle, Map, DollarSign,
  CheckSquare, FileText, Search, Activity, Users, UserCircle,
  X, Plane
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../lib/utils';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/' },
  { label: 'My Trips', icon: Briefcase, to: '/trips' },
  { label: 'Create Trip', icon: PlusCircle, to: '/trips/new' },
  { label: 'Itinerary Builder', icon: Map, to: '/itinerary' },
  { label: 'Budget & Expenses', icon: DollarSign, to: '/budget' },
  { label: 'Packing Checklist', icon: CheckSquare, to: '/checklist' },
  { label: 'Trip Notes', icon: FileText, to: '/notes' },
  { label: 'City Search', icon: Search, to: '/search?type=city' },
  { label: 'Activity Search', icon: Activity, to: '/search?type=activity' },
  { label: 'Community', icon: Users, to: '/community' },
  { label: 'Profile & Settings', icon: UserCircle, to: '/profile' },
];

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useApp();
  const navigate = useNavigate();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-30 h-full w-60 flex flex-col bg-[#0f172a] transition-transform duration-300',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-slate-700/50">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 group"
          >
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Plane className="w-4 h-4 text-white rotate-45" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">
              Traveloop<sup className="text-primary-400 text-xs">✕</sup>
            </span>
          </button>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'sidebar-nav-item',
                  isActive ? 'active' : ''
                )
              }
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom promo card */}
        <div className="p-3">
          <div className="bg-gradient-to-br from-primary-700 to-primary-900 rounded-xl p-4 text-white">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-sm">Plan smarter,</p>
                <p className="font-semibold text-sm">travel better.</p>
                <p className="text-primary-200 text-xs mt-1">Start your next adventure with Traveloop.</p>
              </div>
              <span className="text-2xl">✈️</span>
            </div>
            <button
              onClick={() => { navigate('/trips/new'); setSidebarOpen(false); }}
              className="mt-3 w-full bg-white text-primary-700 font-semibold text-xs py-2 px-3 rounded-lg hover:bg-primary-50 transition-colors flex items-center justify-center gap-1"
            >
              <PlusCircle className="w-3 h-3" />
              Create New Trip
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
