const SavedCrop = require('../models/SavedCrop');
const SavedMandi = require('../models/SavedMandi');

async function getSavedCrops(req, res, next) {
  try {
    const crops = await SavedCrop.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ savedCrops: crops });
  } catch (err) {
    next(err);
  }
}

async function saveCrop(req, res, next) {
  try {
    const {
      cropName,
      suitabilityScore,
      expectedSeason,
      estimatedDuration,
      waterRequirement,
      estimatedYield,
      notes,
      recommendationId,
    } = req.body;

    const saved = await SavedCrop.findOneAndUpdate(
      { userId: req.user._id, cropName },
      {
        userId: req.user._id,
        cropName,
        suitabilityScore: suitabilityScore ?? null,
        expectedSeason: expectedSeason || '',
        estimatedDuration: estimatedDuration || '',
        waterRequirement: waterRequirement || '',
        estimatedYield: estimatedYield || '',
        notes: notes || '',
        recommendationId: recommendationId || null,
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(201).json({ message: `${cropName} saved to your crops.`, savedCrop: saved });
  } catch (err) {
    next(err);
  }
}

async function deleteSavedCrop(req, res, next) {
  try {
    const deleted = await SavedCrop.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) return res.status(404).json({ message: 'Saved crop not found.' });
    res.json({ message: 'Saved crop removed.' });
  } catch (err) {
    next(err);
  }
}

async function getSavedMandis(req, res, next) {
  try {
    const comparisons = await SavedMandi.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ savedMandis: comparisons });
  } catch (err) {
    next(err);
  }
}

async function saveMandiComparison(req, res, next) {
  try {
    const { title, cropName, state, district, mandis, notes } = req.body;
    const saved = await SavedMandi.create({
      userId: req.user._id,
      title: title || `${cropName} Mandi Comparison`,
      cropName,
      state: state || '',
      district: district || '',
      mandis: mandis || [],
      notes: notes || '',
    });
    res.status(201).json({ message: 'Mandi comparison saved.', savedMandi: saved });
  } catch (err) {
    next(err);
  }
}

async function deleteSavedMandi(req, res, next) {
  try {
    const deleted = await SavedMandi.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) return res.status(404).json({ message: 'Saved mandi comparison not found.' });
    res.json({ message: 'Saved mandi comparison deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getSavedCrops,
  saveCrop,
  deleteSavedCrop,
  getSavedMandis,
  saveMandiComparison,
  deleteSavedMandi,
};
