const MandiPrice = require('../models/MandiPrice');
const mlService = require('../services/mlService');

const RANGE_TO_DAYS = {
  '7d': 7,
  '30d': 30,
  '3m': 90,
  '6m': 180,
  '1y': 365,
};

async function getHistoricalTrends(req, res, next) {
  try {
    const { commodity = 'Wheat', state, mandis, range = '30d' } = req.query;
    const days = RANGE_TO_DAYS[range] || 30;

    // Anchor relative to latest available date for that commodity so seeded datasets always show cleanly
    const latestDoc = await MandiPrice.findOne({ commodity }).sort({ arrivalDate: -1 });
    if (!latestDoc) {
      return res.json({
        commodity,
        range,
        series: [],
        mandiComparison: [],
        summary: null,
        dataSource: {
          type: 'none',
          label: 'No historical records found',
          isSample: true,
        },
      });
    }

    const endDate = new Date(latestDoc.arrivalDate);
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - days);

    const match = {
      commodity,
      arrivalDate: { $gte: startDate, $lte: endDate },
    };
    if (state) match.state = state;

    const selectedMandis = mandis
      ? String(mandis).split(',').map((m) => m.trim()).filter(Boolean)
      : [];
    if (selectedMandis.length) {
      match.mandiName = { $in: selectedMandis };
    }

    const rows = await MandiPrice.find(match).sort({ arrivalDate: 1 }).lean();
    if (!rows.length) {
      return res.json({
        commodity,
        range,
        series: [],
        mandiComparison: [],
        summary: null,
        dataSource: {
          type: 'sample_dataset',
          label: 'No records matched selected filters',
          isSample: true,
        },
      });
    }

    // Group by date for aggregate series and per-mandi series
    const dateMap = new Map();
    const mandiNamesSet = new Set();

    for (const r of rows) {
      const dateKey = new Date(r.arrivalDate).toISOString().slice(0, 10);
      mandiNamesSet.add(r.mandiName);
      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, {
          date: dateKey,
          modals: [],
          mins: [],
          maxs: [],
          byMandi: {},
        });
      }
      const entry = dateMap.get(dateKey);
      entry.modals.push(r.modalPrice);
      entry.mins.push(r.minPrice);
      entry.maxs.push(r.maxPrice);
      entry.byMandi[r.mandiName] = r.modalPrice;
    }

    const series = Array.from(dateMap.values()).map((entry) => {
      const avgModal = entry.modals.reduce((a, b) => a + b, 0) / entry.modals.length;
      const minP = Math.min(...entry.mins);
      const maxP = Math.max(...entry.maxs);
      return {
        date: entry.date,
        modalPrice: Math.round(avgModal),
        minPrice: Math.round(minP),
        maxPrice: Math.round(maxP),
        ...entry.byMandi,
      };
    });

    const allModals = rows.map((r) => r.modalPrice);
    const overallMin = Math.min(...rows.map((r) => r.minPrice));
    const overallMax = Math.max(...rows.map((r) => r.maxPrice));
    const overallAvg = Math.round(allModals.reduce((a, b) => a + b, 0) / allModals.length);

    const firstPrice = series[0]?.modalPrice || overallAvg;
    const latestPrice = series[series.length - 1]?.modalPrice || overallAvg;
    const movementPct = firstPrice > 0 ? Math.round(((latestPrice - firstPrice) / firstPrice) * 1000) / 10 : 0;

    // Mandi-wise breakdown
    const mandiAgg = await MandiPrice.aggregate([
      { $match: { commodity, arrivalDate: { $gte: startDate, $lte: endDate }, ...(state ? { state } : {}) } },
      { $sort: { arrivalDate: 1 } },
      {
        $group: {
          _id: { mandiName: '$mandiName', state: '$state', district: '$district' },
          avgModal: { $avg: '$modalPrice' },
          minPrice: { $min: '$minPrice' },
          maxPrice: { $max: '$maxPrice' },
          latestModal: { $last: '$modalPrice' },
          recordsCount: { $sum: 1 },
        },
      },
      { $sort: { latestModal: -1 } },
    ]);

    const mandiComparison = mandiAgg.map((m) => ({
      mandiName: m._id.mandiName,
      state: m._id.state,
      district: m._id.district,
      avgPrice: Math.round(m.avgModal),
      minPrice: Math.round(m.minPrice),
      maxPrice: Math.round(m.maxPrice),
      latestPrice: Math.round(m.latestModal),
      recordsCount: m.recordsCount,
    }));

    const hasSample = rows.some((r) => r.isSample);

    res.json({
      commodity,
      range,
      availableMandis: Array.from(mandiNamesSet),
      series,
      mandiComparison,
      summary: {
        minPrice: Math.round(overallMin),
        maxPrice: Math.round(overallMax),
        avgPrice: overallAvg,
        latestPrice,
        movementPct,
        movementDirection: movementPct > 1.5 ? 'up' : movementPct < -1.5 ? 'down' : 'stable',
        dataPoints: rows.length,
      },
      dataSource: {
        type: hasSample ? 'sample_dataset' : 'agmarknet_live',
        label: hasSample
          ? 'Curated Historical Sample Dataset (Not live Agmarknet records)'
          : 'Verified Market Dataset',
        isSample: hasSample,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getBestTimeToSell(req, res, next) {
  try {
    const { commodity = 'Wheat', state, mandiName } = req.query;

    const latestDoc = await MandiPrice.findOne({
      commodity,
      ...(state ? { state } : {}),
      ...(mandiName ? { mandiName } : {}),
    }).sort({ arrivalDate: -1 });

    if (!latestDoc) {
      return res.status(404).json({
        message: `No market records found for ${commodity}${state ? ` in ${state}` : ''}.`,
      });
    }

    const endDate = new Date(latestDoc.arrivalDate);
    const start180 = new Date(endDate);
    start180.setDate(start180.getDate() - 180);
    const start30 = new Date(endDate);
    start30.setDate(start30.getDate() - 30);

    // Get historical series for the chosen mandi (or top mandi in state)
    const targetMandi = mandiName || latestDoc.mandiName;
    const historyRows = await MandiPrice.find({
      commodity,
      mandiName: targetMandi,
      arrivalDate: { $gte: start180, $lte: endDate },
    })
      .sort({ arrivalDate: 1 })
      .lean();

    const avg180 =
      historyRows.reduce((acc, r) => acc + r.modalPrice, 0) / Math.max(historyRows.length, 1);
    const recent30Rows = historyRows.filter((r) => new Date(r.arrivalDate) >= start30);
    const avg30 =
      recent30Rows.reduce((acc, r) => acc + r.modalPrice, 0) / Math.max(recent30Rows.length, 1);

    const currentPrice = latestDoc.modalPrice;
    const vs180Pct = Math.round(((currentPrice - avg180) / avg180) * 1000) / 10;
    const vs30Pct = Math.round(((currentPrice - avg30) / avg30) * 1000) / 10;

    // Cross-mandi latest comparison
    const mandiCompareAgg = await MandiPrice.aggregate([
      { $match: { commodity, ...(state ? { state } : {}) } },
      { $sort: { arrivalDate: -1 } },
      {
        $group: {
          _id: { mandiName: '$mandiName', state: '$state', district: '$district' },
          latestPrice: { $first: '$modalPrice' },
          minPrice: { $first: '$minPrice' },
          maxPrice: { $first: '$maxPrice' },
          arrivalDate: { $first: '$arrivalDate' },
        },
      },
      { $sort: { latestPrice: -1 } },
    ]);

    const mandiComparison = mandiCompareAgg.map((m) => ({
      mandiName: m._id.mandiName,
      state: m._id.state,
      district: m._id.district,
      latestPrice: Math.round(m.latestPrice),
      minPrice: Math.round(m.minPrice),
      maxPrice: Math.round(m.maxPrice),
      arrivalDate: m.arrivalDate,
    }));

    // Call ML service for 30-day predicted movement if enough historical data
    let mlForecast = null;
    try {
      mlForecast = await mlService.getPricePrediction({
        cropName: commodity,
        state: latestDoc.state,
        district: latestDoc.district,
        mandiName: targetMandi,
        currentPrice,
        historicalPrices: historyRows.map((r) => ({
          date: new Date(r.arrivalDate).toISOString().slice(0, 10),
          modalPrice: r.modalPrice,
        })),
      });
    } catch (e) {
      mlForecast = { status: 'unavailable', message: e.message };
    }

    // Build transparent selling insights
    const insights = [];
    if (vs180Pct >= 4) {
      insights.push(
        `Current modal price (₹${currentPrice}/qtl) is ${vs180Pct}% above the 6-month historical average (₹${Math.round(avg180)}/qtl), indicating relatively strong current market demand.`
      );
    } else if (vs180Pct <= -4) {
      insights.push(
        `Current modal price (₹${currentPrice}/qtl) is ${Math.abs(vs180Pct)}% below the 6-month historical average (₹${Math.round(avg180)}/qtl), suggesting recent supply pressure.`
      );
    } else {
      insights.push(
        `Current modal price (₹${currentPrice}/qtl) is trading close to its 6-month historical average (₹${Math.round(avg180)}/qtl).`
      );
    }

    let recommendedWindow = 'Sell in staggered batches based on storage capacity.';
    if (mlForecast?.status === 'available') {
      if (mlForecast.movement === 'increase') {
        insights.push(
          `Random Forest forecast projects an upward trend (+${mlForecast.pct_change_30d}% over 30 days toward ~₹${mlForecast.predicted_30d}/qtl).`
        );
        recommendedWindow = mlForecast.recommended_selling_window;
      } else if (mlForecast.movement === 'decrease') {
        insights.push(
          `Random Forest forecast suggests potential softening (${mlForecast.pct_change_30d}% over 30 days toward ~₹${mlForecast.predicted_30d}/qtl).`
        );
        recommendedWindow = mlForecast.recommended_selling_window;
      } else {
        insights.push(
          `Random Forest forecast indicates relatively stable prices (~₹${mlForecast.predicted_30d}/qtl in 30 days).`
        );
        recommendedWindow =
          vs180Pct >= 3
            ? 'Current prices are already above 6-month averages — selling a portion now is reasonable.'
            : mlForecast.recommended_selling_window;
      }
    } else {
      insights.push('ML forecast was unavailable or had insufficient data; recommendation relies on historical price comparison.');
    }

    if (mandiComparison.length > 1) {
      const topMandi = mandiComparison[0];
      if (topMandi.mandiName !== targetMandi && topMandi.latestPrice > currentPrice) {
        const diff = topMandi.latestPrice - currentPrice;
        insights.push(
          `${topMandi.mandiName} (${topMandi.district}) currently quotes ₹${topMandi.latestPrice}/qtl — ₹${diff}/qtl higher than ${targetMandi} before transport costs.`
        );
      }
    }

    res.json({
      commodity,
      selectedMandi: targetMandi,
      state: latestDoc.state,
      district: latestDoc.district,
      currentPrice,
      historicalAvg30d: Math.round(avg30),
      historicalAvg180d: Math.round(avg180),
      vs30Pct,
      vs180Pct,
      recommendedWindow,
      insights,
      mlForecast:
        mlForecast?.status === 'available'
          ? {
              status: mlForecast.status,
              predicted7d: mlForecast.predicted_7d,
              predicted15d: mlForecast.predicted_15d,
              predicted30d: mlForecast.predicted_30d,
              movement: mlForecast.movement,
              confidenceScore: mlForecast.confidence_score,
              forecastSeries: mlForecast.forecast_series,
            }
          : { status: mlForecast?.status || 'unavailable', message: mlForecast?.message || '' },
      mandiComparison,
      historicalSeries: historyRows.slice(-45).map((r) => ({
        date: new Date(r.arrivalDate).toISOString().slice(0, 10),
        modalPrice: r.modalPrice,
      })),
      dataSource: {
        isSample: latestDoc.isSample,
        label: latestDoc.isSample ? 'Sample Historical Dataset + ML Estimates' : 'Agmarknet + ML Estimates',
      },
      disclaimer:
        'Selling windows are analytical estimates based on historical prices and ML projections. They do not guarantee future market prices or maximum profit; always factor in local storage, moisture, and transport costs.',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getHistoricalTrends, getBestTimeToSell };
