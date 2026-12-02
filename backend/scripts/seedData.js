const User = require('../models/User');
const Crop = require('../models/Crop');
const Mandi = require('../models/Mandi');
const MandiPrice = require('../models/MandiPrice');
const SavedCrop = require('../models/SavedCrop');

const CROPS_SEED = [
  {
    name: 'Wheat', hindiName: 'गेहूँ', category: 'Cereal',
    seasons: ['Rabi'], suitableSoils: ['Alluvial', 'Black', 'Clay'],
    waterRequirement: 'Medium', durationDaysMin: 120, durationDaysMax: 145,
    estimatedYieldPerAcre: '16–22 qtl/acre',
    optimalPhRange: { min: 6.0, max: 7.8 }, optimalTempRange: { min: 12, max: 24 },
    optimalRainfallRange: { min: 45, max: 105 }, mspInrPerQuintal: 2275,
    description: 'Major Rabi food grain thriving in cool northern and central plains.',
  },
  {
    name: 'Rice', hindiName: 'धान', category: 'Cereal',
    seasons: ['Kharif', 'Rabi'], suitableSoils: ['Alluvial', 'Clay', 'Laterite'],
    waterRequirement: 'High', durationDaysMin: 115, durationDaysMax: 140,
    estimatedYieldPerAcre: '18–24 qtl/acre',
    optimalPhRange: { min: 5.5, max: 7.2 }, optimalTempRange: { min: 22, max: 34 },
    optimalRainfallRange: { min: 140, max: 260 }, mspInrPerQuintal: 2300,
    description: 'Primary Kharif staple suited to moisture-retentive soils and monsoon belts.',
  },
  {
    name: 'Maize', hindiName: 'मक्का', category: 'Cereal',
    seasons: ['Kharif', 'Rabi', 'Zaid'], suitableSoils: ['Alluvial', 'Red', 'Black'],
    waterRequirement: 'Medium', durationDaysMin: 95, durationDaysMax: 115,
    estimatedYieldPerAcre: '18–26 qtl/acre',
    optimalPhRange: { min: 5.8, max: 7.5 }, optimalTempRange: { min: 20, max: 32 },
    optimalRainfallRange: { min: 65, max: 135 }, mspInrPerQuintal: 2225,
    description: 'Versatile coarse cereal used for food, feed, and starch industry.',
  },
  {
    name: 'Cotton', hindiName: 'कपास', category: 'Cash Crop',
    seasons: ['Kharif'], suitableSoils: ['Black', 'Alluvial', 'Red'],
    waterRequirement: 'Medium', durationDaysMin: 150, durationDaysMax: 180,
    estimatedYieldPerAcre: '8–13 qtl/acre',
    optimalPhRange: { min: 6.2, max: 8.2 }, optimalTempRange: { min: 24, max: 36 },
    optimalRainfallRange: { min: 55, max: 115 }, mspInrPerQuintal: 7121,
    description: 'Key fiber cash crop adapted to deep black cotton soils.',
  },
  {
    name: 'Sugarcane', hindiName: 'गन्ना', category: 'Cash Crop',
    seasons: ['Kharif', 'Rabi'], suitableSoils: ['Alluvial', 'Black', 'Clay'],
    waterRequirement: 'High', durationDaysMin: 300, durationDaysMax: 365,
    estimatedYieldPerAcre: '300–420 qtl/acre',
    optimalPhRange: { min: 6.0, max: 7.8 }, optimalTempRange: { min: 24, max: 35 },
    optimalRainfallRange: { min: 110, max: 210 }, mspInrPerQuintal: 340,
    description: 'Long-duration tropical cash crop requiring assured irrigation.',
  },
  {
    name: 'Soybean', hindiName: 'सोयाबीन', category: 'Oilseed',
    seasons: ['Kharif'], suitableSoils: ['Black', 'Red', 'Alluvial'],
    waterRequirement: 'Medium', durationDaysMin: 90, durationDaysMax: 110,
    estimatedYieldPerAcre: '7–11 qtl/acre',
    optimalPhRange: { min: 6.0, max: 7.5 }, optimalTempRange: { min: 22, max: 32 },
    optimalRainfallRange: { min: 70, max: 140 }, mspInrPerQuintal: 4892,
    description: 'Protein-rich oilseed dominant in Madhya Pradesh and Maharashtra.',
  },
  {
    name: 'Groundnut', hindiName: 'मूंगफली', category: 'Oilseed',
    seasons: ['Kharif', 'Zaid'], suitableSoils: ['Sandy', 'Red', 'Alluvial'],
    waterRequirement: 'Low-Medium', durationDaysMin: 105, durationDaysMax: 125,
    estimatedYieldPerAcre: '8–12 qtl/acre',
    optimalPhRange: { min: 5.8, max: 7.3 }, optimalTempRange: { min: 23, max: 34 },
    optimalRainfallRange: { min: 50, max: 110 }, mspInrPerQuintal: 6783,
    description: 'Major oilseed thriving in well-drained sandy loam and red soils.',
  },
  {
    name: 'Mustard', hindiName: 'सरसों', category: 'Oilseed',
    seasons: ['Rabi'], suitableSoils: ['Alluvial', 'Sandy', 'Black'],
    waterRequirement: 'Low', durationDaysMin: 110, durationDaysMax: 135,
    estimatedYieldPerAcre: '6–9 qtl/acre',
    optimalPhRange: { min: 6.0, max: 7.8 }, optimalTempRange: { min: 12, max: 23 },
    optimalRainfallRange: { min: 25, max: 65 }, mspInrPerQuintal: 5650,
    description: 'Low-water Rabi oilseed ideal for north-western India.',
  },
  {
    name: 'Chickpea', hindiName: 'चना', category: 'Pulse',
    seasons: ['Rabi'], suitableSoils: ['Black', 'Alluvial', 'Sandy'],
    waterRequirement: 'Low', durationDaysMin: 100, durationDaysMax: 125,
    estimatedYieldPerAcre: '6–9 qtl/acre',
    optimalPhRange: { min: 6.2, max: 8.0 }, optimalTempRange: { min: 14, max: 25 },
    optimalRainfallRange: { min: 25, max: 65 }, mspInrPerQuintal: 5440,
    description: 'Important Rabi pulse crop improving soil nitrogen naturally.',
  },
  {
    name: 'Pigeonpea', hindiName: 'अरहर / तूर', category: 'Pulse',
    seasons: ['Kharif'], suitableSoils: ['Red', 'Black', 'Alluvial'],
    waterRequirement: 'Low-Medium', durationDaysMin: 140, durationDaysMax: 180,
    estimatedYieldPerAcre: '5–8 qtl/acre',
    optimalPhRange: { min: 5.8, max: 7.8 }, optimalTempRange: { min: 23, max: 35 },
    optimalRainfallRange: { min: 55, max: 115 }, mspInrPerQuintal: 7550,
    description: 'Deep-rooted Kharif pulse resilient to mid-season dry spells.',
  },
  {
    name: 'Bajra', hindiName: 'बाजरा', category: 'Millet',
    seasons: ['Kharif', 'Zaid'], suitableSoils: ['Sandy', 'Red', 'Black'],
    waterRequirement: 'Low', durationDaysMin: 75, durationDaysMax: 95,
    estimatedYieldPerAcre: '8–12 qtl/acre',
    optimalPhRange: { min: 6.2, max: 8.3 }, optimalTempRange: { min: 26, max: 38 },
    optimalRainfallRange: { min: 25, max: 65 }, mspInrPerQuintal: 2625,
    description: 'Nutri-cereal millet ideal for arid and semi-arid regions.',
  },
  {
    name: 'Jowar', hindiName: 'ज्वार', category: 'Millet',
    seasons: ['Kharif', 'Rabi'], suitableSoils: ['Black', 'Red', 'Sandy'],
    waterRequirement: 'Low', durationDaysMin: 95, durationDaysMax: 115,
    estimatedYieldPerAcre: '9–13 qtl/acre',
    optimalPhRange: { min: 6.0, max: 8.2 }, optimalTempRange: { min: 24, max: 36 },
    optimalRainfallRange: { min: 35, max: 85 }, mspInrPerQuintal: 3371,
    description: 'Drought-resilient millet grown widely in Maharashtra and Karnataka.',
  },
  {
    name: 'Onion', hindiName: 'प्याज', category: 'Vegetable',
    seasons: ['Rabi', 'Kharif'], suitableSoils: ['Alluvial', 'Red', 'Black'],
    waterRequirement: 'Medium', durationDaysMin: 100, durationDaysMax: 130,
    estimatedYieldPerAcre: '80–120 qtl/acre',
    optimalPhRange: { min: 6.0, max: 7.5 }, optimalTempRange: { min: 18, max: 30 },
    optimalRainfallRange: { min: 45, max: 95 }, mspInrPerQuintal: null,
    description: 'High-demand commercial bulb vegetable with dynamic mandi pricing.',
  },
  {
    name: 'Potato', hindiName: 'आलू', category: 'Vegetable',
    seasons: ['Rabi'], suitableSoils: ['Alluvial', 'Sandy', 'Red'],
    waterRequirement: 'Medium', durationDaysMin: 85, durationDaysMax: 110,
    estimatedYieldPerAcre: '85–125 qtl/acre',
    optimalPhRange: { min: 5.2, max: 6.8 }, optimalTempRange: { min: 13, max: 23 },
    optimalRainfallRange: { min: 45, max: 95 }, mspInrPerQuintal: null,
    description: 'Cool-season tuber grown intensively in UP, Punjab, and West Bengal.',
  },
  {
    name: 'Tomato', hindiName: 'टमाटर', category: 'Vegetable',
    seasons: ['Kharif', 'Rabi', 'Zaid'], suitableSoils: ['Red', 'Alluvial', 'Black'],
    waterRequirement: 'Medium', durationDaysMin: 90, durationDaysMax: 120,
    estimatedYieldPerAcre: '100–160 qtl/acre',
    optimalPhRange: { min: 5.8, max: 7.2 }, optimalTempRange: { min: 19, max: 30 },
    optimalRainfallRange: { min: 50, max: 110 }, mspInrPerQuintal: null,
    description: 'Short-duration horticultural vegetable sensitive to seasonal arrivals.',
  },
  {
    name: 'Turmeric', hindiName: 'हल्दी', category: 'Spice',
    seasons: ['Kharif'], suitableSoils: ['Red', 'Laterite', 'Alluvial'],
    waterRequirement: 'High', durationDaysMin: 210, durationDaysMax: 260,
    estimatedYieldPerAcre: '20–30 qtl/acre',
    optimalPhRange: { min: 5.0, max: 6.8 }, optimalTempRange: { min: 22, max: 32 },
    optimalRainfallRange: { min: 120, max: 220 }, mspInrPerQuintal: null,
    description: 'Aromatic rhizome spice centered in Tamil Nadu, Telangana, and Maharashtra.',
  },
  {
    name: 'Chilli', hindiName: 'मिर्च', category: 'Spice',
    seasons: ['Kharif', 'Rabi'], suitableSoils: ['Black', 'Red', 'Alluvial'],
    waterRequirement: 'Medium', durationDaysMin: 120, durationDaysMax: 150,
    estimatedYieldPerAcre: '10–16 qtl/acre',
    optimalPhRange: { min: 5.8, max: 7.5 }, optimalTempRange: { min: 22, max: 33 },
    optimalRainfallRange: { min: 60, max: 125 }, mspInrPerQuintal: null,
    description: 'Commercial spice crop concentrated in Andhra Pradesh and Telangana.',
  },
  {
    name: 'Lentil', hindiName: 'मसूर', category: 'Pulse',
    seasons: ['Rabi'], suitableSoils: ['Alluvial', 'Clay', 'Black'],
    waterRequirement: 'Low', durationDaysMin: 105, durationDaysMax: 125,
    estimatedYieldPerAcre: '5–7 qtl/acre',
    optimalPhRange: { min: 6.0, max: 7.6 }, optimalTempRange: { min: 13, max: 24 },
    optimalRainfallRange: { min: 30, max: 70 }, mspInrPerQuintal: 6425,
    description: 'Low-input winter pulse grown across UP, Bihar, and MP.',
  },
];

const MANDIS_SEED = [
  {
    name: 'Khanna Grain Market', code: 'PB-KHN-01', state: 'Punjab', district: 'Ludhiana',
    address: 'GT Road, Khanna Mandi Yard, Ludhiana, Punjab', pinCode: '141401',
    contactPhone: '01628-220410', latitude: 30.7056, longitude: 76.2222,
    majorCommodities: ['Wheat', 'Rice', 'Maize', 'Potato'],
  },
  {
    name: 'Ludhiana New Grain Market', code: 'PB-LDH-02', state: 'Punjab', district: 'Ludhiana',
    address: 'Gill Road, New Grain Market, Ludhiana, Punjab', pinCode: '141003',
    contactPhone: '0161-2491120', latitude: 30.8805, longitude: 75.8548,
    majorCommodities: ['Wheat', 'Rice', 'Potato', 'Onion'],
  },
  {
    name: 'Amritsar Bhagtanwala Mandi', code: 'PB-ASR-03', state: 'Punjab', district: 'Amritsar',
    address: 'Bhagtanwala Grain Market, Amritsar, Punjab', pinCode: '143001',
    contactPhone: '0183-2548210', latitude: 31.617, longitude: 74.877,
    majorCommodities: ['Wheat', 'Rice', 'Potato'],
  },
  {
    name: 'Karnal Anaj Mandi', code: 'HR-KNL-01', state: 'Haryana', district: 'Karnal',
    address: 'Sector 12 Grain Market, Karnal, Haryana', pinCode: '132001',
    contactPhone: '0184-2266104', latitude: 29.6857, longitude: 76.9905,
    majorCommodities: ['Wheat', 'Rice', 'Mustard', 'Tomato'],
  },
  {
    name: 'Hisar Cotton & Grain Mandi', code: 'HR-HSR-02', state: 'Haryana', district: 'Hisar',
    address: 'Barwala Road, New Anaj Mandi, Hisar, Haryana', pinCode: '125001',
    contactPhone: '01662-231445', latitude: 29.1539, longitude: 75.7229,
    majorCommodities: ['Cotton', 'Wheat', 'Mustard', 'Chickpea'],
  },
  {
    name: 'Agra Krishi Utpadan Mandi', code: 'UP-AGR-01', state: 'Uttar Pradesh', district: 'Agra',
    address: 'Sikandra Mandi Samiti, NH-19, Agra, Uttar Pradesh', pinCode: '282007',
    contactPhone: '0562-2601890', latitude: 27.217, longitude: 77.952,
    majorCommodities: ['Potato', 'Wheat', 'Mustard', 'Onion'],
  },
  {
    name: 'Lucknow Naveen Mandi', code: 'UP-LKO-02', state: 'Uttar Pradesh', district: 'Lucknow',
    address: 'Sitapur Road, Naveen Galla Mandi, Lucknow, Uttar Pradesh', pinCode: '226021',
    contactPhone: '0522-2754102', latitude: 26.912, longitude: 80.938,
    majorCommodities: ['Wheat', 'Rice', 'Potato', 'Tomato'],
  },
  {
    name: 'Lasalgaon APMC Mandi', code: 'MH-NSK-01', state: 'Maharashtra', district: 'Nashik',
    address: 'APMC Market Yard, Lasalgaon, Nashik, Maharashtra', pinCode: '422306',
    contactPhone: '02550-266041', latitude: 20.145, longitude: 74.234,
    majorCommodities: ['Onion', 'Tomato', 'Soybean', 'Wheat'],
  },
  {
    name: 'Pune Market Yard (Gultekdi)', code: 'MH-PUN-02', state: 'Maharashtra', district: 'Pune',
    address: 'Gultekdi APMC Yard, Pune, Maharashtra', pinCode: '411037',
    contactPhone: '020-24267190', latitude: 18.491, longitude: 73.873,
    majorCommodities: ['Onion', 'Tomato', 'Potato', 'Pigeonpea'],
  },
  {
    name: 'Nagpur Kalamna APMC', code: 'MH-NGP-03', state: 'Maharashtra', district: 'Nagpur',
    address: 'Kalamna Market Yard, Kamptee Road, Nagpur, Maharashtra', pinCode: '440035',
    contactPhone: '0712-2680231', latitude: 21.175, longitude: 79.146,
    majorCommodities: ['Cotton', 'Soybean', 'Chickpea', 'Wheat'],
  },
  {
    name: 'Indore Devi Ahilya Bai Holkar Mandi', code: 'MP-IND-01', state: 'Madhya Pradesh', district: 'Indore',
    address: 'Chhawni Anaj Mandi, Indore, Madhya Pradesh', pinCode: '452001',
    contactPhone: '0731-2465521', latitude: 22.707, longitude: 75.876,
    majorCommodities: ['Soybean', 'Wheat', 'Chickpea', 'Onion'],
  },
  {
    name: 'Rajkot Marketing Yard', code: 'GJ-RJK-01', state: 'Gujarat', district: 'Rajkot',
    address: 'Gondal Road APMC Yard, Rajkot, Gujarat', pinCode: '360004',
    contactPhone: '0281-2361822', latitude: 22.273, longitude: 70.793,
    majorCommodities: ['Groundnut', 'Cotton', 'Wheat', 'Onion'],
  },
  {
    name: 'Jaipur Muhana Mandi', code: 'RJ-JPR-01', state: 'Rajasthan', district: 'Jaipur',
    address: 'Muhana Terminal Market, Sanganer, Jaipur, Rajasthan', pinCode: '302029',
    contactPhone: '0141-2735012', latitude: 26.805, longitude: 75.749,
    majorCommodities: ['Mustard', 'Wheat', 'Bajra', 'Tomato'],
  },
  {
    name: 'Guntur Mirchi Yard', code: 'AP-GNT-01', state: 'Andhra Pradesh', district: 'Guntur',
    address: 'Nallapadu Road, Agricultural Market Committee, Guntur, AP', pinCode: '522005',
    contactPhone: '0863-2233410', latitude: 16.298, longitude: 80.409,
    majorCommodities: ['Chilli', 'Cotton', 'Turmeric', 'Rice'],
  },
  {
    name: 'Erode Turmeric Market', code: 'TN-ERD-01', state: 'Tamil Nadu', district: 'Erode',
    address: 'Perundurai Road Regulated Market, Erode, Tamil Nadu', pinCode: '638011',
    contactPhone: '0424-2258901', latitude: 11.331, longitude: 77.701,
    majorCommodities: ['Turmeric', 'Groundnut', 'Maize'],
  },
  {
    name: 'Bardhaman Regulated Market', code: 'WB-BDN-01', state: 'West Bengal', district: 'Bardhaman',
    address: 'Kalna Gate Krishak Bazar, Purba Bardhaman, West Bengal', pinCode: '713101',
    contactPhone: '0342-2662218', latitude: 23.241, longitude: 87.869,
    majorCommodities: ['Rice', 'Potato', 'Mustard', 'Jute'],
  },
];

// Commodity -> baseline modal price & mandis to seed 365 days for
const COMMODITY_MARKET_MATRIX = [
  {
    commodity: 'Wheat', basePrice: 2380, amplitude: 170, trendPerDay: 0.35,
    mandiCodes: ['PB-KHN-01', 'PB-LDH-02', 'HR-KNL-01', 'MP-IND-01', 'UP-AGR-01'],
  },
  {
    commodity: 'Rice', basePrice: 2720, amplitude: 210, trendPerDay: 0.42,
    mandiCodes: ['PB-KHN-01', 'PB-ASR-03', 'HR-KNL-01', 'UP-LKO-02', 'WB-BDN-01'],
  },
  {
    commodity: 'Onion', basePrice: 1950, amplitude: 520, trendPerDay: 0.6,
    mandiCodes: ['MH-NSK-01', 'MH-PUN-02', 'MP-IND-01', 'PB-LDH-02'],
  },
  {
    commodity: 'Potato', basePrice: 1420, amplitude: 310, trendPerDay: 0.28,
    mandiCodes: ['UP-AGR-01', 'PB-LDH-02', 'WB-BDN-01', 'MH-PUN-02'],
  },
  {
    commodity: 'Soybean', basePrice: 4680, amplitude: 290, trendPerDay: 0.45,
    mandiCodes: ['MP-IND-01', 'MH-NGP-03', 'MH-NSK-01'],
  },
  {
    commodity: 'Cotton', basePrice: 6950, amplitude: 380, trendPerDay: 0.5,
    mandiCodes: ['HR-HSR-02', 'MH-NGP-03', 'GJ-RJK-01', 'AP-GNT-01'],
  },
  {
    commodity: 'Mustard', basePrice: 5520, amplitude: 260, trendPerDay: 0.38,
    mandiCodes: ['RJ-JPR-01', 'HR-KNL-01', 'UP-AGR-01', 'WB-BDN-01'],
  },
  {
    commodity: 'Chickpea', basePrice: 5680, amplitude: 320, trendPerDay: 0.55,
    mandiCodes: ['MP-IND-01', 'MH-NGP-03', 'HR-HSR-02'],
  },
  {
    commodity: 'Groundnut', basePrice: 6350, amplitude: 340, trendPerDay: 0.4,
    mandiCodes: ['GJ-RJK-01', 'TN-ERD-01'],
  },
  {
    commodity: 'Tomato', basePrice: 1780, amplitude: 620, trendPerDay: 0.3,
    mandiCodes: ['MH-PUN-02', 'MH-NSK-01', 'RJ-JPR-01', 'UP-LKO-02'],
  },
  {
    commodity: 'Turmeric', basePrice: 12800, amplitude: 950, trendPerDay: 1.4,
    mandiCodes: ['TN-ERD-01', 'AP-GNT-01'],
  },
  {
    commodity: 'Maize', basePrice: 2180, amplitude: 160, trendPerDay: 0.32,
    mandiCodes: ['PB-KHN-01', 'TN-ERD-01'],
  },
];

function deterministicNoise(seedInt) {
  const x = Math.sin(seedInt * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1; // [-1, 1]
}

async function seedDatabase({ force = false } = {}) {
  const existingUsers = await User.countDocuments();
  const existingPrices = await MandiPrice.countDocuments();

  if (!force && existingUsers > 0 && existingPrices > 0) {
    return { skipped: true, reason: 'Database already populated.' };
  }

  if (force) {
    await Promise.all([
      Crop.deleteMany({}),
      Mandi.deleteMany({}),
      MandiPrice.deleteMany({}),
    ]);
  }

  // 1. Seed Crops
  for (const crop of CROPS_SEED) {
    await Crop.findOneAndUpdate({ name: crop.name }, crop, { upsert: true, new: true });
  }

  // 2. Seed Mandis
  const mandiMap = new Map();
  for (const m of MANDIS_SEED) {
    const doc = await Mandi.findOneAndUpdate({ code: m.code }, m, { upsert: true, new: true });
    mandiMap.set(m.code, doc);
  }

  // 3. Seed Demo Farmer & Admin
  let demoFarmer = await User.findOne({ email: 'farmer@krishimitra.in' });
  if (!demoFarmer) {
    demoFarmer = await User.create({
      fullName: 'Harpreet Singh Gill',
      email: 'farmer@krishimitra.in',
      mobileNumber: '9876543210',
      password: 'Farmer@123',
      role: 'farmer',
      state: 'Punjab',
      district: 'Ludhiana',
      village: 'Jagraon',
      pinCode: '142026',
      landAreaAcres: 6.5,
      primarySoilType: 'Alluvial',
    });
  }

  let demoAdmin = await User.findOne({ email: 'admin@krishimitra.in' });
  if (!demoAdmin) {
    demoAdmin = await User.create({
      fullName: 'KrishiMitra Admin',
      email: 'admin@krishimitra.in',
      mobileNumber: '9811122233',
      password: 'Admin@123',
      role: 'admin',
      state: 'Delhi',
      district: 'New Delhi',
      village: 'Pusa Campus',
      pinCode: '110012',
      landAreaAcres: 1,
      primarySoilType: 'Alluvial',
    });
  }

  // 4. Seed 365 days of MandiPrice history (clearly marked isSample: true)
  const priceDocs = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  let seedCounter = 1;
  for (const item of COMMODITY_MARKET_MATRIX) {
    item.mandiCodes.forEach((code, mandiIdx) => {
      const mandiDoc = mandiMap.get(code);
      if (!mandiDoc) return;
      const mandiOffset = (mandiIdx - 1) * 65;

      for (let dayBack = 364; dayBack >= 0; dayBack--) {
        const dt = new Date(today);
        dt.setUTCDate(dt.getUTCDate() - dayBack);
        const t = 364 - dayBack;

        const seasonal = item.amplitude * Math.sin((2 * Math.PI * (t + mandiIdx * 19)) / 180);
        const drift = item.trendPerDay * t;
        const noise = deterministicNoise(seedCounter++) * (item.basePrice * 0.022);

        const modalPrice = Math.max(400, Math.round(item.basePrice + mandiOffset + seasonal + drift + noise));
        const spread = Math.max(40, Math.round(modalPrice * 0.06));
        const minPrice = Math.max(300, modalPrice - spread);
        const maxPrice = modalPrice + spread;

        priceDocs.push({
          commodity: item.commodity,
          mandiName: mandiDoc.name,
          mandiRef: mandiDoc._id,
          state: mandiDoc.state,
          district: mandiDoc.district,
          variety: 'FAQ / Standard',
          minPrice,
          maxPrice,
          modalPrice,
          unit: 'INR/Quintal',
          arrivalDate: dt,
          source: 'sample_dataset',
          isSample: true,
        });
      }
    });
  }

  // Also add 10 days for "Jute" in Bardhaman so insufficient-data guard can be demonstrated easily
  const bdnMandi = mandiMap.get('WB-BDN-01');
  if (bdnMandi) {
    for (let dayBack = 9; dayBack >= 0; dayBack--) {
      const dt = new Date(today);
      dt.setUTCDate(dt.getUTCDate() - dayBack);
      priceDocs.push({
        commodity: 'Jute',
        mandiName: bdnMandi.name,
        mandiRef: bdnMandi._id,
        state: bdnMandi.state,
        district: bdnMandi.district,
        variety: 'TD-5',
        minPrice: 4950,
        maxPrice: 5300,
        modalPrice: 5120 + (9 - dayBack) * 10,
        unit: 'INR/Quintal',
        arrivalDate: dt,
        source: 'sample_dataset',
        isSample: true,
      });
    }
  }

  await MandiPrice.insertMany(priceDocs, { ordered: false });

  // 5. Seed initial saved crops for demo farmer
  const existingSaved = await SavedCrop.countDocuments({ userId: demoFarmer._id });
  if (existingSaved === 0) {
    await SavedCrop.insertMany([
      {
        userId: demoFarmer._id,
        cropName: 'Wheat',
        suitabilityScore: 93.5,
        expectedSeason: 'Rabi',
        estimatedDuration: '120–145 days',
        waterRequirement: 'Medium',
        estimatedYield: '16–22 qtl/acre',
        notes: 'Primary winter crop for Ludhiana alluvial plot',
      },
      {
        userId: demoFarmer._id,
        cropName: 'Mustard',
        suitabilityScore: 86.0,
        expectedSeason: 'Rabi',
        estimatedDuration: '110–135 days',
        waterRequirement: 'Low',
        estimatedYield: '6–9 qtl/acre',
        notes: 'Low-irrigation rotation option',
      },
    ]);
  }

  return {
    skipped: false,
    crops: CROPS_SEED.length,
    mandis: MANDIS_SEED.length,
    mandiPrices: priceDocs.length,
  };
}

module.exports = { seedDatabase };
