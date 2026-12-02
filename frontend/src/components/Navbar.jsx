import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Sprout, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-harvest-400 shadow-sm">
            <Sprout className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-lg font-extrabold tracking-tight text-forest-800">KrishiMitra</span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-agri-600">
              Smart AgriTech
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-700 md:flex">
          <a href="#home" className="transition hover:text-agri-600">Home</a>
          <a href="#features" className="transition hover:text-agri-600">Features</a>
          <a href="#how-it-works" className="transition hover:text-agri-600">How It Works</a>
          <a href="#about" className="transition hover:text-agri-600">About</a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Link to="/dashboard" className="btn-primary">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-xl border border-slate-200 p-2 text-slate-700 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-semibold text-slate-700">
            <a href="#home" onClick={() => setOpen(false)} className="py-1">Home</a>
            <a href="#features" onClick={() => setOpen(false)} className="py-1">Features</a>
            <a href="#how-it-works" onClick={() => setOpen(false)} className="py-1">How It Works</a>
            <a href="#about" onClick={() => setOpen(false)} className="py-1">About</a>
            <div className="mt-2 flex gap-2">
              {user ? (
                <Link to="/dashboard" className="btn-primary w-full" onClick={() => setOpen(false)}>
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn-secondary w-1/2" onClick={() => setOpen(false)}>
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary w-1/2" onClick={() => setOpen(false)}>
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
