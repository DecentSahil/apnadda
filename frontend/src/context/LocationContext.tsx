import React, { createContext, useContext, useState, useEffect } from 'react';

import { lookupPincode, findNearestKnownLocation } from '../utils/locationData';

export interface LocationState {
  postalCode: string;
  locality: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  radiusKm: number;
}

interface LocationContextType {
  location: LocationState;
  setLocation: (loc: Partial<LocationState>) => void;
  detectBrowserLocation: () => Promise<void>;
  locationModalOpen: boolean;
  setLocationModalOpen: (open: boolean) => void;
}

const DEFAULT_LOCATION: LocationState = {
  postalCode: '110001',
  locality: 'Connaught Place',
  city: 'New Delhi',
  latitude: 28.6315,
  longitude: 77.2167,
  radiusKm: 15.0,
};

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [location, setLocationState] = useState<LocationState>(() => {
    const saved = localStorage.getItem('apnadda_location');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.postalCode) {
          const known = lookupPincode(parsed.postalCode);
          if (known && (parsed.latitude == null || parsed.city !== known.city)) {
            return {
              ...parsed,
              city: known.city,
              locality: parsed.locality || known.locality,
              latitude: known.latitude,
              longitude: known.longitude,
            };
          }
        }
        return parsed;
      } catch (e) {
      }
    }
    return DEFAULT_LOCATION;
  });

  const [locationModalOpen, setLocationModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('apnadda_location', JSON.stringify(location));
  }, [location]);

  const setLocation = (loc: Partial<LocationState>) => {
    setLocationState(prev => {
      let nextPostalCode = loc.postalCode !== undefined ? loc.postalCode.trim() : prev.postalCode;
      let nextLocality = loc.locality !== undefined ? loc.locality : prev.locality;
      let nextCity = loc.city !== undefined ? loc.city : prev.city;
      let nextLat = loc.latitude !== undefined ? loc.latitude : prev.latitude;
      let nextLng = loc.longitude !== undefined ? loc.longitude : prev.longitude;
      let nextRadius = loc.radiusKm !== undefined ? loc.radiusKm : prev.radiusKm;

      if (loc.postalCode !== undefined && loc.latitude === undefined && loc.longitude === undefined) {
        const known = lookupPincode(nextPostalCode);
        if (known) {
          nextLat = known.latitude;
          nextLng = known.longitude;
          nextCity = known.city;
          if (!loc.locality || loc.locality === 'Custom Locality') {
            nextLocality = known.locality;
          }
        } else {
          nextLat = null;
          nextLng = null;
        }
      }

      return {
        postalCode: nextPostalCode,
        locality: nextLocality,
        city: nextCity,
        latitude: nextLat,
        longitude: nextLng,
        radiusKm: nextRadius,
      };
    });
  };

  const detectBrowserLocation = async () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const userLat = pos.coords.latitude;
        const userLng = pos.coords.longitude;

        const nearestHub = findNearestKnownLocation(userLat, userLng, 50);
        if (nearestHub) {
          setLocation({
            latitude: userLat,
            longitude: userLng,
            postalCode: nearestHub.postalCode,
            locality: `Near ${nearestHub.locality}`,
            city: nearestHub.city,
          });
          return;
        }

        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${userLat}&lon=${userLng}&zoom=14&addressdetails=1`,
            { headers: { 'User-Agent': 'locaLift-Marketplace/1.0' } }
          );
          if (resp.ok) {
            const data = await resp.json();
            const addr = data.address || {};
            const pin = addr.postcode ? addr.postcode.replace(/[^0-9]/g, '').slice(0, 6) : '';
            const locality = addr.suburb || addr.neighbourhood || addr.residential || addr.road || 'Local Area';
            const city = addr.city || addr.town || addr.state_district || 'Local City';

            setLocation({
              latitude: userLat,
              longitude: userLng,
              postalCode: pin || prevPostalCode(userLat, userLng),
              locality,
              city,
            });
            return;
          }
        } catch (e) {
        }

        setLocation({
          latitude: userLat,
          longitude: userLng,
          locality: 'Current GPS Location',
          city: 'Local Area',
        });
      },
      err => {
        console.warn('Geolocation error:', err);
      }
    );
  };

  function prevPostalCode(lat: number, lng: number): string {
    const nearest = findNearestKnownLocation(lat, lng, 500);
    return nearest ? nearest.postalCode : '110001';
  }

  return (
    <LocationContext.Provider
      value={{
        location,
        setLocation,
        detectBrowserLocation,
        locationModalOpen,
        setLocationModalOpen,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be used within a LocationProvider');
  return ctx;
};
