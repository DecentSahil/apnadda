import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Shop, FulfillmentGroup, CanonicalProduct } from '../types';
import { lookupPincode } from '../utils/locationData';
import {
  Store,
  Clock,
  AlertCircle,
  Plus,
  Package,
  ShoppingBag,
  CheckCircle,
  MapPin,
  Truck,
  X,
  Search,
  IndianRupee,
  ExternalLink,
  Pencil,
  Check,
  XCircle,
  Sparkles
} from 'lucide-react';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=150';

const ORDER_STEPS = ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] as const;

export const SellerDashboardPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'PROFILE' | 'LISTINGS' | 'ORDERS'>('PROFILE');
  const [shop, setShop] = useState<Shop | null>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [orders, setOrders] = useState<FulfillmentGroup[]>([]);
  const [canonicalProducts, setCanonicalProducts] = useState<CanonicalProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Shop profile form state
  const [shopName, setShopName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Grocery & Kirana');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('New Delhi');
  const [stateName, setStateName] = useState('Delhi');
  const [postalCode, setPostalCode] = useState('110001');
  const [latitude, setLatitude] = useState<number>(28.6139);
  const [longitude, setLongitude] = useState<number>(77.2090);
  const [deliveryRadiusKm, setDeliveryRadiusKm] = useState<number>(5.0);
  const [minOrder, setMinOrder] = useState<number>(0);
  const [baseDeliveryFee, setBaseDeliveryFee] = useState<number>(25);
  const [freeThreshold, setFreeThreshold] = useState<number>(499);
  const [openTime, setOpenTime] = useState('08:00');
  const [closeTime, setCloseTime] = useState('21:30');
  const [deliveryAvailable, setDeliveryAvailable] = useState(true);
  const [pickupAvailable, setPickupAvailable] = useState(true);
  const [openToday, setOpenToday] = useState(true);

  // Inventory filters & inline stock editing
  const [listingQuery, setListingQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'>('ALL');
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [editingStockVal, setEditingStockVal] = useState<number>(0);
  const [updatingStockId, setUpdatingStockId] = useState<string | null>(null);

  // Orders filter
  const [orderFilter, setOrderFilter] = useState<'ALL' | 'NEEDS_ACTION' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'>('ALL');

  // Add listing modal state
  const [showAddListing, setShowAddListing] = useState(false);
  const [selectedCanonicalId, setSelectedCanonicalId] = useState<string | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [newMrp, setNewMrp] = useState<number>(100);
  const [newSellingPrice, setNewSellingPrice] = useState<number>(90);
  const [newStock, setNewStock] = useState<number>(25);
  const [creatingListing, setCreatingListing] = useState(false);

  const loadSellerData = async () => {
    setLoading(true);
    try {
      const [s, catalogPage] = await Promise.all([
        api.seller.getMyShop().catch(() => null),
        api.catalog.getProducts({ size: 100 }).catch(() => ({ content: [] })),
      ]);

      if (catalogPage?.content) {
        setCanonicalProducts(catalogPage.content);
      }

      if (s) {
        setShop(s);
        setShopName(s.shopName || '');
        setDescription(s.description || '');
        setCategory(s.shopCategory || 'Grocery & Kirana');
        setPhone(s.contactPhone || '');
        setAddressLine(s.addressLine || '');
        setLocality(s.locality || '');
        setCity(s.city || 'New Delhi');
        setStateName(s.state || 'Delhi');
        setPostalCode(s.postalCode || '110001');
        if (s.latitude) setLatitude(s.latitude);
        if (s.longitude) setLongitude(s.longitude);
        if (s.deliveryRadiusKm !== undefined) setDeliveryRadiusKm(s.deliveryRadiusKm);
        if (s.minOrderAmount !== undefined) setMinOrder(s.minOrderAmount);
        if (s.baseDeliveryFee !== undefined) setBaseDeliveryFee(s.baseDeliveryFee);
        if (s.freeDeliveryThreshold !== undefined) setFreeThreshold(s.freeDeliveryThreshold);
        if (s.openingTime) setOpenTime(s.openingTime);
        if (s.closingTime) setCloseTime(s.closingTime);
        setDeliveryAvailable(s.deliveryAvailable ?? true);
        setPickupAvailable(s.pickupAvailable ?? true);
        setOpenToday(s.openToday ?? true);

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
    if (user.role !== 'SELLER' && user.role !== 'ADMIN') {
      navigate('/');
      return;
    }
    loadSellerData();
  }, [user, authLoading, navigate]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const matchedHub = lookupPincode(postalCode);
      const effectiveLat = matchedHub ? matchedHub.latitude : latitude;
      const effectiveLng = matchedHub ? matchedHub.longitude : longitude;
      const updated = await api.seller.saveMyShop({
        shopName,
        description,
        shopCategory: category,
        contactPhone: phone,
        addressLine,
        locality,
        city,
        state: stateName || 'Delhi',
        postalCode,
        latitude: effectiveLat,
        longitude: effectiveLng,
        deliveryRadiusKm,
        minOrderAmount: minOrder,
        baseDeliveryFee,
        freeDeliveryThreshold: freeThreshold,
        openingTime: openTime,
        closingTime: closeTime,
        deliveryAvailable,
        pickupAvailable,
        openToday,
      });
      setShop(updated);
      setMsg({ text: 'Shop profile & delivery settings saved successfully!', type: 'success' });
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
    let prods = canonicalProducts;
    if (prods.length === 0) {
      const res = await api.catalog.getProducts({ size: 100 }).catch(() => ({ content: [] }));
      prods = res?.content || [];
      setCanonicalProducts(prods);
    }
    if (prods.length > 0 && !selectedCanonicalId) {
      setSelectedCanonicalId(prods[0].id);
      setSelectedVariantId(prods[0].variants?.[0]?.id || null);
    }
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shop || !selectedCanonicalId) return;
    if (newSellingPrice > newMrp) {
      setMsg({ text: 'Selling price cannot be greater than MRP.', type: 'error' });
      return;
    }
    setCreatingListing(true);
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
      setMsg({ text: err.message || 'Failed to create listing', type: 'error' });
    } finally {
      setCreatingListing(false);
    }
  };

  const handleStartStockEdit = (listingId: string, currentStock: number) => {
    setEditingStockId(listingId);
    setEditingStockVal(currentStock);
  };

  const handleSaveStock = async (listingId: string) => {
    if (!shop || editingStockVal < 0 || isNaN(editingStockVal)) return;
    setUpdatingStockId(listingId);
    try {
      await api.seller.updateStock(listingId, editingStockVal, shop.id);
      const l = await api.seller.getListings(shop.id);
      setListings(l || []);
      setEditingStockId(null);
      setMsg({ text: `Updated stock quantity to ${editingStockVal} units.`, type: 'success' });
    } catch (err: any) {
      setMsg({ text: err.message || 'Failed to update stock', type: 'error' });
    } finally {
      setUpdatingStockId(null);
    }
  };

  const handleOrderStatusUpdate = async (groupId: string, newStatus: string) => {
    if (!shop) return;
    try {
      await api.seller.updateFulfillmentStatus(groupId, newStatus, shop.id);
      const o = await api.seller.getIncomingOrders(shop.id);
      setOrders(o || []);
      setMsg({ text: `Package #${groupId} status updated to ${newStatus}.`, type: 'success' });
    } catch (err: any) {
      setMsg({ text: err.message || 'Failed to update order status', type: 'error' });
    }
  };

  const stats = useMemo(() => {
    const lowStockCount = listings.filter(l => l.stockQuantity > 0 && l.stockQuantity <= 5).length;
    const outOfStockCount = listings.filter(l => l.stockQuantity === 0).length;
    const activeOrdersCount = orders.filter(o => ['CONFIRMED', 'PROCESSING', 'SHIPPED'].includes(o.status)).length;
    const deliveredCount = orders.filter(o => o.status === 'DELIVERED').length;
    const totalRevenue = orders
      .filter(o => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + Number(o.groupTotal || 0), 0);

    return { lowStockCount, outOfStockCount, activeOrdersCount, deliveredCount, totalRevenue };
  }, [listings, orders]);

  const filteredListings = useMemo(() => {
    return listings.filter(l => {
      if (stockFilter === 'IN_STOCK' && l.stockQuantity <= 5) return false;
      if (stockFilter === 'LOW_STOCK' && (l.stockQuantity === 0 || l.stockQuantity > 5)) return false;
      if (stockFilter === 'OUT_OF_STOCK' && l.stockQuantity > 0) return false;

      if (!listingQuery.trim()) return true;
      const q = listingQuery.toLowerCase();
      const prod = canonicalProducts.find(p => p.id === l.canonicalProductId);
      return (
        String(l.canonicalProductId).includes(q) ||
        (prod?.name || '').toLowerCase().includes(q) ||
        (prod?.brand || '').toLowerCase().includes(q) ||
        (prod?.category || '').toLowerCase().includes(q)
      );
    });
  }, [listings, canonicalProducts, listingQuery, stockFilter]);

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (orderFilter === 'ALL') return true;
      if (orderFilter === 'NEEDS_ACTION') return o.status === 'CONFIRMED' || o.status === 'PROCESSING';
      return o.status === orderFilter;
    });
  }, [orders, orderFilter]);

  if (loading) {
    return (
      <div className="container dashboard-shell">
        <div className="skeleton" style={{ height: '92px', marginBottom: '1.5rem' }} />
        <div className="kpi-grid">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton" style={{ height: '104px' }} />
          ))}
        </div>
        <div className="skeleton" style={{ height: '320px' }} />
      </div>
    );
  }

  const isApproved = shop?.status === 'ACTIVE' || shop?.status === 'APPROVED';
  const selectedProduct = canonicalProducts.find(cp => cp.id === selectedCanonicalId);
  const modalDiscountPct = newMrp > 0 && newSellingPrice < newMrp
    ? Math.round(((newMrp - newSellingPrice) / newMrp) * 100)
    : 0;

  return (
    <div className="container dashboard-shell fade-in">
      {/* Hero Header */}
      <div className="dashboard-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          <div className="dashboard-hero-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <Store size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>
                {shop?.shopName || 'Local Seller Hub'}
              </h1>
              {shop && (
                <span className={`badge ${isApproved ? 'badge-green' : shop.status === 'PENDING_VERIFICATION' ? 'badge-amber' : shop.status === 'REJECTED' ? 'badge-red' : 'badge-gray'}`}>
                  {shop.status.replace(/_/g, ' ')}
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              {shop
                ? `${shop.shopCategory} • ${shop.locality ? `${shop.locality}, ` : ''}${shop.city} - ${shop.postalCode}`
                : 'Complete your store profile to start selling to nearby shoppers.'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          {shop && isApproved && (
            <Link to={`/shops/${shop.id}`} className="btn btn-secondary btn-sm">
              <ExternalLink size={14} /> View Public Storefront
            </Link>
          )}
          {shop && (
            <button onClick={() => { setActiveTab('LISTINGS'); handleOpenAddListing(); }} className="btn btn-primary btn-sm">
              <Plus size={15} /> Quick Add Product
            </button>
          )}
        </div>
      </div>

      {/* Dismissible Alert Banner */}
      {msg && (
        <div className={`alert-banner ${msg.type}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            {msg.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span>{msg.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setMsg(null)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: '0.15rem' }}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Onboarding & Status Banners */}
      {(!shop || shop.status === 'PROFILE_INCOMPLETE' || shop.status === 'REGISTERED') && (
        <div className="card" style={{ padding: '1.25rem', backgroundColor: 'var(--accent-amber-light)', borderColor: '#fcd34d', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', flex: 1, minWidth: '240px' }}>
              <AlertCircle size={22} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h3 style={{ fontSize: '1rem', color: '#92400e', fontWeight: 700, marginBottom: '0.2rem' }}>
                  Complete Shop Onboarding to Start Selling
                </h3>
                <p style={{ fontSize: '0.82rem', color: '#b45309' }}>
                  Fill out your store's address, delivery radius, and operating hours below, then submit your store for Admin verification.
                </p>
              </div>
            </div>
            {shop && shop.shopName && (
              <button onClick={handleSubmitVerification} disabled={saving} className="btn btn-primary btn-sm">
                Submit for Admin Verification
              </button>
            )}
          </div>
        </div>
      )}

      {shop?.status === 'PENDING_VERIFICATION' && (
        <div className="card" style={{ padding: '1.25rem', backgroundColor: 'var(--accent-blue-light)', borderColor: '#93c5fd', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Clock size={22} color="#1d4ed8" style={{ flexShrink: 0 }} />
            <div>
              <h4 style={{ fontSize: '0.95rem', color: '#1e40af', fontWeight: 700 }}>Verification Pending Admin Review</h4>
              <p style={{ fontSize: '0.82rem', color: '#1d4ed8' }}>
                Your shop profile and location have been submitted to marketplace administrators. You can prepare your inventory in the meantime.
              </p>
            </div>
          </div>
        </div>
      )}

      {shop?.status === 'REJECTED' && (
        <div className="card" style={{ padding: '1.25rem', backgroundColor: '#fef2f2', borderColor: '#fca5a5', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', flex: 1 }}>
              <XCircle size={22} color="#b91c1c" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ fontSize: '0.95rem', color: '#991b1b', fontWeight: 700 }}>Verification Rejected</h4>
                <p style={{ fontSize: '0.82rem', color: '#b91c1c', marginTop: '0.2rem' }}>
                  Reason: {shop.rejectionReason || 'Documentation or address details could not be validated.'}
                </p>
              </div>
            </div>
            <button onClick={handleSubmitVerification} disabled={saving} className="btn btn-primary btn-sm">
              Resubmit for Verification
            </button>
          </div>
        </div>
      )}

      {/* KPI Summary Cards */}
      {shop && (
        <div className="kpi-grid">
          <div className="kpi-card">
            <div>
              <div className="kpi-label">Listed Products</div>
              <div className="kpi-value" style={{ color: 'var(--text-main)' }}>{listings.length}</div>
              <div className="kpi-sub">
                {stats.outOfStockCount > 0
                  ? `${stats.outOfStockCount} out of stock`
                  : stats.lowStockCount > 0
                    ? `${stats.lowStockCount} low stock`
                    : 'All items well stocked'}
              </div>
            </div>
            <div className="kpi-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
              <Package size={20} />
            </div>
          </div>

          <div className="kpi-card">
            <div>
              <div className="kpi-label">Active Orders</div>
              <div className="kpi-value" style={{ color: stats.activeOrdersCount > 0 ? '#b45309' : 'var(--text-main)' }}>
                {stats.activeOrdersCount}
              </div>
              <div className="kpi-sub">Awaiting packing or delivery</div>
            </div>
            <div className="kpi-icon" style={{ backgroundColor: 'var(--accent-amber-light)', color: '#d97706' }}>
              <ShoppingBag size={20} />
            </div>
          </div>

          <div className="kpi-card">
            <div>
              <div className="kpi-label">Completed Deliveries</div>
              <div className="kpi-value" style={{ color: 'var(--primary)' }}>{stats.deliveredCount}</div>
              <div className="kpi-sub">Out of {orders.length} total packages</div>
            </div>
            <div className="kpi-icon" style={{ backgroundColor: '#dcfce7', color: '#15803d' }}>
              <CheckCircle size={20} />
            </div>
          </div>

          <div className="kpi-card">
            <div>
              <div className="kpi-label">Store Revenue</div>
              <div className="kpi-value" style={{ color: 'var(--accent-blue)' }}>
                ₹{stats.totalRevenue.toLocaleString('en-IN')}
              </div>
              <div className="kpi-sub">Gross non-cancelled total</div>
            </div>
            <div className="kpi-icon" style={{ backgroundColor: 'var(--accent-blue-light)', color: 'var(--accent-blue)' }}>
              <IndianRupee size={20} />
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="tab-bar">
        <button
          onClick={() => setActiveTab('PROFILE')}
          className={`tab-btn ${activeTab === 'PROFILE' ? 'active' : ''}`}
        >
          <Store size={16} />
          Shop Profile & Settings
        </button>
        <button
          onClick={() => setActiveTab('LISTINGS')}
          className={`tab-btn ${activeTab === 'LISTINGS' ? 'active' : ''}`}
        >
          <Package size={16} />
          Product Inventory
          <span className="tab-count">{listings.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('ORDERS')}
          className={`tab-btn ${activeTab === 'ORDERS' ? 'active' : ''}`}
        >
          <ShoppingBag size={16} />
          Incoming Orders
          <span className="tab-count">{orders.length}</span>
        </button>
      </div>

      {/* TAB 1: Shop Profile */}
      {activeTab === 'PROFILE' && (
        <form onSubmit={handleSaveProfile} className="card" style={{ padding: 'clamp(1.1rem, 3vw, 1.75rem)', maxWidth: '880px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '1.15rem' }}>
            <Store size={19} color="var(--primary)" />
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Store Identity</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label className="form-label">Store / Shop Name *</label>
              <input
                type="text"
                className="form-control"
                value={shopName}
                onChange={e => setShopName(e.target.value)}
                placeholder="e.g. Gupta Daily Mart"
                required
              />
            </div>
            <div>
              <label className="form-label">Shop Category</label>
              <select
                className="form-control"
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                <option value="Grocery & Kirana">Grocery & Kirana</option>
                <option value="Dairy & Milk">Dairy & Milk</option>
                <option value="Fresh Fruits & Vegetables">Fresh Fruits & Vegetables</option>
                <option value="Bakery & Confectionery">Bakery & Confectionery</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Store Description</label>
            <textarea
              className="form-control"
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              placeholder="Fresh whole flours, cooking oils, and daily groceries at honest local rates."
            />
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.35rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '1rem' }}>
              <MapPin size={19} color="var(--primary)" />
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Address & Contact</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label className="form-label">Contact Phone *</label>
                <input
                  type="tel"
                  className="form-control"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="9876543210"
                  required
                />
              </div>
              <div>
                <label className="form-label">Store PIN Code *</label>
                <input
                  type="text"
                  className="form-control"
                  value={postalCode}
                  onChange={e => setPostalCode(e.target.value)}
                  placeholder="110001"
                  required
                />
              </div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Full Shop Address *</label>
              <input
                type="text"
                className="form-control"
                value={addressLine}
                onChange={e => setAddressLine(e.target.value)}
                placeholder="Shop No. 12, Main Market"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem' }}>
              <div>
                <label className="form-label">Locality / Colony</label>
                <input
                  type="text"
                  className="form-control"
                  value={locality}
                  onChange={e => setLocality(e.target.value)}
                  placeholder="Connaught Place, Block B"
                />
              </div>
              <div>
                <label className="form-label">City *</label>
                <input
                  type="text"
                  className="form-control"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="form-label">State</label>
                <input
                  type="text"
                  className="form-control"
                  value={stateName}
                  onChange={e => setStateName(e.target.value)}
                  placeholder="Delhi"
                />
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.35rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '1rem' }}>
              <Truck size={19} color="var(--primary)" />
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Delivery, Pricing & Hours</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '1rem', marginBottom: '1.15rem' }}>
              <div>
                <label className="form-label">Delivery Radius (km)</label>
                <input
                  type="number"
                  step="0.5"
                  className="form-control"
                  value={deliveryRadiusKm}
                  onChange={e => setDeliveryRadiusKm(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="form-label">Base Delivery Fee (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  value={baseDeliveryFee}
                  onChange={e => setBaseDeliveryFee(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="form-label">Min Order Amount (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  value={minOrder}
                  onChange={e => setMinOrder(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="form-label">Free Delivery Above (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  value={freeThreshold}
                  onChange={e => setFreeThreshold(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="form-label">Opening Time</label>
                <input
                  type="time"
                  className="form-control"
                  value={openTime}
                  onChange={e => setOpenTime(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label">Closing Time</label>
                <input
                  type="time"
                  className="form-control"
                  value={closeTime}
                  onChange={e => setCloseTime(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', padding: '0.85rem 1rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
                <input type="checkbox" checked={openToday} onChange={e => setOpenToday(e.target.checked)} />
                Store Open Today
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
                <input type="checkbox" checked={deliveryAvailable} onChange={e => setDeliveryAvailable(e.target.checked)} />
                Home Delivery Available
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
                <input type="checkbox" checked={pickupAvailable} onChange={e => setPickupAvailable(e.target.checked)} />
                Store Pickup Available
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '0.75rem 1.75rem' }}>
              {saving ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: Product Inventory */}
      {activeTab === 'LISTINGS' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Store Product Inventory</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                Manage pricing and live stock quantities for your catalog listings.
              </p>
            </div>
            {shop && (
              <button onClick={handleOpenAddListing} className="btn btn-primary btn-sm">
                <Plus size={16} /> Add Product to Shop
              </button>
            )}
          </div>

          {/* Search & Stock Filter Bar */}
          {listings.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                {([
                  { key: 'ALL', label: `All (${listings.length})` },
                  { key: 'IN_STOCK', label: 'Healthy Stock' },
                  { key: 'LOW_STOCK', label: `Low Stock (${stats.lowStockCount})` },
                  { key: 'OUT_OF_STOCK', label: `Out of Stock (${stats.outOfStockCount})` },
                ] as const).map(f => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setStockFilter(f.key)}
                    className={`filter-pill ${stockFilter === f.key ? 'active' : ''}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div style={{ position: 'relative', minWidth: '220px', flex: '0 1 280px' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by product, brand, or ID..."
                  value={listingQuery}
                  onChange={e => setListingQuery(e.target.value)}
                  style={{ paddingLeft: '2.2rem', borderRadius: 'var(--radius-full)', fontSize: '0.83rem' }}
                />
                <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>
          )}

          {showAddListing && createPortal(
            <div
              className="modal-backdrop"
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowAddListing(false);
              }}
            >
              <div className="card fade-in modal-panel">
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
                    <label className="form-label">Select Product from Standardized Catalog *</label>
                    <select
                      className="form-control"
                      value={selectedCanonicalId || ''}
                      onChange={e => {
                        const nextId = e.target.value;
                        setSelectedCanonicalId(nextId);
                        const match = canonicalProducts.find(cp => cp.id === nextId);
                        setSelectedVariantId(match?.variants?.[0]?.id || null);
                      }}
                      required
                    >
                      {canonicalProducts.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {p.brand}
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedProduct && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '0.75rem',
                      padding: '0.75rem', borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)',
                      marginBottom: '1rem'
                    }}>
                      <img
                        src={selectedProduct.imageUrl || FALLBACK_IMG}
                        alt={selectedProduct.name}
                        style={{ width: '46px', height: '46px', objectFit: 'contain', borderRadius: 'var(--radius-sm)', backgroundColor: '#fff', border: '1px solid var(--border)' }}
                        onError={(e: any) => { e.target.src = FALLBACK_IMG; }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{selectedProduct.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {selectedProduct.brand} • {selectedProduct.category} • {selectedProduct.packageSize} {selectedProduct.unit}
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedProduct && selectedProduct.variants && selectedProduct.variants.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <label className="form-label">Select Variant / Pack Size *</label>
                      <select
                        className="form-control"
                        value={selectedVariantId || ''}
                        onChange={e => setSelectedVariantId(e.target.value)}
                        required
                      >
                        {selectedProduct.variants.map(v => (
                          <option key={v.id} value={v.id}>
                            {v.label} ({v.packageSize} {v.unit}){v.barcode ? ` — ${v.barcode}` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div>
                      <label className="form-label">MRP (₹)</label>
                      <input
                        type="number"
                        step="0.5"
                        min="1"
                        className="form-control"
                        value={newMrp}
                        onChange={e => setNewMrp(Number(e.target.value))}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">Selling Price (₹)</label>
                      <input
                        type="number"
                        step="0.5"
                        min="1"
                        className="form-control"
                        value={newSellingPrice}
                        onChange={e => setNewSellingPrice(Number(e.target.value))}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">Initial Stock</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={newStock}
                        onChange={e => setNewStock(Number(e.target.value))}
                        required
                      />
                    </div>
                  </div>

                  {modalDiscountPct > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 600, color: '#15803d', marginBottom: '1.25rem' }}>
                      <Sparkles size={14} />
                      Shoppers will see a {modalDiscountPct}% discount badge (save ₹{(newMrp - newSellingPrice).toFixed(0)}).
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => setShowAddListing(false)} className="btn btn-secondary btn-sm">
                      Cancel
                    </button>
                    <button type="submit" disabled={creatingListing} className="btn btn-primary btn-sm">
                      {creatingListing ? 'Listing...' : 'Confirm & List Item'}
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body
          )}

          {listings.length === 0 ? (
            <div className="card empty-state">
              <div className="empty-state-icon"><Package size={24} /></div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>No products listed yet</h3>
              <p style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>
                Select standardized products from the marketplace catalog and set your local prices.
              </p>
              {shop && (
                <button onClick={handleOpenAddListing} className="btn btn-primary btn-sm">
                  <Plus size={15} /> Add Your First Product
                </button>
              )}
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="card empty-state">
              <p style={{ fontSize: '0.9rem' }}>No inventory items match your current search or stock filter.</p>
            </div>
          ) : (
            <div className="card table-responsive" style={{ padding: 0 }}>
              <table className="data-table" style={{ minWidth: '660px' }}>
                <thead>
                  <tr>
                    <th>Product Details</th>
                    <th>Selling Price</th>
                    <th>MRP</th>
                    <th>Stock Quantity</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredListings.map(l => {
                    const prod = canonicalProducts.find(p => p.id === l.canonicalProductId);
                    const variant = prod?.variants?.find(v => v.id === l.variantId);
                    const discountPct = l.mrp > l.sellingPrice
                      ? Math.round(((l.mrp - l.sellingPrice) / l.mrp) * 100)
                      : 0;
                    const isEditing = editingStockId === l.id;

                    return (
                      <tr key={l.id}>
                        <td>
                          {prod ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <img
                                src={prod.imageUrl || FALLBACK_IMG}
                                alt={prod.name}
                                style={{ width: '44px', height: '44px', objectFit: 'contain', borderRadius: 'var(--radius-sm)', backgroundColor: '#fff', border: '1px solid var(--border)', flexShrink: 0 }}
                                onError={(e: any) => { e.target.src = FALLBACK_IMG; }}
                              />
                              <div>
                                <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.86rem' }}>{prod.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                  {prod.brand} • {variant ? variant.label : `${prod.packageSize} ${prod.unit}`} • #{l.canonicalProductId}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <span style={{ fontWeight: 700 }}>Canonical Product #{l.canonicalProductId}</span>
                          )}
                        </td>
                        <td>
                          <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.95rem' }}>₹{l.sellingPrice}</span>
                          {discountPct > 0 && (
                            <span className="badge badge-green" style={{ marginLeft: '0.45rem', fontSize: '0.65rem', padding: '0.12rem 0.4rem' }}>
                              {discountPct}% OFF
                            </span>
                          )}
                        </td>
                        <td style={{ color: 'var(--text-muted)', textDecoration: l.mrp > l.sellingPrice ? 'line-through' : 'none' }}>
                          ₹{l.mrp}
                        </td>
                        <td>
                          {isEditing ? (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                              <input
                                type="number"
                                min="0"
                                className="form-control"
                                value={editingStockVal}
                                onChange={e => setEditingStockVal(Math.max(0, Number(e.target.value)))}
                                style={{ width: '82px', padding: '0.35rem 0.5rem', fontSize: '0.82rem' }}
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveStock(l.id)}
                                disabled={updatingStockId === l.id}
                                className="btn btn-primary btn-sm"
                                style={{ padding: '0.35rem 0.55rem' }}
                                title="Save stock"
                              >
                                <Check size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingStockId(null)}
                                className="btn btn-secondary btn-sm"
                                style={{ padding: '0.35rem 0.55rem' }}
                                title="Cancel"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ) : (
                            <span style={{
                              fontWeight: 700,
                              color: l.stockQuantity === 0 ? '#b91c1c' : l.stockQuantity <= 5 ? '#b45309' : '#15803d'
                            }}>
                              {l.stockQuantity} units
                              {l.stockQuantity === 0 && ' (Out)'}
                              {l.stockQuantity > 0 && l.stockQuantity <= 5 && ' (Low)'}
                            </span>
                          )}
                        </td>
                        <td>
                          <span className={`badge ${l.status === 'ACTIVE' ? 'badge-green' : 'badge-gray'}`}>
                            {l.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {!isEditing && (
                            <button
                              type="button"
                              onClick={() => handleStartStockEdit(l.id, l.stockQuantity)}
                              className="btn btn-secondary btn-sm"
                            >
                              <Pencil size={13} /> Edit Stock
                            </button>
                          )}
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

      {/* TAB 3: Incoming Orders */}
      {activeTab === 'ORDERS' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Incoming Orders for Your Store</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                Pack items, dispatch for delivery, and mark completed orders.
              </p>
            </div>

            {orders.length > 0 && (
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                {([
                  { key: 'ALL', label: `All (${orders.length})` },
                  { key: 'NEEDS_ACTION', label: 'Needs Action' },
                  { key: 'SHIPPED', label: 'In Transit' },
                  { key: 'DELIVERED', label: 'Delivered' },
                  { key: 'CANCELLED', label: 'Cancelled' },
                ] as const).map(f => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setOrderFilter(f.key)}
                    className={`filter-pill ${orderFilter === f.key ? 'active' : ''}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {orders.length === 0 ? (
            <div className="card empty-state">
              <div className="empty-state-icon"><ShoppingBag size={24} /></div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>No incoming orders yet</h3>
              <p style={{ fontSize: '0.85rem' }}>
                Once local customers place orders from your shop, they will appear here for fulfillment.
              </p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="card empty-state">
              <p style={{ fontSize: '0.9rem' }}>No orders match the selected status filter.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {filteredOrders.map(group => {
                const currentStepIdx = ORDER_STEPS.indexOf(group.status as any);
                return (
                  <div key={group.id} className="card" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <h3 style={{ fontSize: '1.02rem', fontWeight: 700, margin: 0 }}>
                            Order #{group.orderId} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(Pkg #{group.id})</span>
                          </h3>
                          <span className="badge badge-blue" style={{ fontSize: '0.68rem' }}>
                            {group.fulfillmentType || 'DELIVERY'}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          Placed: {new Date(group.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <span className={`badge ${group.status === 'DELIVERED' ? 'badge-green' : group.status === 'CANCELLED' ? 'badge-red' : group.status === 'SHIPPED' ? 'badge-blue' : 'badge-amber'}`}>
                          {group.status}
                        </span>
                        <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)' }}>
                          ₹{group.groupTotal}
                        </span>
                      </div>
                    </div>

                    {group.status !== 'CANCELLED' && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.35rem', marginBottom: '0.85rem' }}>
                        {ORDER_STEPS.map((step, idx) => {
                          const reached = currentStepIdx >= idx;
                          return (
                            <div key={step} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                              <div style={{
                                height: '4px',
                                borderRadius: '99px',
                                backgroundColor: reached ? 'var(--primary)' : 'var(--border)'
                              }} />
                              <span style={{
                                fontSize: '0.68rem',
                                fontWeight: reached ? 700 : 500,
                                color: reached ? 'var(--primary)' : 'var(--text-light)'
                              }}>
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', margin: '0.75rem 0', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
                      {group.items.map(it => (
                        <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                          <span>
                            <strong>{it.productName}</strong>
                            {it.variantLabel ? ` (${it.variantLabel})` : ''} × {it.quantity}
                          </span>
                          <strong>₹{it.itemSubtotal}</strong>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                      {group.status === 'CONFIRMED' && (
                        <button onClick={() => handleOrderStatusUpdate(group.id, 'PROCESSING')} className="btn btn-primary btn-sm">
                          Start Packing (Processing)
                        </button>
                      )}
                      {group.status === 'PROCESSING' && (
                        <button onClick={() => handleOrderStatusUpdate(group.id, 'SHIPPED')} className="btn btn-primary btn-sm">
                          <Truck size={14} /> {group.fulfillmentType === 'PICKUP' ? 'Ready for Pickup' : 'Dispatch for Delivery'}
                        </button>
                      )}
                      {group.status === 'SHIPPED' && (
                        <button onClick={() => handleOrderStatusUpdate(group.id, 'DELIVERED')} className="btn btn-primary btn-sm">
                          <CheckCircle size={14} /> Mark Delivered
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
