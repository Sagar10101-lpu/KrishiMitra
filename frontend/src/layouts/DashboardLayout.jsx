import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Clock,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  ShieldCheck,
  Sprout,
  TrendingUp,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FARMER_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/crop-recommendation', label: 'Crop Suggestion', icon: Sprout },
  { to: '/dashboard/mandi-prices', label: 'Mandi Prices', icon: IndianRupee },
  { to: '/dashboard/price-trends', label: 'Price Trends', icon: BarChart3 },
  { to: '/dashboard/price-prediction', label: 'AI Price Prediction', icon: TrendingUp },
  { to: '/dashboard/nearby-mandis', label: 'Nearby Mandis', icon: MapPin },
  { to: '/dashboard/best-time-to-sell', label: 'Best Time to Sell', icon: Clock },
  { to: '/dashboard/profile', label: 'Profile & Saved', icon: UserCircle },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems =
    user?.role === 'admin'
      ? [...FARMER_NAV, { to: '/dashboard/admin', label: 'Admin Panel', icon: ShieldCheck }]
      : FARMER_NAV;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderLinks = () => (
    <nav className="mt-6 flex-1 space-y-1 px-3">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-agri-500 text-white shadow-sm'
                  : 'text-emerald-100/80 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#F6FAF7]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-forest-800 text-white lg:flex">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-agri-500 text-harvest-400">
            <Sprout className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-extrabold tracking-tight text-white">KrishiMitra</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-harvest-400">
              Farmer Workspace
            </p>
          </div>
        </div>

        {renderLinks()}

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 rounded-xl bg-white/10 p-3">
            <p className="truncate text-sm font-semibold text-white">{user?.fullName}</p>
            <p className="truncate text-xs text-emerald-200/80">
              {user?.district}, {user?.state}
            </p>
            <span className="mt-1.5 inline-block rounded-full bg-harvest-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-harvest-300">
              {user?.role}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-emerald-100 transition hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-forest-800 text-white">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2">
                <Sprout className="h-5 w-5 text-harvest-400" />
                <span className="font-bold">KrishiMitra</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1 text-emerald-100 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderLinks()}
            <div className="border-t border-white/10 p-4">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-emerald-100 hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-emerald-900/10 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-agri-600">
                Smart Farming. Better Decisions. Higher Profits.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-forest-800">{user?.fullName}</p>
              <p className="text-xs text-slate-500">
                {user?.village}, {user?.district}
              </p>
            </div>
            <NavLink
              to="/dashboard/profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-agri-100 text-sm font-bold text-forest-800"
            >
              {user?.fullName?.charAt(0)?.toUpperCase() || 'F'}
            </NavLink>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
