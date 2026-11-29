export interface KnownLocation {
  postalCode: string;
  locality: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
}

export const KNOWN_PINCODES: Record<string, KnownLocation> = {
  '110001': {
    postalCode: '110001',
    locality: 'Connaught Place',
    city: 'New Delhi',
    state: 'Delhi',
    latitude: 28.6315,
    longitude: 77.2167,
  },
  '110002': {
    postalCode: '110002',
    locality: 'Daryaganj',
    city: 'New Delhi',
    state: 'Delhi',
    latitude: 28.6433,
    longitude: 77.2415,
  },
  '110003': {
    postalCode: '110003',
    locality: 'Aliganj / Lodhi Road',
    city: 'New Delhi',
    state: 'Delhi',
    latitude: 28.5878,
    longitude: 77.2241,
  },
  '110005': {
    postalCode: '110005',
    locality: 'Karol Bagh',
    city: 'New Delhi',
    state: 'Delhi',
    latitude: 28.6517,
    longitude: 77.1906,
  },
  '110006': {
    postalCode: '110006',
    locality: 'Chandni Chowk',
    city: 'Delhi',
    state: 'Delhi',
    latitude: 28.6506,
    longitude: 77.2303,
  },
  '110016': {
    postalCode: '110016',
    locality: 'Hauz Khas / Green Park',
    city: 'New Delhi',
    state: 'Delhi',
    latitude: 28.5494,
    longitude: 77.2001,
  },
  '110020': {
    postalCode: '110020',
    locality: 'Okhla Industrial Area',
    city: 'New Delhi',
    state: 'Delhi',
    latitude: 28.5283,
    longitude: 77.2751,
  },
  '110024': {
    postalCode: '110024',
    locality: 'Lajpat Nagar',
    city: 'New Delhi',
    state: 'Delhi',
    latitude: 28.5700,
    longitude: 77.2400,
  },
  '110092': {
    postalCode: '110092',
    locality: 'Laxmi Nagar',
    city: 'Delhi',
    state: 'Delhi',
    latitude: 28.6300,
    longitude: 77.2800,
  },
  '122001': {
    postalCode: '122001',
    locality: 'Old Gurgaon / Sadar Bazar',
    city: 'Gurugram',
    state: 'Haryana',
    latitude: 28.4595,
    longitude: 77.0266,
  },
  '122002': {
    postalCode: '122002',
    locality: 'DLF Phase 1 / Sector 28',
    city: 'Gurugram',
    state: 'Haryana',
    latitude: 28.4800,
    longitude: 77.0900,
  },
  '201301': {
    postalCode: '201301',
    locality: 'Sector 15 / Atta Market',
    city: 'Noida',
    state: 'Uttar Pradesh',
    latitude: 28.5800,
    longitude: 77.3100,
  },

  '800001': {
    postalCode: '800001',
    locality: 'Fraser Road / Patna GPO',
    city: 'Patna',
    state: 'Bihar',
    latitude: 25.6093,
    longitude: 85.1376,
  },
  '800003': {
    postalCode: '800003',
    locality: 'Station Road / Mahabir Mandir',
    city: 'Patna',
    state: 'Bihar',
    latitude: 25.6020,
    longitude: 85.1330,
  },
  '800004': {
    postalCode: '800004',
    locality: 'Patna University / Ashok Rajpath',
    city: 'Patna',
    state: 'Bihar',
    latitude: 25.6186,
    longitude: 85.1670,
  },
  '800006': {
    postalCode: '800006',
    locality: 'Gulzarbagh',
    city: 'Patna',
    state: 'Bihar',
    latitude: 25.6000,
    longitude: 85.1900,
  },
  '800008': {
    postalCode: '800008',
    locality: 'Patna City / Chowk',
    city: 'Patna',
    state: 'Bihar',
    latitude: 25.5900,
    longitude: 85.2200,
  },
  '800013': {
    postalCode: '800013',
    locality: 'Digha / Kurji',
    city: 'Patna',
    state: 'Bihar',
    latitude: 25.6400,
    longitude: 85.1000,
  },
  '800014': {
    postalCode: '800014',
    locality: 'Danapur Cantt',
    city: 'Patna',
    state: 'Bihar',
    latitude: 25.6300,
    longitude: 85.0400,
  },
  '800020': {
    postalCode: '800020',
    locality: 'Kankarbagh Colony',
    city: 'Patna',
    state: 'Bihar',
    latitude: 25.5941,
    longitude: 85.1580,
  },
  '800023': {
    postalCode: '800023',
    locality: 'Anisabad',
    city: 'Patna',
    state: 'Bihar',
    latitude: 25.5750,
    longitude: 85.1100,
  },
  '800024': {
    postalCode: '800024',
    locality: 'Boring Road / Sri Krishna Puri',
    city: 'Patna',
    state: 'Bihar',
    latitude: 25.6180,
    longitude: 85.1150,
  },
  '800025': {
    postalCode: '800025',
    locality: 'Rajendra Nagar',
    city: 'Patna',
    state: 'Bihar',
    latitude: 25.6000,
    longitude: 85.1600,
  },
  '800026': {
    postalCode: '800026',
    locality: 'Phulwari Sharif',
    city: 'Patna',
    state: 'Bihar',
    latitude: 25.5780,
    longitude: 85.0780,
  },

  '400001': {
    postalCode: '400001',
    locality: 'Fort / Colaba',
    city: 'Mumbai',
    state: 'Maharashtra',
    latitude: 18.9322,
    longitude: 72.8347,
  },
  '560001': {
    postalCode: '560001',
    locality: 'MG Road / Bangalore GPO',
    city: 'Bengaluru',
    state: 'Karnataka',
    latitude: 12.9716,
    longitude: 77.5946,
  },
  '700001': {
    postalCode: '700001',
    locality: 'BBD Bagh / Kolkata GPO',
    city: 'Kolkata',
    state: 'West Bengal',
    latitude: 22.5726,
    longitude: 88.3639,
  },
};

export const FEATURED_REGIONS: KnownLocation[] = [
  KNOWN_PINCODES['110001'],
  KNOWN_PINCODES['800001'],
  KNOWN_PINCODES['800020'],
];

export function lookupPincode(pin: string): KnownLocation | null {
  const cleanPin = pin.trim();
  return KNOWN_PINCODES[cleanPin] || null;
}

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function findNearestKnownLocation(lat: number, lng: number, maxRadiusKm = 60): KnownLocation | null {
  let closest: KnownLocation | null = null;
  let minDistance = Infinity;

  for (const loc of Object.values(KNOWN_PINCODES)) {
    const dist = calculateDistanceKm(lat, lng, loc.latitude, loc.longitude);
    if (dist < minDistance && dist <= maxRadiusKm) {
      minDistance = dist;
      closest = loc;
    }
  }

  return closest;
}
