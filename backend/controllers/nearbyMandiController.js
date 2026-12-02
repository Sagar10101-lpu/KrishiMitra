const Mandi = require('../models/Mandi');
const MandiPrice = require('../models/MandiPrice');
const { haversineKm, resolveReferencePoint } = require('../services/geoService');

async function findNearbyMandis(req, res, next) {
  try {
    const { state, district, village, pinCode, crop } = req.query;

    const filter = { isActive: true };
    if (state) filter.state = state;

    let mandis = await Mandi.find(filter).lean();
    // If state filter yields too few or user wants broader comparison, keep state mandis if present else all
    if (!mandis.length && state) {
      mandis = await Mandi.find({ isActive: true }).lean();
    }

    const refPoint = resolveReferencePoint({ district, pinCode });

    // Attach latest price for selected crop across mandis
    let priceMap = new Map();
    if (crop) {
      const latestPrices = await MandiPrice.aggregate([
        { $match: { commodity: crop } },
        { $sort: { arrivalDate: -1 } },
        {
          $group: {
            _id: '$mandiName',
            modalPrice: { $first: '$modalPrice' },
            minPrice: { $first: '$minPrice' },
            maxPrice: { $first: '$maxPrice' },
            arrivalDate: { $first: '$arrivalDate' },
            source: { $first: '$source' },
            isSample: { $first: '$isSample' },
          },
        },
      ]);
      for (const p of latestPrices) {
        priceMap.set(p._id, p);
      }
    }

    const enriched = mandis.map((m) => {
      const sameDistrict = district && m.district.toLowerCase() === district.toLowerCase();
      const samePinPrefix =
        pinCode && String(pinCode).trim().length >= 3 && m.pinCode.startsWith(String(pinCode).trim().slice(0, 3));

      let distanceKm = null;
      if (refPoint && typeof m.latitude === 'number' && typeof m.longitude === 'number') {
        distanceKm = haversineKm(refPoint.lat, refPoint.lon, m.latitude, m.longitude);
        if (sameDistrict && distanceKm < 1) distanceKm = 4.5;
      }

      const cropPrice = priceMap.get(m.name) || null;
      return {
        ...m,
        sameDistrict: Boolean(sameDistrict),
        samePinPrefix: Boolean(samePinPrefix),
        distanceKm,
        cropPrice,
      };
    });

    enriched.sort((a, b) => {
      if (a.samePinPrefix !== b.samePinPrefix) return a.samePinPrefix ? -1 : 1;
      if (a.sameDistrict !== b.sameDistrict) return a.sameDistrict ? -1 : 1;
      if (a.distanceKm !== null && b.distanceKm !== null) return a.distanceKm - b.distanceKm;
      return a.name.localeCompare(b.name);
    });

    res.json({
      query: { state, district, village, pinCode, crop },
      referenceNote: refPoint
        ? `Distances estimated from ${refPoint.resolvedFrom} coordinates.`
        : 'Showing mandis sorted by state/district match (approximate coordinates unavailable for distance calculation).',
      mandis: enriched,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { findNearbyMandis };
