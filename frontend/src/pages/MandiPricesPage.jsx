import { useEffect, useState } from 'react';
import { ArrowDownUp, BookmarkPlus, Search, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import DataSourceBadge from '../components/DataSourceBadge';

export default function MandiPricesPage() {
  const [filtersMeta, setFiltersMeta] = useState({ states: [], districtsByState: {}, mandis: [] });
  const [search, setSearch] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [mandi, setMandi] = useState('');
  const [sort, setSort] = useState('latest');

  const [prices, setPrices] = useState([]);
  const [dataSource, setDataSource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveToast, setSaveToast] = useState('');

  useEffect(() => {
    api
      .get('/mandi/filters')
      .then((res) => setFiltersMeta(res.data))
      .catch(() => {});
  }, []);

  const fetchPrices = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/mandi/prices', {
        params: {
          search: search || undefined,
          state: state || undefined,
          district: district || undefined,
          mandi: mandi || undefined,
          sort,
        },
      });
      setPrices(data.records || []);
      setDataSource(data.dataSource || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch mandi prices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, district, mandi, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPrices();
  };

  const handleSaveComparison = async () => {
    if (!prices.length) return;
    setSaveToast('');
    const mainCrop = search || prices[0].commodity;
    const subset = prices.filter((p) => p.commodity.toLowerCase() === mainCrop.toLowerCase()).slice(0, 6);
    const items = (subset.length ? subset : prices.slice(0, 5)).map((p) => ({
      mandiName: p.mandiName,
      state: p.state,
      district: p.district,
      minPrice: p.minPrice,
      maxPrice: p.maxPrice,
      modalPrice: p.modalPrice,
      arrivalDate: new Date(p.arrivalDate).toISOString().slice(0, 10),
      source: p.source,
    }));

    try {
      await api.post('/saved/mandis', {
        title: `${mainCrop} Mandi Rate Comparison`,
        cropName: mainCrop,
        state: state || 'All States',
        district: district || '',
        mandis: items,
      });
      setSaveToast(`Saved ${items.length} mandi rates for ${mainCrop} to your Profile.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save comparison.');
    }
  };

  const districtsForState = state ? filtersMeta.districtsByState?.[state] || [] : [];
  const mandisForFilter = filtersMeta.mandis.filter(
    (m) => (!state || m.state === state) && (!district || m.district === district)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-900">Mandi Price Explorer</h1>
          <p className="text-sm text-slate-600">
            Compare minimum, maximum, and modal prices per quintal (INR) across agricultural markets.
          </p>
        </div>
        {dataSource && <DataSourceBadge type={dataSource.type} label={dataSource.label} />}
      </div>

      {dataSource?.note && (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
          <span className="font-semibold text-forest-800">Source Info:</span> {dataSource.note}
        </div>
      )}

      {/* Filter Bar */}
      <form onSubmit={handleSearchSubmit} className="card-surface p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <label className="input-label">Search Commodity</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                className="input-field pl-9"
                placeholder="e.g. Wheat, Onion, Soybean"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="input-label">State</label>
            <select
              className="input-field"
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setDistrict('');
                setMandi('');
              }}
            >
              <option value="">All States</option>
              {filtersMeta.states.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="input-label">District</label>
            <select
              className="input-field"
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setMandi('');
              }}
              disabled={!state}
            >
              <option value="">All Districts</option>
              {districtsForState.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="input-label">Mandi</label>
            <select className="input-field" value={mandi} onChange={(e) => setMandi(e.target.value)}>
              <option value="">All Mandis</option>
              {mandisForFilter.map((m) => (
                <option key={m._id} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="input-label">Sort Price</label>
            <div className="relative">
              <ArrowDownUp className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select className="input-field pl-9" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="latest">Latest Date</option>
                <option value="price_desc">Highest Modal Price</option>
                <option value="price_asc">Lowest Modal Price</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button type="submit" className="btn-primary">
              <SlidersHorizontal className="h-4 w-4" />
              Apply Search
            </button>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setState('');
                setDistrict('');
                setMandi('');
                setSort('latest');
              }}
              className="btn-secondary"
            >
              Reset
            </button>
          </div>

          {prices.length > 0 && (
            <button type="button" onClick={handleSaveComparison} className="btn-secondary text-xs">
              <BookmarkPlus className="h-4 w-4 text-agri-600" />
              Save Current Comparison
            </button>
          )}
        </div>
      </form>

      {saveToast && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {saveToast}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {/* Results Table */}
      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading mandi price records...</div>
        ) : prices.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-base font-bold text-forest-900">No Mandi Prices Found</p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing filters or searching another commodity such as Wheat, Rice, Onion, or Soybean.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-agri-50 text-xs font-bold uppercase tracking-wider text-forest-800">
                <tr>
                  <th className="px-4 py-3.5">Commodity</th>
                  <th className="px-4 py-3.5">Mandi / Market</th>
                  <th className="px-4 py-3.5">Location</th>
                  <th className="px-4 py-3.5">Min Price</th>
                  <th className="px-4 py-3.5">Max Price</th>
                  <th className="px-4 py-3.5">Modal Price</th>
                  <th className="px-4 py-3.5">Arrival Date</th>
                  <th className="px-4 py-3.5">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {prices.map((row) => (
                  <tr key={row._id} className="transition hover:bg-agri-50/40">
                    <td className="px-4 py-3.5 font-bold text-forest-900">
                      {row.commodity}
                      <span className="block text-[11px] font-normal text-slate-400">{row.variety}</span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-800">{row.mandiName}</td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {row.district}, {row.state}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">₹{row.minPrice}</td>
                    <td className="px-4 py-3.5 text-slate-700">₹{row.maxPrice}</td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-agri-700">
                        ₹{row.modalPrice}/qtl
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {new Date(row.arrivalDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          row.isSample
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {row.isSample ? 'Sample Data' : 'Agmarknet Live'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
