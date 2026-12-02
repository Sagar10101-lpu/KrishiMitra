import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Sprout } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-emerald-900/10 bg-forest-900 text-emerald-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-agri-500 text-harvest-400">
              <Sprout className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-white">KrishiMitra</span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-emerald-200/80">
            Smart Farming. Better Decisions. Higher Profits. Helping Indian farmers compare mandi prices,
            discover suitable crops with machine learning, and evaluate market selling windows transparently.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-harvest-400">Platform</h4>
          <ul className="mt-3 space-y-2 text-sm text-emerald-100/80">
            <li><a href="#features" className="hover:text-white">Features</a></li>
            <li><a href="#how-it-works" className="hover:text-white">How It Works</a></li>
            <li><Link to="/login" className="hover:text-white">Farmer Login</Link></li>
            <li><Link to="/register" className="hover:text-white">Create Account</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-harvest-400">Contact</h4>
          <ul className="mt-3 space-y-2.5 text-sm text-emerald-100/80">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-harvest-400" />
              support@krishimitra.in
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-harvest-400" />
              1800-180-1551 (Kisan Helpline Ref)
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-harvest-400" />
              New Delhi, India
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-emerald-200/60">
        © {new Date().getFullYear()} KrishiMitra AgriTech Platform. ML predictions and crop suggestions are estimates, not guarantees.
      </div>
    </footer>
  );
}
