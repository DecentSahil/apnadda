import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Address } from '../types';
import { User, MapPin, Package, LogOut, Plus, Trash2, Check } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, loading: authLoading, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('New Delhi');
  const [state, setState] = useState('Delhi');
  const [postalCode, setPostalCode] = useState('110001');
  const [savingAddr, setSavingAddr] = useState(false);

  const loadAddresses = async () => {
    try {
      const list = await api.users.getAddresses();
      setAddresses(list || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    setRecipientName(user.fullName || '');
    setPhone(user.phone || '');
    loadAddresses();
  }, [user, authLoading, navigate]);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      await api.users.addAddress({
        recipientName: recipientName.trim(),
        phone: phone.trim(),
        streetAddress: streetAddress.trim(),
        locality: locality.trim(),
        city: city.trim(),
        state: state.trim(),
        postalCode: postalCode.trim(),
        defaultAddress: addresses.length === 0,
      });
      setStreetAddress('');
      setLocality('');
      setShowAddForm(false);
      await loadAddresses();
    } catch (err: any) {
      showToast(err.message || 'Failed to save address', 'error');
    } finally {
      setSavingAddr(false);
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      await api.users.setDefaultAddress(id);
      await loadAddresses();
      showToast('Default delivery address updated.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update default address', 'error');
    }
  };

  const handleDeleteAddress = async (id: number) => {
    try {
      await api.users.deleteAddress(id);
      setConfirmDeleteId(null);
      await loadAddresses();
      showToast('Address deleted.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete address', 'error');
    }
  };

  if (!user) return null;

  return (
    <div className="container fade-in" style={{ padding: '2rem 1rem', maxWidth: '760px' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>My Account</h1>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Manage your profile details, saved delivery addresses, and orders.
      </p>

      <div className="card" style={{ padding: 'clamp(1rem, 3vw, 1.5rem)', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{user.fullName}</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {user.email}{user.phone ? ` • ${user.phone}` : ''}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <span className="badge badge-green">{user.role}</span>
              <span className="badge badge-gray">{user.active ? 'Active' : 'Inactive'}</span>
            </div>
          </div>
          <button onClick={logout} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <Link to="/orders" className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ padding: '0.65rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-md)' }}>
            <Package size={22} color="var(--primary)" />
          </div>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>My Orders</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>View tracking & history</p>
          </div>
        </Link>

        {user.role === 'SELLER' ? (
          <Link to="/seller/dashboard" className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ padding: '0.65rem', backgroundColor: 'var(--accent-amber-light)', borderRadius: 'var(--radius-md)' }}>
              <User size={22} color="var(--accent-amber)" />
            </div>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Seller Hub</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Manage your shop</p>
            </div>
          </Link>
        ) : (
          <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ padding: '0.65rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
              <MapPin size={22} color="var(--text-muted)" />
            </div>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{addresses.length} Addresses</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Saved destinations</p>
            </div>
          </div>
        )}
      </div>

      <div className="card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h3 style={{ fontSize: '1.15rem' }}>Saved Delivery Addresses</h3>
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn btn-primary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
          >
            <Plus size={14} /> {showAddForm ? 'Close Form' : 'Add Address'}
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddAddress} style={{ backgroundColor: 'var(--bg-subtle)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <input
                type="text"
                placeholder="Recipient Name"
                value={recipientName}
                onChange={e => setRecipientName(e.target.value)}
                required
                style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
              />
              <input
                type="text"
                placeholder="Phone Number"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                required
                style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
              />
            </div>
            <input
              type="text"
              placeholder="House / Flat / Street Address"
              value={streetAddress}
              onChange={e => setStreetAddress(e.target.value)}
              required
              style={{ width: '100%', padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', marginBottom: '0.75rem' }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
              <input
                type="text"
                placeholder="Locality"
                value={locality}
                onChange={e => setLocality(e.target.value)}
                style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
              />
              <input
                type="text"
                placeholder="City"
                value={city}
                onChange={e => setCity(e.target.value)}
                required
                style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
              />
              <input
                type="text"
                placeholder="State"
                value={state}
                onChange={e => setState(e.target.value)}
                required
                style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
              />
              <input
                type="text"
                placeholder="PIN Code"
                value={postalCode}
                onChange={e => setPostalCode(e.target.value)}
                required
                style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
              />
            </div>
            <button type="submit" disabled={savingAddr} className="btn btn-primary btn-sm">
              {savingAddr ? 'Saving...' : 'Save Address'}
            </button>
          </form>
        )}

        {loading ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading addresses...</p>
        ) : addresses.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No addresses saved yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {addresses.map(a => (
              <div key={a.id} style={{ padding: '0.95rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <strong>{a.recipientName}</strong>
                    {a.defaultAddress && <span className="badge badge-green">Default</span>}
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    {a.id && !a.defaultAddress && (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(a.id!)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.25rem 0.55rem', fontSize: '0.72rem' }}
                      >
                        <Check size={12} /> Set Default
                      </button>
                    )}
                    {a.id && (
                      confirmDeleteId === a.id ? (
                        <div style={{ display: 'inline-flex', gap: '0.3rem', alignItems: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(a.id!)}
                            className="btn btn-sm"
                            style={{ padding: '0.25rem 0.55rem', fontSize: '0.72rem', backgroundColor: '#b91c1c', color: '#fff' }}
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.25rem 0.55rem', fontSize: '0.72rem' }}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(a.id!)}
                          className="btn btn-secondary btn-sm"
                        style={{ padding: '0.25rem 0.55rem', fontSize: '0.72rem', color: '#b91c1c' }}
                        title="Delete Address"
                      >
                        <Trash2 size={12} />
                      </button>
                      )
                    )}
                  </div>
                </div>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  {a.streetAddress}, {a.locality ? `${a.locality}, ` : ''}{a.city}, {a.state} - {a.postalCode}
                </p>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  Phone: {a.phone}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
