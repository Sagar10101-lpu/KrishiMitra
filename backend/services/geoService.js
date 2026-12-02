// Approximate coordinates for major Indian agricultural districts & PIN prefix centroids
const LOCATION_COORDS = {
  // Punjab
  'Ludhiana': { lat: 30.901, lon: 75.8573 },
  'Amritsar': { lat: 31.634, lon: 74.8723 },
  'Patiala': { lat: 30.3398, lon: 76.3869 },
  // Haryana
  'Karnal': { lat: 29.6857, lon: 76.9905 },
  'Hisar': { lat: 29.1492, lon: 75.7217 },
  // Uttar Pradesh
  'Agra': { lat: 27.1767, lon: 78.0081 },
  'Lucknow': { lat: 26.8467, lon: 80.9462 },
  'Varanasi': { lat: 25.3176, lon: 82.9739 },
  'Meerut': { lat: 28.9845, lon: 77.7064 },
  // Maharashtra
  'Nashik': { lat: 19.9975, lon: 73.7898 },
  'Pune': { lat: 18.5204, lon: 73.8567 },
  'Nagpur': { lat: 21.1458, lon: 79.0882 },
  'Latur': { lat: 18.4088, lon: 76.5604 },
  // Madhya Pradesh
  'Indore': { lat: 22.7196, lon: 75.8577 },
  'Bhopal': { lat: 23.2599, lon: 77.4126 },
  'Ujjain': { lat: 23.1765, lon: 75.7885 },
  // Gujarat
  'Rajkot': { lat: 22.3039, lon: 70.8022 },
  'Ahmedabad': { lat: 23.0225, lon: 72.5714 },
  'Surat': { lat: 21.1702, lon: 72.8311 },
  // Rajasthan
  'Jaipur': { lat: 26.9124, lon: 75.7873 },
  'Kota': { lat: 25.2138, lon: 75.8648 },
  // Karnataka
  'Bengaluru Rural': { lat: 13.2846, lon: 77.6078 },
  'Hubballi': { lat: 15.3647, lon: 75.124 },
  // Andhra Pradesh & Telangana
  'Guntur': { lat: 16.3067, lon: 80.4365 },
  'Nizamabad': { lat: 18.6725, lon: 78.0941 },
  // Tamil Nadu
  'Erode': { lat: 11.341, lon: 77.7172 },
  'Coimbatore': { lat: 11.0168, lon: 76.9558 },
  // West Bengal & Bihar
  'Bardhaman': { lat: 23.2324, lon: 87.8615 },
  'Patna': { lat: 25.5941, lon: 85.1376 },
};

const PIN_PREFIX_COORDS = {
  '14': { lat: 30.9, lon: 75.85 }, // Punjab
  '13': { lat: 29.68, lon: 76.99 }, // Haryana
  '20': { lat: 28.6, lon: 77.6 }, // Western UP
  '22': { lat: 26.85, lon: 80.95 }, // Central UP
  '28': { lat: 27.18, lon: 78.0 }, // Agra/UP
  '41': { lat: 18.52, lon: 73.86 }, // Pune/MH
  '42': { lat: 20.0, lon: 73.79 }, // Nashik/MH
  '44': { lat: 21.15, lon: 79.09 }, // Nagpur/MH
  '45': { lat: 22.72, lon: 75.86 }, // Indore/MP
  '46': { lat: 23.26, lon: 77.41 }, // Bhopal/MP
  '36': { lat: 22.3, lon: 70.8 }, // Rajkot/GJ
  '38': { lat: 23.02, lon: 72.57 }, // Ahmedabad/GJ
  '30': { lat: 26.91, lon: 75.79 }, // Jaipur/RJ
  '32': { lat: 25.21, lon: 75.86 }, // Kota/RJ
  '52': { lat: 16.31, lon: 80.44 }, // Guntur/AP
  '50': { lat: 18.67, lon: 78.09 }, // Telangana
  '56': { lat: 13.0, lon: 77.6 }, // Karnataka
  '63': { lat: 11.34, lon: 77.72 }, // Erode/TN
  '71': { lat: 23.23, lon: 87.86 }, // West Bengal
  '80': { lat: 25.59, lon: 85.14 }, // Bihar
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function resolveReferencePoint({ district, pinCode }) {
  if (pinCode && String(pinCode).trim().length >= 2) {
    const prefix = String(pinCode).trim().slice(0, 2);
    if (PIN_PREFIX_COORDS[prefix]) {
      return { ...PIN_PREFIX_COORDS[prefix], resolvedFrom: `PIN prefix ${prefix}xxxx` };
    }
  }
  if (district && LOCATION_COORDS[district]) {
    return { ...LOCATION_COORDS[district], resolvedFrom: `${district} district center` };
  }
  return null;
}

module.exports = {
  haversineKm,
  resolveReferencePoint,
};
