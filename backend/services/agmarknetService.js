const axios = require('axios');
const env = require('../config/env');
const MandiPrice = require('../models/MandiPrice');

function parseAgmarknetDate(dateStr) {
  if (!dateStr) return new Date();
  // data.gov.in typically returns DD/MM/YYYY
  const parts = String(dateStr).split('/');
  if (parts.length === 3) {
    const [dd, mm, yyyy] = parts;
    const parsed = new Date(`${yyyy}-${mm}-${dd}T00:00:00Z`);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  const fallback = new Date(dateStr);
  return Number.isNaN(fallback.getTime()) ? new Date() : fallback;
}

async function fetchLiveAgmarknetPrices({ commodity, state, district, mandi, limit = 50 }) {
  if (!env.dataGovApiKey) {
    return { ok: false, reason: 'DATA_GOV_API_KEY not configured' };
  }

  try {
    const params = {
      'api-key': env.dataGovApiKey,
      format: 'json',
      limit,
    };
    if (commodity) params['filters[commodity]'] = commodity;
    if (state) params['filters[state]'] = state;
    if (district) params['filters[district]'] = district;
    if (mandi) params['filters[market]'] = mandi;

    const url = `https://api.data.gov.in/resource/${env.dataGovResourceId}`;
    const { data } = await axios.get(url, { params, timeout: 8000 });
    const records = Array.isArray(data?.records) ? data.records : [];
    if (!records.length) {
      return { ok: false, reason: 'No matching live records returned by data.gov.in' };
    }

    const mapped = records.map((r, idx) => ({
      _id: `live_${idx}_${r.market}_${r.commodity}`,
      commodity: r.commodity || commodity || 'Unknown',
      mandiName: r.market || 'Unknown Mandi',
      state: r.state || state || '',
      district: r.district || district || '',
      variety: r.variety || 'Standard',
      minPrice: Number(r.min_price) || 0,
      maxPrice: Number(r.max_price) || 0,
      modalPrice: Number(r.modal_price) || 0,
      unit: 'INR/Quintal',
      arrivalDate: parseAgmarknetDate(r.arrival_date),
      source: 'agmarknet_live',
      isSample: false,
    }));

    return { ok: true, records: mapped };
  } catch (err) {
    return { ok: false, reason: `Live API unavailable: ${err.message}` };
  }
}

async function queryMandiPrices({ search, state, district, mandi, sort = 'latest', limit = 60 }) {
  // Try live government API first if key is configured
  const liveAttempt = await fetchLiveAgmarknetPrices({
    commodity: search || undefined,
    state: state || undefined,
    district: district || undefined,
    mandi: mandi || undefined,
    limit,
  });

  if (liveAttempt.ok && liveAttempt.records.length > 0) {
    const sorted = [...liveAttempt.records];
    if (sort === 'price_asc') sorted.sort((a, b) => a.modalPrice - b.modalPrice);
    else if (sort === 'price_desc') sorted.sort((a, b) => b.modalPrice - a.modalPrice);
    else sorted.sort((a, b) => new Date(b.arrivalDate) - new Date(a.arrivalDate));

    return {
      records: sorted,
      dataSource: {
        type: 'agmarknet_live',
        label: 'Live Agmarknet / data.gov.in API',
        isSample: false,
        note: 'Real-time market arrivals retrieved from Government of India Open Data API.',
      },
    };
  }

  // Fallback to MongoDB sample dataset — get the latest date per commodity+mandi combination
  const match = {};
  if (search) {
    match.commodity = { $regex: search.trim(), $options: 'i' };
  }
  if (state) match.state = state;
  if (district) match.district = district;
  if (mandi) match.mandiName = mandi;

  const sortStage =
    sort === 'price_asc'
      ? { modalPrice: 1, arrivalDate: -1 }
      : sort === 'price_desc'
        ? { modalPrice: -1, arrivalDate: -1 }
        : { arrivalDate: -1, commodity: 1 };

  // Group to show latest price entry per commodity + mandi so explorer isn't flooded by 365 historical days
  const pipeline = [
    { $match: match },
    { $sort: { arrivalDate: -1 } },
    {
      $group: {
        _id: { commodity: '$commodity', mandiName: '$mandiName', state: '$state', district: '$district' },
        doc: { $first: '$$ROOT' },
      },
    },
    { $replaceRoot: { newRoot: '$doc' } },
    { $sort: sortStage },
    { $limit: Number(limit) },
  ];

  const records = await MandiPrice.aggregate(pipeline);

  return {
    records,
    dataSource: {
      type: 'sample_dataset',
      label: 'Curated Sample Dataset (Agmarknet Format)',
      isSample: true,
      note: env.dataGovApiKey
        ? `Fallback active (${liveAttempt.reason}). Displaying clearly labelled local sample mandi prices.`
        : 'Live data.gov.in API key not configured. Displaying clearly labelled realistic sample data.',
    },
  };
}

module.exports = {
  fetchLiveAgmarknetPrices,
  queryMandiPrices,
};
