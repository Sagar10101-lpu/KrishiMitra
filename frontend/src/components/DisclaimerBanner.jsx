import { AlertTriangle } from 'lucide-react';

export default function DisclaimerBanner({ title = 'Advisory Notice', message }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-sm text-amber-950">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
      <div>
        <p className="font-semibold text-amber-900">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-amber-800">{message}</p>
      </div>
    </div>
  );
}
