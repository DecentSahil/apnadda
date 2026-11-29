import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Shop, FulfillmentGroup, CanonicalProduct } from '../types';
import {
  Store,
  Clock,
  ShieldCheck,
  AlertCircle,
  Plus,
  Package,
  ShoppingBag,
  CheckCircle,
  MapPin,
  Truck,
  X
} from 'lucide-react';

export const SellerDashboardPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'PROFILE' | 'LISTINGS' | 'ORDERS'>('PROFILE');
  const [shop, setShop] = useState<Shop | null>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [orders, setOrders] = useState<FulfillmentGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const [shopName, setShopName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Grocery & Kirana');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('New Delhi');
  const [postalCode, setPostalCode] = useState('110001');
  const [latitude, setLatitude] = useState<number>(28.6139);
  const [longitude, setLongitude] = useState<number>(77.2090);
  const [deliveryRadiusKm, setDeliveryRadiusKm] = useState<number>(5.0);
  const [minOrder, setMinOrder] = useState<number>(0);
  const [baseDeliveryFee, setBaseDeliveryFee] = useState<number>(25);
  const [freeThreshold, setFreeThreshold] = useState<number>(499);
  const [openTime, setOpenTime] = useState('08:00');
  const [closeTime, setCloseTime] = useState('21:30');

  const [showAddListing, setShowAddListing] = useState(false);
  const [canonicalProducts, setCanonicalProducts] = useState<CanonicalProduct[]>([]);
  const [selectedCanonicalId, setSelectedCanonicalId] = useState<number | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [newMrp, setNewMrp] = useState<number>(100);
  const [newSellingPrice, setNewSellingPrice] = useState<number>(90);
  const [newStock, setNewStock] = useState<number>(25);

  const loadSellerData = async () => {
    setLoading(true);
    try {
      const s = await api.seller.getMyShop().catch(() => null);
      if (s) {
        setShop(s);
        setShopName(s.shopName || '');
        setDescription(s.description || '');
        setCategory(s.shopCategory || 'Grocery & Kirana');
        setPhone(s.contactPhone || '');
        setAddressLine(s.addressLine || '');
        setLocality(s.locality || '');
        setCity(s.city || 'New Delhi');
        setPostalCode(s.postalCode || '110001');
        if (s.latitude) setLatitude(s.latitude);
        if (s.longitude) setLongitude(s.longitude);
        if (s.deliveryRadiusKm) setDeliveryRadiusKm(s.deliveryRadiusKm);
        if (s.minOrderAmount) setMinOrder(s.minOrderAmount);
        if (s.baseDeliveryFee) setBaseDeliveryFee(s.baseDeliveryFee);
        if (s.freeDeliveryThreshold) setFreeThreshold(s.freeDeliveryThreshold);
        if (s.openingTime) setOpenTime(s.openingTime);
        if (s.closingTime) setCloseTime(s.closingTime);

        const [l, o] = await Promise.all([
          api.seller.getListings(s.id).catch(() => []),
          api.seller.getIncomingOrders(s.id).catch(() => []),
        ]);
        setListings(l || []);
        setOrders(o || []);
      }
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
    loadSellerData();
  }, [user, authLoading, navigate]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const updated = await api.seller.saveMyShop({
        shopName,
        description,
        shopCategory: category,
        contactPhone: phone,
        addressLine,
        locality,
        city,
        state: 'Delhi',
        postalCode,
        latitude,
        longitude,
        deliveryRadiusKm,
        minOrderAmount: minOrder,
        baseDeliveryFee,
        freeDeliveryThreshold: freeThreshold,
        openingTime: openTime,
        closingTime: closeTime,
        deliveryAvailable: true,
        pickupAvailable: true,
        openToday: true,
      });
      setShop(updated);
      setMsg({ text: 'Shop profile saved successfully!', type: 'success' });
    } catch (err: any) {
      setMsg({ text: err.message || 'Failed to save shop profile', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitVerification = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const updated = await api.seller.submitVerification();
      setShop(updated);
      setMsg({ text: 'Shop submitted for Admin verification!', type: 'success' });
    } catch (err: any) {
      setMsg({ text: err.message || 'Submission failed', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleOpenAddListing = async () => {
    setShowAddListing(true);
    const prods = await api.catalog.getProducts({ size: 50 });
    if (prods && prods.content) {
      setCanonicalProducts(prods.content);
      if (prods.content.length > 0) {
        setSelectedCanonicalId(prods.content[0].id);
        setSelectedVariantId(prods.content[0].variants?.[0]?.id || null);
      }
    }
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shop || !selectedCanonicalId) return;
    try {
      await api.seller.createListing(shop.id, {
        shopId: shop.id,
        canonicalProductId: selectedCanonicalId,
        variantId: selectedVariantId || undefined,
        mrp: newMrp,
        sellingPrice: newSellingPrice,
        stockQuantity: newStock,
      });
      setShowAddListing(false);
      const l = await api.seller.getListings(shop.id);
      setListings(l || []);
      setMsg({ text: 'Product listing added to your shop inventory!', type: 'success' });
    } catch (err: any) {
      alert(err.message || 'Failed to create listing');
    }
  };

  const handleUpdateStock = async (listingId: number, currentStock: number) => {
    if (!shop) return;
    const qtyStr = prompt('Enter updated available inventory stock quantity:', String(currentStock));
    if (qtyStr !== null) {
      const qty = parseInt(qtyStr, 10);
      if (!isNaN(qty) && qty >= 0) {
        await api.seller.updateStock(listingId, qty, shop.id);
        const l = await api.seller.getListings(shop.id);
        setListings(l || []);
      }
    }
  };

  const handleOrderStatusUpdate = async (groupId: number, newStatus: string) => {
    if (!shop) return;
    try {
      await api.seller.updateFulfillmentStatus(groupId, newStatus, shop.id);
      const o = await api.seller.getIncomingOrders(shop.id);
      setOrders(o || []);
      setMsg({ text: `Package status updated to ${newStatus}`, type: 'success' });
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>Loading seller dashboard...</div>;
  }

  const isApproved = shop?.status === 'ACTIVE' || shop?.status === 'APPROVED';

  return (
    <div className="container fade-in" style={{ padding: '2rem 1rem' }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Local Seller Hub</h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Manage your physical store profile, product inventory, and customer deliveries.
          </p>
        </div>

        {shop && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Onboarding Status:</span>
            <span className={`badge ${isApproved ? 'badge-green' : shop.status === 'PENDING_VERIFICATION' ? 'badge-amber' : shop.status === 'REJECTED' ? 'badge-red' : 'badge-gray'}`}>
              {shop.status}
            </span>
          </div>
        )}
      </div>

      {msg && (
        <div style={{
          backgroundColor: msg.type === 'success' ? '#dcfce7' : '#fee2e2',
          color: msg.type === 'success' ? '#15803d' : '#991b1b',
          padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem',
          fontSize: '0.85rem', fontWeight: 600
        }}>
          {msg.text}
        </div>
      )}

      {(!shop || shop.status === 'PROFILE_INCOMPLETE' || shop.status === 'REGISTERED') && (
        <div className="card" style={{ padding: '1.25rem', backgroundColor: 'var(--accent-amber-light)', borderColor: '#fcd34d', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <AlertCircle size={22} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h3 style={{ fontSize: '1rem', color: '#92400e', fontWeight: 700, marginBottom: '0.25rem' }}>
                Complete Shop Onboarding to Start Selling
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#b45309', marginBottom: '0.75rem' }}>
                Fill out your shop's address, operating radius, and contact information below, then click "Submit for Verification".
              </p>
              {shop && shop.shopName && (
                <button onClick={handleSubmitVerification} disabled={saving} className="btn btn-primary btn-sm">
                  Submit Shop for Admin Verification
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {shop?.status === 'PENDING_VERIFICATION' && (
        <div className="card" style={{ padding: '1.25rem', backgroundColor: 'var(--accent-blue-light)', borderColor: '#93c5fd', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Clock size={22} color="#1d4ed8" />
            <div>
              <h4 style={{ fontSize: '0.95rem', color: '#1e40af', fontWeight: 700 }}>Verification Pending Admin Review</h4>
              <p style={{ fontSize: '0.8rem', color: '#1d4ed8' }}>
                Your shop documents and location have been submitted to marketplace administrators. Once verified, your listings will go live to local shoppers.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="scroll-x-touch" style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border)', marginBottom: '1.5rem', overflowX: 'auto', whiteSpace: 'nowrap', WebkitOverflowScrolling: 'touch' }}>
        <button
          onClick={() => setActiveTab('PROFILE')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0,
            borderBottom: activeTab === 'PROFILE' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'PROFILE' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700, fontSize: '0.9rem'
          }}
        >
          Shop Profile & Settings
        </button>
        <button
          onClick={() => setActiveTab('LISTINGS')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0,
            borderBottom: activeTab === 'LISTINGS' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'LISTINGS' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700, fontSize: '0.9rem'
          }}
        >
          Product Inventory ({listings.length})
        </button>
        <button
          onClick={() => setActiveTab('ORDERS')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0,
            borderBottom: activeTab === 'ORDERS' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'ORDERS' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700, fontSize: '0.9rem'
          }}
        >
          Incoming Orders ({orders.length})
        </button>
      </div>

      {/* TAB 1: Shop Profile */}
      {activeTab === 'PROFILE' && (
        <form onSubmit={handleSaveProfile} className="card" style={{ padding: 'clamp(1rem, 3vw, 1.75rem)', maxWidth: '800px' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>Store Details</h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Store / Shop Name *
              </label>
              <input
                type="text"
                value={shopName}
                onChange={e => setShopName(e.target.value)}
                placeholder="e.g. Gupta Daily Mart"
                required
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Shop Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
              >
                <option value="Grocery & Kirana">Grocery & Kirana</option>
                <option value="Dairy & Milk">Dairy & Milk</option>
                <option value="Fresh Fruits & Vegetables">Fresh Fruits & Vegetables</option>
                <option value="Bakery & Confectionery">Bakery & Confectionery</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Store Description
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              placeholder="Fresh whole flours, cooking oils, and daily groceries at honest local rates."
              style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Contact Phone *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="9876543210"
                required
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Store PIN Code *
              </label>
              <input
                type="text"
                value={postalCode}
                onChange={e => setPostalCode(e.target.value)}
                placeholder="110001"
                required
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Full Shop Address *
            </label>
            <input
              type="text"
              value={addressLine}
              onChange={e => setAddressLine(e.target.value)}
              placeholder="Shop No. 12, Main Market"
              required
              style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Locality / Colony
              </label>
              <input
                type="text"
                value={locality}
                onChange={e => setLocality(e.target.value)}
                placeholder="Connaught Place, Block B"
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                City
              </label>
              <input
                type="text"
                value={city}
                onChange={e => setCity(e.target.value)}
                required
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
              />
            </div>
          </div>

          <h3 style={{ fontSize: '1.1rem', margin: '1.5rem 0 1rem' }}>Delivery & Operating Parameters</h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Delivery Radius (km)
              </label>
              <input
                type="number"
                step="0.5"
                value={deliveryRadiusKm}
                onChange={e => setDeliveryRadiusKm(Number(e.target.value))}
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Base Delivery Fee (₹)
              </label>
              <input
                type="number"
                value={baseDeliveryFee}
                onChange={e => setBaseDeliveryFee(Number(e.target.value))}
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Min Order Amount (₹)
              </label>
              <input
                type="number"
                value={minOrder}
                onChange={e => setMinOrder(Number(e.target.value))}
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Free Delivery Above (₹)
              </label>
              <input
                type="number"
                value={freeThreshold}
                onChange={e => setFreeThreshold(Number(e.target.value))}
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '0.75rem 1.75rem' }}>
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      )}

      {/* TAB 2: Product Inventory */}
      {activeTab === 'LISTINGS' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem' }}>Store Product Inventory</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Set your shop's prices and stock for standardized marketplace products.
              </p>
            </div>
            {shop && (
              <button onClick={handleOpenAddListing} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Plus size={16} /> Add Product to Shop
              </button>
            )}
          </div>

          {showAddListing && createPortal(
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowAddListing(false);
              }}
              style={{
                position: 'fixed', inset: 0, zIndex: 2000,
                backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
              }}
            >
              <div className="card fade-in" style={{ width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', padding: 'clamp(1rem, 3vw, 1.75rem)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1.2rem', margin: 0 }}>List a Canonical Product</h3>
                  <button
                    type="button"
                    onClick={() => setShowAddListing(false)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                  >
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={handleCreateListing}>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                      Select Product from Standardized Catalog *
                    </label>
                    <select
                      value={selectedCanonicalId || ''}
                      onChange={e => {
                        const nextId = Number(e.target.value);
                        setSelectedCanonicalId(nextId);
                        const match = canonicalProducts.find(cp => cp.id === nextId);
                        setSelectedVariantId(match?.variants?.[0]?.id || null);
                      }}
                      required
                      style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
                    >
                      {canonicalProducts.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {p.brand}
                        </option>
                      ))}
                    </select>
                  </div>

                  {(() => {
                    const activeProd = canonicalProducts.find(cp => cp.id === selectedCanonicalId);
                    const variants = activeProd?.variants || [];
                    if (variants.length === 0) return null;
                    return (
                      <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                          Select Variant / Pack Size *
                        </label>
                        <select
                          value={selectedVariantId || ''}
                          onChange={e => setSelectedVariantId(Number(e.target.value))}
                          required
                          style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
                        >
                          {variants.map(v => (
                            <option key={v.id} value={v.id}>
                              {v.label} ({v.packageSize} {v.unit}){v.barcode ? ` — ${v.barcode}` : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })()}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                        MRP (₹)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={newMrp}
                        onChange={e => setNewMrp(Number(e.target.value))}
                        required
                        style={{ width: '100%', padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                        Selling Price (₹)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={newSellingPrice}
                        onChange={e => setNewSellingPrice(Number(e.target.value))}
                        required
                        style={{ width: '100%', padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                        Initial Stock Qty
                      </label>
                      <input
                        type="number"
                        value={newStock}
                        onChange={e => setNewStock(Number(e.target.value))}
                        required
                        style={{ width: '100%', padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => setShowAddListing(false)} className="btn btn-secondary btn-sm">
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Confirm & List Item
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body
          )}

          {listings.length === 0 ? (
            <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No products listed yet. Click "Add Product to Shop" to select items from the marketplace catalog.
            </div>
          ) : (
            <div className="card table-responsive" style={{ padding: 0 }}>
              <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
                    <th style={{ padding: '0.85rem 1rem' }}>Product Details</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Selling Price</th>
                    <th style={{ padding: '0.85rem 1rem' }}>MRP</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Stock Quantity</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                    <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map(l => {
                    const prod = canonicalProducts.find(p => p.id === l.canonicalProductId);
                    return (
                      <tr key={l.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '0.85rem 1rem' }}>
                          {prod ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <img
                                src={prod.imageUrl}
                                alt={prod.name}
                                style={{ width: '42px', height: '42px', objectFit: 'contain', borderRadius: 'var(--radius-sm)', backgroundColor: '#fff', border: '1px solid var(--border)' }}
                                onError={(e: any) => { e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100'; }}
                              />
                              <div>
                                <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.85rem' }}>{prod.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                  {prod.brand} • {prod.packageSize} {prod.unit} • #{l.canonicalProductId}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <span style={{ fontWeight: 700 }}>#{l.canonicalProductId}</span>
                          )}
                        </td>
                        <td style={{ padding: '0.85rem 1rem', fontWeight: 800, color: 'var(--primary)' }}>₹{l.sellingPrice}</td>
                        <td style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)' }}>₹{l.mrp}</td>
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <span style={{ fontWeight: 700, color: l.stockQuantity > 0 ? '#15803d' : '#b91c1c' }}>
                            {l.stockQuantity} units
                          </span>
                        </td>
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <span className={`badge ${l.status === 'ACTIVE' ? 'badge-green' : 'badge-gray'}`}>
                            {l.status}
                          </span>
                        </td>
                        <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                          <button
                            onClick={() => handleUpdateStock(l.id, l.stockQuantity)}
                            className="btn btn-secondary btn-sm"
                          >
                            Update Stock
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'ORDERS' && (
        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>Incoming Orders for Your Store</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Accept orders, pack items, and dispatch for customer delivery.
          </p>

          {orders.length === 0 ? (
            <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No incoming orders received yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {orders.map(group => (
                <div key={group.id} className="card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Order #{group.orderId} (Package #{group.id})</h3>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Placed: {new Date(group.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className={`badge ${group.status === 'DELIVERED' ? 'badge-green' : group.status === 'CANCELLED' ? 'badge-red' : 'badge-amber'}`}>
                        {group.status}
                      </span>
                      <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)' }}>
                        ₹{group.groupTotal}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', margin: '0.75rem 0', padding: '0.65rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
                    {group.items.map(it => (
                      <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                        <span>{it.productName} × {it.quantity}</span>
                        <strong>₹{it.itemSubtotal}</strong>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
                    {group.status === 'CONFIRMED' && (
                      <button onClick={() => handleOrderStatusUpdate(group.id, 'PROCESSING')} className="btn btn-secondary btn-sm">
                        Start Packing (Processing)
                      </button>
                    )}
                    {group.status === 'PROCESSING' && (
                      <button onClick={() => handleOrderStatusUpdate(group.id, 'SHIPPED')} className="btn btn-secondary btn-sm">
                        Dispatch for Delivery
                      </button>
                    )}
                    {group.status === 'SHIPPED' && (
                      <button onClick={() => handleOrderStatusUpdate(group.id, 'DELIVERED')} className="btn btn-primary btn-sm">
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
