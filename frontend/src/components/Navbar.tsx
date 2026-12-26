import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation as useRouterLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { useCart } from '../context/CartContext';
import { BrandLogo } from './BrandLogo';
import {
  MapPin, Search, ShoppingBag, User as UserIcon, Store, Shield, LogOut,
  Menu, X, Home, Compass, Package, ChevronRight
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { location, hasLocation, setLocationModalOpen } = useLocation();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const routerLocation = useRouterLocation();

  const [searchQuery, setSearchQuery] = useState(() => new URLSearchParams(routerLocation.search).get('query') || '');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
    const urlQuery = new URLSearchParams(routerLocation.search).get('query') || '';
    setSearchQuery(urlQuery);
  }, [routerLocation.pathname, routerLocation.search]);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  return (
    <>
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        backgroundColor: '#ffffff', borderBottom: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div className="container hide-mobile" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '70px', gap: '1rem' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexShrink: 0 }}>
            <Link to="/" style={{ textDecoration: 'none' }}>
              <BrandLogo size="md" />
            </Link>

            <button
              onClick={() => setLocationModalOpen(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-full)', padding: '0.4rem 0.85rem',
                cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s'
              }}
            >
              <MapPin size={16} color="var(--primary)" />
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.1 }}>
                  {hasLocation ? (location.locality || 'Deliver to') : 'Set Location'}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  {hasLocation ? `PIN ${location.postalCode} (${location.radiusKm} km)` : 'Enter PIN or allow GPS'}
                </div>
              </div>
            </button>
          </div>

          <form onSubmit={handleSearchSubmit} style={{ flex: 1, maxWidth: '460px', position: 'relative' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search atta, oil, rice, milk, nearby products..."
              style={{
                width: '100%', padding: '0.65rem 1rem 0.65rem 2.5rem',
                borderRadius: 'var(--radius-full)', border: '1.5px solid var(--border)',
                backgroundColor: 'var(--bg-main)', fontSize: '0.875rem', outline: 'none'
              }}
            />
            <Search size={17} color="var(--text-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
            {(!user || user.role === 'SELLER' || user.role === 'ADMIN') && (
              <Link
                to="/seller/dashboard"
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <Store size={15} color="var(--primary)" />
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Seller Hub</span>
              </Link>
            )}

            {user?.role === 'ADMIN' && (
              <Link
                to="/admin/dashboard"
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <Shield size={15} color="var(--accent-purple)" />
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Admin</span>
              </Link>
            )}

            <Link
              to="/cart"
              className="btn btn-primary btn-sm"
              style={{ borderRadius: 'var(--radius-full)', padding: '0.5rem 0.9rem', position: 'relative' }}
            >
              <ShoppingBag size={17} />
              <span style={{ fontWeight: 700 }}>Cart</span>
              {itemCount > 0 && (
                <span style={{
                  position: 'absolute', top: '-6px', right: '-6px',
                  backgroundColor: 'var(--accent-amber)', color: '#000000',
                  fontSize: '0.7rem', fontWeight: 800, borderRadius: 'var(--radius-full)',
                  padding: '0.1rem 0.45rem', minWidth: '18px', textAlign: 'center'
                }}>
                  {itemCount}
                </span>
              )}
            </Link>

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Link to="/profile" className="btn btn-secondary btn-sm" style={{ padding: '0.4rem 0.65rem' }}>
                  <UserIcon size={16} />
                  <span style={{ maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.fullName.split(' ')[0]}
                  </span>
                </Link>
                <button onClick={logout} aria-label="Logout" className="btn btn-secondary btn-sm" title="Logout" style={{ padding: '0.4rem' }}>
                  <LogOut size={16} color="var(--text-muted)" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn btn-secondary btn-sm">
                Sign In
              </Link>
            )}
          </div>
        </div>

        <div className="container hide-desktop" style={{ padding: '0.5rem 0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.45rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
              <Link to="/" style={{ textDecoration: 'none', flexShrink: 0 }}>
                <BrandLogo size="sm" showTagline={false} />
              </Link>

              <button
                onClick={() => setLocationModalOpen(true)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.25rem',
                  backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-full)', padding: '0.25rem 0.55rem',
                  cursor: 'pointer', maxWidth: '140px', overflow: 'hidden'
                }}
              >
                <MapPin size={13} color="var(--primary)" style={{ flexShrink: 0 }} />
                <span style={{
                  fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-main)',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                }}>
                  {hasLocation ? (location.locality ? location.locality.split('/')[0].trim() : `PIN ${location.postalCode}`) : 'Set PIN / GPS'}
                </span>
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
              <Link
                to="/cart"
                className="btn btn-primary"
                style={{
                  borderRadius: 'var(--radius-full)', padding: '0.35rem 0.65rem',
                  fontSize: '0.75rem', position: 'relative', minHeight: '36px'
                }}
              >
                <ShoppingBag size={15} />
                {itemCount > 0 && (
                  <span style={{
                    position: 'absolute', top: '-5px', right: '-5px',
                    backgroundColor: 'var(--accent-amber)', color: '#000000',
                    fontSize: '0.65rem', fontWeight: 800, borderRadius: 'var(--radius-full)',
                    padding: '0.05rem 0.35rem', minWidth: '16px', textAlign: 'center'
                  }}>
                    {itemCount}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setMobileMenuOpen(true)}
                className="btn btn-secondary"
                aria-label="Open Navigation Menu"
                style={{
                  padding: '0.35rem 0.6rem', minHeight: '36px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >
                <Menu size={18} color="var(--text-main)" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSearchSubmit} style={{ position: 'relative', width: '100%' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search atta, dal, oil, milk, shops..."
              style={{
                width: '100%', padding: '0.55rem 0.85rem 0.55rem 2.25rem',
                borderRadius: 'var(--radius-full)', border: '1px solid var(--border)',
                backgroundColor: 'var(--bg-main)', fontSize: '0.85rem', outline: 'none'
              }}
            />
            <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
          </form>
        </div>
      </header>

      {mobileMenuOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)'
        }}>
          <div
            onClick={() => setMobileMenuOpen(false)}
            style={{ position: 'absolute', inset: 0 }}
          />

          <div
            className="slide-in-right"
            style={{
              position: 'absolute', top: 0, right: 0, bottom: 0,
              width: '85%', maxWidth: '340px', backgroundColor: '#ffffff',
              boxShadow: 'var(--shadow-hover)', display: 'flex', flexDirection: 'column',
              zIndex: 1001, overflowY: 'auto'
            }}
          >
            <div style={{
              padding: '1.25rem 1rem', borderBottom: '1px solid var(--border)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              backgroundColor: 'var(--bg-subtle)'
            }}>
              <Link to="/" style={{ textDecoration: 'none' }} onClick={() => setMobileMenuOpen(false)}>
                <BrandLogo size="sm" />
              </Link>
              <button
                onClick={() => setMobileMenuOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.35rem', color: 'var(--text-muted)' }}
              >
                <X size={22} />
              </button>
            </div>

            <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>
              {user ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    width: '42px', height: '42px', borderRadius: '50%',
                    backgroundColor: 'var(--primary-light)', color: 'var(--primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800
                  }}>
                    {user.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {user.fullName}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {user.email}
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>Welcome to locaLift!</div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link to="/login" className="btn btn-primary btn-sm" style={{ flex: 1, textAlign: 'center' }}>
                      Sign In
                    </Link>
                    <Link to="/register" className="btn btn-secondary btn-sm" style={{ flex: 1, textAlign: 'center' }}>
                      Register
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid var(--border)', backgroundColor: '#f0fdf4' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: '#15803d' }}>
                  Active Delivery Hub
                </span>
                <button
                  onClick={() => { setLocationModalOpen(true); setMobileMenuOpen(false); }}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Change
                </button>
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {location.locality || 'Default Region'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                PIN {location.postalCode} • Radius: {location.radiusKm} km
              </div>
            </div>

            <div style={{ padding: '0.75rem 0', flex: 1 }}>
              <Link
                to="/"
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0.75rem 1rem', color: 'var(--text-main)', textDecoration: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Home size={18} color="var(--primary)" />
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Home</span>
                </div>
                <ChevronRight size={16} color="var(--text-muted)" />
              </Link>

              <Link
                to="/search"
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0.75rem 1rem', color: 'var(--text-main)', textDecoration: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Compass size={18} color="var(--primary)" />
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Compare All Prices</span>
                </div>
                <ChevronRight size={16} color="var(--text-muted)" />
              </Link>

              <Link
                to="/cart"
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0.75rem 1rem', color: 'var(--text-main)', textDecoration: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <ShoppingBag size={18} color="var(--primary)" />
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Shopping Cart ({itemCount})</span>
                </div>
                <ChevronRight size={16} color="var(--text-muted)" />
              </Link>

              {user && (
                <Link
                  to="/orders"
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0.75rem 1rem', color: 'var(--text-main)', textDecoration: 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Package size={18} color="var(--primary)" />
                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>My Orders</span>
                  </div>
                  <ChevronRight size={16} color="var(--text-muted)" />
                </Link>
              )}

              <div style={{ height: '1px', backgroundColor: 'var(--border)', margin: '0.5rem 0' }} />

              <Link
                to="/seller/dashboard"
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0.75rem 1rem', color: 'var(--text-main)', textDecoration: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Store size={18} color="var(--primary)" />
                  <div>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, display: 'block' }}>Seller Hub</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Manage Store & Inventory</span>
                  </div>
                </div>
                <ChevronRight size={16} color="var(--text-muted)" />
              </Link>

              {user?.role === 'ADMIN' && (
                <Link
                  to="/admin/dashboard"
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0.75rem 1rem', color: 'var(--text-main)', textDecoration: 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Shield size={18} color="var(--accent-purple)" />
                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Admin Dashboard</span>
                  </div>
                  <ChevronRight size={16} color="var(--text-muted)" />
                </Link>
              )}

              {user && (
                <Link
                  to="/profile"
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0.75rem 1rem', color: 'var(--text-main)', textDecoration: 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <UserIcon size={18} color="var(--text-muted)" />
                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Profile & Addresses</span>
                  </div>
                  <ChevronRight size={16} color="var(--text-muted)" />
                </Link>
              )}
            </div>

            {user && (
              <div style={{ padding: '1rem', borderTop: '1px solid var(--border)' }}>
                <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="btn btn-secondary"
                  style={{ width: '100%', justifyContent: 'center', color: '#b91c1c' }}
                >
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

