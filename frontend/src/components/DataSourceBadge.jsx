import { Database, Radio, Sparkles } from 'lucide-react';

export default function DataSourceBadge({ type = 'sample_dataset', label }) {
  if (type === 'agmarknet_live') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
        <Radio className="h-3.5 w-3.5 text-emerald-600" />
        {label || 'Live Agmarknet API'}
      </span>
    );
  }

  if (type === 'ml_estimate') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-harvest-100 px-3 py-1 text-xs font-semibold text-amber-900">
        <Sparkles className="h-3.5 w-3.5 text-amber-600" />
        {label || 'ML Prediction Estimate'}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
      <Database className="h-3.5 w-3.5 text-slate-500" />
      {label || 'Sample Dataset'}
    </span>
  );
}
