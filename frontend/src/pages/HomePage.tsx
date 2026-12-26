import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLocation } from '../context/LocationContext';
import { api } from '../services/api';
import { Shop, Category, ProductSearchHighlight } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ArrowRight, MapPin, Tag, Store, ShieldCheck, Sparkles, Clock, Truck, CheckCircle2, Navigation } from 'lucide-react';

export const HomePage: React.FC = () => {
  const { location, hasLocation, detectBrowserLocation, setLocationModalOpen } = useLocation();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [nearbyShops, setNearbyShops] = useState<Shop[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<ProductSearchHighlight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!hasLocation) {
        setFeaturedProducts([]);
        setNearbyShops([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const [cats, shops, prods] = await Promise.all([
          api.catalog.getCategories(),
          api.discovery.getNearbyShops({
            lat: location.latitude || undefined,
            lng: location.longitude || undefined,
            postalCode: location.postalCode,
            radiusKm: location.radiusKm,
          }),
          api.discovery.search({
            lat: location.latitude || undefined,
            lng: location.longitude || undefined,
            postalCode: location.postalCode,
            radiusKm: location.radiusKm,
            size: 8,
          }),
        ]);
        setCategories(cats || []);
        setNearbyShops(shops || []);
        setFeaturedProducts(prods || []);
      } catch (err: any) {
        setError(err.message || 'Unable to load marketplace data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [location, hasLocation]);

  return (
    <div className="fade-in">
      {error && (
        <div className="container" style={{ paddingTop: '1rem' }}>
          <div style={{
            backgroundColor: '#fee2e2', color: '#991b1b', padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600
          }}>
            {error}
          </div>
        </div>
      )}
      
      <section style={{
        background: 'linear-gradient(135deg, #064e3b 0%, #059669 50%, #047857 100%)',
        color: '#ffffff', padding: 'clamp(2rem, 4vw, 3.25rem) 0', position: 'relative', overflow: 'hidden'
      }}>
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: '640px' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
              backgroundColor: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
              padding: '0.3rem 0.75rem', borderRadius: 'var(--radius-full)',
              fontSize: '0.75rem', fontWeight: 700, marginBottom: '1rem'
            }}>
              <Sparkles size={14} color="#fcd34d" />
              <span>HYPERLOCAL PRICE TRANSPARENCY</span>
            </div>

            <h1 style={{
              fontSize: 'clamp(1.6rem, 5vw, 2.5rem)',
              lineHeight: 1.2, fontWeight: 800, color: '#ffffff',
              marginBottom: '0.85rem'
            }}>
              Compare nearby shop prices. Get the best deal every time.
            </h1>

            <p style={{
              fontSize: 'clamp(0.85rem, 2.5vw, 1.05rem)',
              color: '#d1fae5', marginBottom: '1.5rem', lineHeight: 1.5
            }}>
              Why pay more? locaLift scans neighborhood kirana stores, reveals the cheapest product price, calculates true delivery costs, and connects you directly.
            </p>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => navigate('/search')}
                className="btn"
                style={{
                  backgroundColor: '#ffffff', color: 'var(--primary)',
                  fontWeight: 700, padding: '0.7rem 1.25rem', fontSize: '0.875rem',
                  flex: '1 1 auto', minWidth: '160px'
                }}
              >
                Compare Product Prices <ArrowRight size={16} />
              </button>
              <button
                onClick={() => setLocationModalOpen(true)}
                className="btn"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff',
                  border: '1px solid rgba(255,255,255,0.35)', padding: '0.7rem 1rem',
                  fontSize: '0.85rem', flex: '1 1 auto', minWidth: '160px'
                }}
              >
                <MapPin size={15} /> {hasLocation ? `PIN ${location.postalCode} (Change)` : 'Set Location / PIN'}
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '1.5rem' }}>

        <section style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '0.75rem',
          marginBottom: '2rem',
        }}>
          {[
            { icon: <Tag size={18} color="var(--primary)" />, title: 'Live Local Price Match', desc: 'Real-time rates across nearby stores' },
            { icon: <ShieldCheck size={18} color="var(--primary)" />, title: 'Verified Kirana Partners', desc: 'KYC-approved neighborhood shops' },
            { icon: <Truck size={18} color="var(--primary)" />, title: 'Transparent Delivery', desc: 'Exact delivery & free-shipping thresholds' },
            { icon: <CheckCircle2 size={18} color="var(--primary)" />, title: 'Zero Hidden Markups', desc: 'Direct store MRP & discounts' },
          ].map((vp, i) => (
            <div key={i} className="card" style={{ padding: '0.85rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '0.5rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-md)', flexShrink: 0 }}>
                {vp.icon}
              </div>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main)' }}>{vp.title}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{vp.desc}</div>
              </div>
            </div>
          ))}
        </section>

        {!hasLocation ? (
          <section className="card" style={{ padding: '2.5rem 1.5rem', textAlign: 'center', marginBottom: '3rem', border: '1.5px dashed var(--primary)' }}>
            <MapPin size={40} color="var(--primary)" style={{ margin: '0 auto 0.85rem' }} />
            <h2 style={{ fontSize: '1.35rem', marginBottom: '0.45rem' }}>Enter your PIN or allow location access</h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '480px', margin: '0 auto 1.35rem', fontSize: '0.9rem' }}>
              Products and live neighborhood shop prices are shown only for your area. Share your GPS location or enter a 6-digit PIN code to browse.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => detectBrowserLocation()} className="btn btn-primary">
                <Navigation size={15} /> Allow GPS Location
              </button>
              <button onClick={() => setLocationModalOpen(true)} className="btn btn-outline">
                <MapPin size={15} /> Enter PIN Code
              </button>
            </div>
          </section>
        ) : (
        <>
        <section style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: 'clamp(1.15rem, 3vw, 1.35rem)' }}>Shop by Category</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Essential grocery & household staples</p>
            </div>
          </div>

          <div className="grid-categories">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/search?category=${encodeURIComponent(cat.name)}`}
                className="card"
                style={{
                  padding: '0.95rem 0.75rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.3rem',
                  borderTop: '3px solid var(--primary)',
                  transition: 'transform 0.15s ease',
                }}
              >
                <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.25 }}>
                  {cat.name}
                </span>
                {cat.description && (
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.25 }}>
                    {cat.description}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>

        <section style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Tag size={18} color="var(--primary)" />
                <h2 style={{ fontSize: 'clamp(1.15rem, 3vw, 1.35rem)' }}>Best Deals & Live Comparisons</h2>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Comparing prices across shops in PIN {location.postalCode} ({location.radiusKm} km radius)
              </p>
            </div>
            <Link to="/search" className="btn btn-outline btn-sm" style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}>
              View All Products <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="grid-products">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="card" style={{ padding: '1rem' }}>
                  <div className="skeleton" style={{ height: '165px', marginBottom: '0.75rem' }} />
                  <div className="skeleton" style={{ height: '12px', width: '60%', marginBottom: '0.5rem' }} />
                  <div className="skeleton" style={{ height: '18px', width: '90%', marginBottom: '0.85rem' }} />
                  <div className="skeleton" style={{ height: '36px', width: '100%' }} />
                </div>
              ))}
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>No products listed yet near PIN {location.postalCode}.</p>
              <button onClick={() => setLocationModalOpen(true)} className="btn btn-primary btn-sm">
                Expand Radius or Change Location
              </button>
            </div>
          ) : (
            <div className="grid-products">
              {featuredProducts.map((item) => (
                <ProductCard key={item.product.id} item={item} />
              ))}
            </div>
          )}
        </section>

        <section style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Store size={20} color="var(--primary)" />
                <h2 style={{ fontSize: '1.35rem' }}>Neighborhood Shops</h2>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Verified local physical stores near your location</p>
            </div>
          </div>

          {nearbyShops.length === 0 ? (
            <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No physical stores currently active in your exact search radius.
            </div>
          ) : (
            <div className="grid-shops">
              {nearbyShops.map((s: Shop) => (
                <div key={s.id} className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{s.shopName}</h3>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.shopCategory || 'Grocery & Essentials'}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <span className="badge badge-green" style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.68rem' }}>
                        <ShieldCheck size={12} /> Verified
                      </span>
                      {s.openToday && (
                        <span className="badge badge-blue" style={{ fontSize: '0.68rem' }}>Open</span>
                      )}
                    </div>
                  </div>

                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                    {s.addressLine}, {s.locality}, PIN {s.postalCode}
                  </p>

                  {(s.openingTime || s.closingTime) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                      <Clock size={13} />
                      <span>Hours: {s.openingTime || '08:00'} – {s.closingTime || '22:00'}</span>
                    </div>
                  )}

                  <div style={{
                    display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem',
                    backgroundColor: 'var(--bg-subtle)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)',
                    marginBottom: '1rem', flexWrap: 'wrap', gap: '0.35rem'
                  }}>
                    <span>Distance: <strong>{s.distanceKm ? `${s.distanceKm} km` : 'Local'}</strong></span>
                    <span>Min Order: <strong>₹{s.minOrderAmount || 0}</strong></span>
                    <span>Delivery: <strong>{s.baseDeliveryFee ? `₹${s.baseDeliveryFee}` : 'Free'}</strong></span>
                  </div>

                  <Link to={`/shops/${s.id}`} className="btn btn-secondary btn-sm" style={{ marginTop: 'auto' }}>
                    Visit Store <ArrowRight size={14} />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
        </>
        )}

      </div>
    </div>
  );
};
