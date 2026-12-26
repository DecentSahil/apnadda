import React, { useState, useEffect } from 'react';
import { useLocation } from '../context/LocationContext';
import { lookupPincode, FEATURED_REGIONS, KnownLocation } from '../utils/locationData';
import { MapPin, Navigation, X, Check, Building2 } from 'lucide-react';

export const LocationModal: React.FC = () => {
  const { location, setLocation, detectBrowserLocation, locationModalOpen, setLocationModalOpen } = useLocation();
  const [pin, setPin] = useState(location.postalCode);
  const [locality, setLocality] = useState(location.locality);
  const [radius, setRadius] = useState(location.radiusKm);
  const [matchedLocation, setMatchedLocation] = useState<KnownLocation | null>(null);

  useEffect(() => {
    if (locationModalOpen) {
      setPin(location.postalCode);
      setLocality(location.locality);
      setRadius(location.radiusKm);
      setMatchedLocation(lookupPincode(location.postalCode));
    }
  }, [locationModalOpen, location]);

  useEffect(() => {
    if (!locationModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLocationModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [locationModalOpen, setLocationModalOpen]);

  const handlePinChange = (val: string) => {
    const cleaned = val.replace(/[^0-9]/g, '').slice(0, 6);
    setPin(cleaned);
    const match = lookupPincode(cleaned);
    setMatchedLocation(match);
    if (match) {
      setLocality(match.locality);
    }
  };

  const handleSelectPreset = (preset: KnownLocation) => {
    setPin(preset.postalCode);
    setLocality(preset.locality);
    setMatchedLocation(preset);
  };

  if (!locationModalOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPin = pin.trim();
    if (cleanPin.length < 6) {
      return;
    }
    const match = lookupPincode(cleanPin);

    setLocation({
      postalCode: cleanPin,
      locality: locality.trim() || (match ? match.locality : 'Local Area'),
      city: match ? match.city : location.city,
      latitude: match ? match.latitude : null,
      longitude: match ? match.longitude : null,
      radiusKm: Number(radius),
    });
    setLocationModalOpen(false);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.75rem'
    }}>
      <div className="card fade-in" style={{ width: '100%', maxWidth: '480px', padding: 'clamp(1rem, 3vw, 1.75rem)', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={22} color="var(--primary)" />
            <h3 style={{ fontSize: '1.25rem' }}>Select Delivery Location</h3>
          </div>
          <button
            type="button"
            aria-label="Close location modal"
            onClick={() => setLocationModalOpen(false)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            Featured Demo Market Hubs
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.5rem' }}>
            {FEATURED_REGIONS.map(reg => {
              const isSelected = pin === reg.postalCode;
              return (
                <button
                  key={reg.postalCode}
                  type="button"
                  onClick={() => handleSelectPreset(reg)}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
                    padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-md)',
                    border: `1.5px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                    backgroundColor: isSelected ? 'var(--primary-light)' : '#ffffff',
                    cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: '0.2rem' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: isSelected ? 'var(--primary)' : 'var(--text-main)' }}>
                      {reg.city}
                    </span>
                    {isSelected && <Check size={14} color="var(--primary)" />}
                  </div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
                    {reg.locality}
                  </span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.15rem' }}>
                    {reg.postalCode}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={async () => {
            const ok = await detectBrowserLocation();
            if (ok) setLocationModalOpen(false);
          }}
          className="btn btn-secondary"
          style={{ width: '100%', marginBottom: '1.25rem', borderColor: 'var(--primary)', color: 'var(--primary)', fontSize: '0.85rem' }}
        >
          <Navigation size={15} />
          Detect My Current GPS Location
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }}></div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>OR ENTER PINCODE</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }}></div>
        </div>

        <form onSubmit={handleSave}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Postal PIN Code
            </label>
            <input
              type="text"
              value={pin}
              onChange={e => handlePinChange(e.target.value)}
              placeholder="e.g. 800001 or 110001"
              maxLength={6}
              required
              style={{
                width: '100%', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)', fontSize: '1rem', fontWeight: 700,
                letterSpacing: '0.05em'
              }}
            />
            {matchedLocation && (
              <div style={{
                marginTop: '0.4rem', fontSize: '0.8rem', color: '#047857',
                backgroundColor: '#ecfdf5', padding: '0.35rem 0.65rem', borderRadius: 'var(--radius-sm)',
                display: 'flex', alignItems: 'center', gap: '0.4rem'
              }}>
                <Building2 size={14} />
                <span>Verified Hub: <strong>{matchedLocation.locality}, {matchedLocation.city} ({matchedLocation.state})</strong></span>
              </div>
            )}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Locality / Landmark
            </label>
            <input
              type="text"
              value={locality}
              onChange={e => setLocality(e.target.value)}
              placeholder="e.g. Fraser Road / Connaught Place"
              style={{
                width: '100%', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)', fontSize: '0.95rem'
              }}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Proximity Search Radius: {radius} km
            </label>
            <input
              type="range"
              min="2"
              max="35"
              step="1"
              value={radius}
              onChange={e => setRadius(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <span>2 km (Local)</span>
              <span>15 km (Standard)</span>
              <span>35 km (Regional)</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setLocationModalOpen(false)}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              Apply Location
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
