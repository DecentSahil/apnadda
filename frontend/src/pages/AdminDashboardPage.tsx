import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Shop, CanonicalProduct, Category, ProductVariant } from '../types';
import {
  ShieldCheck,
  Store,
  Check,
  X,
  Plus,
  History,
  Upload,
  Pencil,
  Search,
  Trash2,
  Package,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  MapPin,
  Phone
} from 'lucide-react';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=150';

const REJECTION_PRESETS = [
  'Store address or PIN code could not be verified.',
  'Invalid or unreachable contact phone number.',
  'Incomplete store description or category mismatch.',
  'Duplicate shop registration detected.',
];

export const AdminDashboardPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'PENDING_SELLERS' | 'ALL_SELLERS' | 'CATALOG' | 'AUDIT'>('PENDING_SELLERS');
  const [metrics, setMetrics] = useState<any>(null);
  const [pendingShops, setPendingShops] = useState<Shop[]>([]);
  const [allShops, setAllShops] = useState<Shop[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<CanonicalProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionMsg, setActionMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Sellers filters
  const [sellerQuery, setSellerQuery] = useState('');
  const [sellerStatusFilter, setSellerStatusFilter] = useState<string>('ALL');

  // Rejection modal state
  const [rejectingShop, setRejectingShop] = useState<Shop | null>(null);
  const [rejectionReason, setRejectionReason] = useState(REJECTION_PRESETS[0]);
  const [submittingReject, setSubmittingReject] = useState(false);

  // Catalog filters & form toggle
  const [catalogQuery, setCatalogQuery] = useState('');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState('ALL');
  const [catalogStatusFilter, setCatalogStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [showProductForm, setShowProductForm] = useState(false);

  // Catalog form state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodCategory, setProdCategory] = useState('Atta, Flours & Sooji');
  const [prodSubcategory, setProdSubcategory] = useState('');
  const [prodDescription, setProdDescription] = useState('');
  const [prodUnit, setProdUnit] = useState('kg');
  const [prodPackageSize, setProdPackageSize] = useState<number>(1.0);
  const [prodBarcode, setProdBarcode] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodActive, setProdActive] = useState(true);
  const [editingVariants, setEditingVariants] = useState<ProductVariant[]>([]);
  const [varLabel, setVarLabel] = useState('');
  const [varPackageSize, setVarPackageSize] = useState<number>(500);
  const [varUnit, setVarUnit] = useState('gm');
  const [varBarcode, setVarBarcode] = useState('');
  const [savingVariant, setSavingVariant] = useState(false);
  const [confirmDeleteVariantId, setConfirmDeleteVariantId] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Audit filter
  const [auditQuery, setAuditQuery] = useState('');

  const loadAdminData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [overview, pending, all, logs, catalogPage, cats] = await Promise.all([
        api.admin.getOverview().catch(() => null),
        api.admin.getPendingSellers().catch(() => []),
        api.admin.getAllSellers().catch(() => []),
        api.admin.getAuditLogs().catch(() => []),
        api.catalog.getProducts({ page: 0, size: 100 }).catch(() => ({ content: [] })),
        api.catalog.getCategories().catch(() => []),
      ]);
      setMetrics(overview);
      setPendingShops(pending || []);
      setAllShops(all || []);
      setAuditLogs(logs || []);
      setCatalogProducts(catalogPage?.content || []);
      setCategories(cats || []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'ADMIN') {
      navigate('/');
      return;
    }
    loadAdminData();
  }, [user, authLoading, navigate]);

  const handleApprove = async (shop: Shop) => {
    try {
      await api.admin.approveSeller(shop.id);
      setActionMsg({ text: `"${shop.shopName}" (#${shop.id}) approved and activated successfully.`, type: 'success' });
      loadAdminData(true);
    } catch (err: any) {
      setActionMsg({ text: err.message || 'Approval failed', type: 'error' });
    }
  };

  const handleOpenRejectModal = (shop: Shop) => {
    setRejectingShop(shop);
    setRejectionReason(REJECTION_PRESETS[0]);
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingShop || !rejectionReason.trim()) return;
    setSubmittingReject(true);
    try {
      await api.admin.rejectSeller(rejectingShop.id, rejectionReason.trim());
      setActionMsg({ text: `"${rejectingShop.shopName}" (#${rejectingShop.id}) was rejected.`, type: 'success' });
      setRejectingShop(null);
      loadAdminData(true);
    } catch (err: any) {
      setActionMsg({ text: err.message || 'Rejection failed', type: 'error' });
    } finally {
      setSubmittingReject(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const res = await api.catalog.uploadImage(file);
      setProdImage(res.imageUrl);
    } catch (err: any) {
      setActionMsg({ text: err.message || 'Image upload failed', type: 'error' });
    } finally {
      setUploadingImage(false);
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdBrand('');
    setProdCategory(categories[0]?.name || 'Atta, Flours & Sooji');
    setProdSubcategory('');
    setProdDescription('');
    setProdUnit('kg');
    setProdPackageSize(1.0);
    setProdBarcode('');
    setProdImage('');
    setProdActive(true);
    setEditingVariants([]);
    setVarLabel('');
    setVarBarcode('');
    setConfirmDeleteVariantId(null);
  };

  const handleStartNewProduct = () => {
    resetProductForm();
    setShowProductForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartEditProduct = (p: CanonicalProduct) => {
    setEditingProductId(p.id);
    setProdName(p.name || '');
    setProdBrand(p.brand || '');
    setProdCategory(p.category || 'Atta, Flours & Sooji');
    setProdSubcategory(p.subcategory || '');
    setProdDescription(p.description || '');
    setProdUnit(p.unit || 'kg');
    setProdPackageSize(p.packageSize || 1.0);
    setProdBarcode(p.barcode || '');
    setProdImage(p.imageUrl || '');
    setProdActive(p.active);
    setEditingVariants(p.variants || []);
    setConfirmDeleteVariantId(null);
    setShowProductForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddVariant = async () => {
    if (editingProductId === null) return;
    setSavingVariant(true);
    try {
      const created = await api.catalog.addVariant(editingProductId, {
        label: varLabel.trim() || `${varPackageSize} ${varUnit}`,
        packageSize: varPackageSize,
        unit: varUnit,
        barcode: varBarcode.trim() || undefined,
      });
      setEditingVariants(prev => [...prev, created]);
      setVarLabel('');
      setVarBarcode('');
      const catalogPage = await api.catalog.getProducts({ page: 0, size: 100 }).catch(() => ({ content: [] }));
      setCatalogProducts(catalogPage?.content || []);
      setActionMsg({ text: `Added variant "${created.label}" to product #${editingProductId}.`, type: 'success' });
    } catch (err: any) {
      setActionMsg({ text: err.message || 'Failed to add variant', type: 'error' });
    } finally {
      setSavingVariant(false);
    }
  };

  const handleDeleteVariant = async (variantId: string) => {
    try {
      await api.catalog.deleteVariant(variantId);
      setEditingVariants(prev => prev.filter(v => v.id !== variantId));
      setConfirmDeleteVariantId(null);
      const catalogPage = await api.catalog.getProducts({ page: 0, size: 100 }).catch(() => ({ content: [] }));
      setCatalogProducts(catalogPage?.content || []);
      setActionMsg({ text: 'Variant removed from product.', type: 'success' });
    } catch (err: any) {
      setActionMsg({ text: err.message || 'Failed to delete variant', type: 'error' });
    }
  };

  const handleSaveCanonicalProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    const payload: Partial<CanonicalProduct> = {
      name: prodName.trim(),
      brand: prodBrand.trim(),
      category: prodCategory,
      subcategory: prodSubcategory.trim() || undefined,
      description: prodDescription.trim() || undefined,
      unit: prodUnit,
      packageSize: prodPackageSize,
      barcode: prodBarcode.trim() || undefined,
      imageUrl: prodImage.trim() || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300',
      active: prodActive,
    };
    try {
      if (editingProductId !== null) {
        await api.catalog.updateProduct(editingProductId, payload);
        setActionMsg({ text: `Updated canonical product "${payload.name}" successfully.`, type: 'success' });
      } else {
        await api.catalog.createProduct(payload);
        setActionMsg({ text: `Created canonical product "${payload.name}" successfully.`, type: 'success' });
      }
      resetProductForm();
      setShowProductForm(false);
      const catalogPage = await api.catalog.getProducts({ page: 0, size: 100 }).catch(() => ({ content: [] }));
      setCatalogProducts(catalogPage?.content || []);
    } catch (err: any) {
      setActionMsg({ text: err.message || 'Failed to save product', type: 'error' });
    } finally {
      setSavingProduct(false);
    }
  };

  const filteredSellers = useMemo(() => {
    return allShops.filter(s => {
      if (sellerStatusFilter !== 'ALL' && s.status !== sellerStatusFilter) return false;
      if (!sellerQuery.trim()) return true;
      const q = sellerQuery.toLowerCase();
      return (
        (s.shopName || '').toLowerCase().includes(q) ||
        (s.shopCategory || '').toLowerCase().includes(q) ||
        (s.contactPhone || '').toLowerCase().includes(q) ||
        (s.city || '').toLowerCase().includes(q) ||
        (s.postalCode || '').toLowerCase().includes(q)
      );
    });
  }, [allShops, sellerQuery, sellerStatusFilter]);

  const filteredCatalog = useMemo(() => {
    return catalogProducts.filter(p => {
      if (catalogCategoryFilter !== 'ALL' && p.category !== catalogCategoryFilter) return false;
      if (catalogStatusFilter === 'ACTIVE' && !p.active) return false;
      if (catalogStatusFilter === 'INACTIVE' && p.active) return false;
      if (!catalogQuery.trim()) return true;
      const q = catalogQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.barcode || '').toLowerCase().includes(q) ||
        String(p.id).includes(q)
      );
    });
  }, [catalogProducts, catalogQuery, catalogCategoryFilter, catalogStatusFilter]);

  const filteredAuditLogs = useMemo(() => {
    if (!auditQuery.trim()) return auditLogs;
    const q = auditQuery.toLowerCase();
    return auditLogs.filter(log =>
      (log.action || '').toLowerCase().includes(q) ||
      (log.details || '').toLowerCase().includes(q) ||
      (log.adminEmail || '').toLowerCase().includes(q)
    );
  }, [auditLogs, auditQuery]);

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

  const activeShopsCount = metrics?.activeShopsCount ?? allShops.filter(s => s.status === 'ACTIVE' || s.status === 'APPROVED').length;
  const activeCatalogCount = catalogProducts.filter(p => p.active).length;

  const categoryOptions = categories.length > 0
    ? categories.map(c => c.name)
    : [
        'Atta, Flours & Sooji',
        'Edible Oils & Ghee',
        'Dairy & Eggs',
        'Rice, Dals & Pulses',
        'Snacks & Beverages',
        'Cleaning & Household',
        'Spices, Salt & Sugar',
        'Personal Care & Hygiene',
      ];

  return (
    <div className="container dashboard-shell fade-in">
      {/* Hero Header */}
      <div className="dashboard-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          <div className="dashboard-hero-icon" style={{ backgroundColor: '#f3e8ff', color: 'var(--accent-purple)' }}>
            <ShieldCheck size={26} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0 }}>Admin Marketplace Portal</h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Verify local sellers, curate the canonical product catalog, and review platform audit logs.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadAdminData(true)}
          disabled={refreshing}
          className="btn btn-secondary btn-sm"
        >
          <RefreshCw size={14} className={refreshing ? 'spin' : undefined} />
          {refreshing ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {/* Dismissible Alert Banner */}
      {actionMsg && (
        <div className={`alert-banner ${actionMsg.type}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            {actionMsg.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span>{actionMsg.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionMsg(null)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: '0.15rem' }}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Pending Verifications</div>
            <div className="kpi-value" style={{ color: pendingShops.length > 0 ? '#b45309' : '#15803d' }}>
              {pendingShops.length}
            </div>
            <div className="kpi-sub">
              {pendingShops.length > 0 ? 'Requires admin review' : 'Queue is all clear'}
            </div>
          </div>
          <div className="kpi-icon" style={{ backgroundColor: 'var(--accent-amber-light)', color: '#d97706' }}>
            <Clock size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Active Shops</div>
            <div className="kpi-value" style={{ color: 'var(--primary)' }}>{activeShopsCount}</div>
            <div className="kpi-sub">Out of {allShops.length} registered sellers</div>
          </div>
          <div className="kpi-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <Store size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Canonical Catalog</div>
            <div className="kpi-value" style={{ color: 'var(--accent-blue)' }}>{catalogProducts.length}</div>
            <div className="kpi-sub">{activeCatalogCount} active products</div>
          </div>
          <div className="kpi-icon" style={{ backgroundColor: 'var(--accent-blue-light)', color: 'var(--accent-blue)' }}>
            <Package size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Audit Logged Events</div>
            <div className="kpi-value" style={{ color: 'var(--accent-purple)' }}>{auditLogs.length}</div>
            <div className="kpi-sub">Tracked admin actions</div>
          </div>
          <div className="kpi-icon" style={{ backgroundColor: '#f3e8ff', color: 'var(--accent-purple)' }}>
            <History size={20} />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="tab-bar">
        <button
          onClick={() => setActiveTab('PENDING_SELLERS')}
          className={`tab-btn ${activeTab === 'PENDING_SELLERS' ? 'active' : ''}`}
        >
          <Clock size={16} />
          Seller Approvals
          <span className="tab-count">{pendingShops.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('ALL_SELLERS')}
          className={`tab-btn ${activeTab === 'ALL_SELLERS' ? 'active' : ''}`}
        >
          <Store size={16} />
          All Sellers
          <span className="tab-count">{allShops.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('CATALOG')}
          className={`tab-btn ${activeTab === 'CATALOG' ? 'active' : ''}`}
        >
          <Package size={16} />
          Catalog Management
          <span className="tab-count">{catalogProducts.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('AUDIT')}
          className={`tab-btn ${activeTab === 'AUDIT' ? 'active' : ''}`}
        >
          <History size={16} />
          Audit History
          <span className="tab-count">{auditLogs.length}</span>
        </button>
      </div>

      {/* TAB 1: Pending Sellers */}
      {activeTab === 'PENDING_SELLERS' && (
        <div>
          {pendingShops.length === 0 ? (
            <div className="card empty-state">
              <div className="empty-state-icon" style={{ backgroundColor: '#dcfce7', color: '#15803d' }}>
                <CheckCircle size={24} />
              </div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.3rem' }}>All verification requests processed</h3>
              <p style={{ fontSize: '0.85rem' }}>
                There are no pending seller applications in the review queue right now.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {pendingShops.map(s => (
                <div key={s.id} className="card" style={{ padding: '1.35rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
                  <div style={{ flex: 1, minWidth: '260px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                      <h3 style={{ fontSize: '1.12rem', fontWeight: 700, margin: 0 }}>{s.shopName}</h3>
                      <span className="badge badge-amber">Pending Verification</span>
                      <span className="badge badge-gray">{s.shopCategory}</span>
                    </div>
                    {s.description && (
                      <p style={{ fontSize: '0.84rem', color: 'var(--text-main)', marginBottom: '0.45rem' }}>
                        {s.description}
                      </p>
                    )}
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Phone size={13} /> {s.contactPhone}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <MapPin size={13} /> {s.addressLine}{s.locality ? `, ${s.locality}` : ''}, {s.city} - {s.postalCode}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handleOpenRejectModal(s)}
                      className="btn btn-secondary btn-sm"
                      style={{ color: '#b91c1c', borderColor: '#fca5a5' }}
                    >
                      <X size={15} /> Reject
                    </button>
                    <button
                      onClick={() => handleApprove(s)}
                      className="btn btn-primary btn-sm"
                    >
                      <Check size={15} /> Approve & Activate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Rejection Modal */}
      {rejectingShop && createPortal(
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRejectingShop(null);
          }}
        >
          <div className="card fade-in modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.15rem', margin: 0, color: '#991b1b' }}>
                Reject "{rejectingShop.shopName}"
              </h3>
              <button
                type="button"
                onClick={() => setRejectingShop(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Provide a clear reason so the seller can fix their profile and resubmit for verification.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.85rem' }}>
              {REJECTION_PRESETS.map(preset => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRejectionReason(preset)}
                  className={`filter-pill ${rejectionReason === preset ? 'active' : ''}`}
                  style={{ fontSize: '0.72rem' }}
                >
                  {preset}
                </button>
              ))}
            </div>

            <form onSubmit={handleConfirmReject}>
              <label className="form-label">Rejection Reason *</label>
              <textarea
                className="form-control"
                rows={3}
                value={rejectionReason}
                onChange={e => setRejectionReason(e.target.value)}
                required
                style={{ marginBottom: '1.1rem' }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setRejectingShop(null)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReject}
                  className="btn btn-sm"
                  style={{ backgroundColor: '#b91c1c', color: '#fff' }}
                >
                  {submittingReject ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* TAB 2: All Sellers */}
      {activeTab === 'ALL_SELLERS' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {['ALL', 'ACTIVE', 'PENDING_VERIFICATION', 'REJECTED', 'PROFILE_INCOMPLETE'].map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSellerStatusFilter(st)}
                  className={`filter-pill ${sellerStatusFilter === st ? 'active' : ''}`}
                >
                  {st === 'ALL' ? `All (${allShops.length})` : st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>

            <div style={{ position: 'relative', minWidth: '220px', flex: '0 1 280px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search shops, phone, city, PIN..."
                value={sellerQuery}
                onChange={e => setSellerQuery(e.target.value)}
                style={{ paddingLeft: '2.2rem', borderRadius: 'var(--radius-full)', fontSize: '0.83rem' }}
              />
              <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div className="card table-responsive" style={{ padding: 0 }}>
            <table className="data-table" style={{ minWidth: '640px' }}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Store Name</th>
                  <th>Category</th>
                  <th>Phone</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Storefront</th>
                </tr>
              </thead>
              <tbody>
                {filteredSellers.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No sellers match your current search or filter.
                    </td>
                  </tr>
                ) : (
                  filteredSellers.map(s => (
                    <tr key={s.id}>
                      <td style={{ color: 'var(--text-muted)', fontWeight: 600 }}>#{s.id}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{s.shopName}</div>
                        {s.locality && <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{s.locality}</div>}
                      </td>
                      <td>{s.shopCategory}</td>
                      <td>{s.contactPhone}</td>
                      <td>{s.city} • {s.postalCode}</td>
                      <td>
                        <span className={`badge ${s.status === 'ACTIVE' || s.status === 'APPROVED' ? 'badge-green' : s.status === 'PENDING_VERIFICATION' ? 'badge-amber' : s.status === 'REJECTED' ? 'badge-red' : 'badge-gray'}`}>
                          {s.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {s.status === 'ACTIVE' || s.status === 'APPROVED' ? (
                          <Link to={`/shops/${s.id}`} className="btn btn-secondary btn-sm">
                            <ExternalLink size={13} /> View
                          </Link>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Catalog Management */}
      {activeTab === 'CATALOG' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {showProductForm && (
            <>
              <form onSubmit={handleSaveCanonicalProduct} className="card" style={{ padding: 'clamp(1.1rem, 3vw, 1.75rem)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.4rem' }}>
                  <h2 style={{ fontSize: '1.2rem', margin: 0 }}>
                    {editingProductId !== null ? `Edit Canonical Product #${editingProductId}` : 'Create Standardized Canonical Product'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => { resetProductForm(); setShowProductForm(false); }}
                    className="btn btn-secondary btn-sm"
                  >
                    <X size={14} /> Close Form
                  </button>
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                  Canonical items are shared across all local shops so shoppers can compare prices side-by-side.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <label className="form-label">Product Name (with pack size) *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={prodName}
                      onChange={e => setProdName(e.target.value)}
                      placeholder="e.g. Fortune Kachi Ghani Pure Mustard Oil 1 L"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">Brand *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={prodBrand}
                      onChange={e => setProdBrand(e.target.value)}
                      placeholder="e.g. Fortune"
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <label className="form-label">Category</label>
                    <select
                      className="form-control"
                      value={prodCategory}
                      onChange={e => setProdCategory(e.target.value)}
                    >
                      {categoryOptions.map(catName => (
                        <option key={catName} value={catName}>{catName}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Subcategory</label>
                    <input
                      type="text"
                      className="form-control"
                      value={prodSubcategory}
                      onChange={e => setProdSubcategory(e.target.value)}
                      placeholder="e.g. Mustard Oil"
                    />
                  </div>
                  <div>
                    <label className="form-label">Barcode</label>
                    <input
                      type="text"
                      className="form-control"
                      value={prodBarcode}
                      onChange={e => setProdBarcode(e.target.value)}
                      placeholder="e.g. 8906007284158"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <label className="form-label">Package Size *</label>
                    <input
                      type="number"
                      step="0.1"
                      className="form-control"
                      value={prodPackageSize}
                      onChange={e => setProdPackageSize(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label">Unit</label>
                    <select
                      className="form-control"
                      value={prodUnit}
                      onChange={e => setProdUnit(e.target.value)}
                    >
                      <option value="kg">kg</option>
                      <option value="gm">gm</option>
                      <option value="ltr">ltr</option>
                      <option value="ml">ml</option>
                      <option value="pack">pack</option>
                      <option value="pcs">pcs</option>
                    </select>
                  </div>
                  {editingProductId !== null && (
                    <div style={{ display: 'flex', alignItems: 'center', paddingTop: '1.5rem' }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={prodActive}
                          onChange={e => setProdActive(e.target.checked)}
                        />
                        Active in Catalog
                      </label>
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Description</label>
                  <input
                    type="text"
                    className="form-control"
                    value={prodDescription}
                    onChange={e => setProdDescription(e.target.value)}
                    placeholder="Short product description"
                  />
                </div>

                <div style={{ marginBottom: '1.25rem' }}>
                  <label className="form-label">Product Image (Upload from Device or Paste URL)</label>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                    <label
                      className="btn btn-secondary btn-sm"
                      style={{ cursor: uploadingImage ? 'wait' : 'pointer' }}
                    >
                      <Upload size={15} />
                      {uploadingImage ? 'Uploading...' : 'Upload Image File'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                        style={{ display: 'none' }}
                      />
                    </label>
                    {prodImage && (
                      <img
                        src={prodImage}
                        alt="Preview"
                        style={{ width: '48px', height: '48px', objectFit: 'contain', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', backgroundColor: '#fff' }}
                      />
                    )}
                  </div>
                  <input
                    type="text"
                    className="form-control"
                    value={prodImage}
                    onChange={e => setProdImage(e.target.value)}
                    placeholder="/api/v1/catalog/images/... or https://..."
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button type="submit" disabled={savingProduct} className="btn btn-primary" style={{ padding: '0.7rem 1.5rem' }}>
                    {savingProduct ? 'Saving...' : editingProductId !== null ? 'Save Product Changes' : 'Create Canonical Product'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { resetProductForm(); setShowProductForm(false); }}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>

              {editingProductId !== null && (
                <div className="card" style={{ padding: 'clamp(1rem, 3vw, 1.5rem)' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.35rem' }}>
                    Pack Size Variants ({editingVariants.length})
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    Add multiple pack sizes (e.g. 500 ml, 1 L) under this single canonical product.
                  </p>

                  {editingVariants.length > 0 && (
                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                      {editingVariants.map(v => (
                        <div
                          key={v.id}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                            padding: '0.45rem 0.75rem', borderRadius: 'var(--radius-md)',
                            backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)', fontSize: '0.82rem'
                          }}
                        >
                          <strong>{v.label}</strong>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                            ({v.packageSize} {v.unit}){v.barcode ? ` • ${v.barcode}` : ''}
                          </span>
                          {confirmDeleteVariantId === v.id ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', marginLeft: '0.25rem' }}>
                              <button
                                type="button"
                                onClick={() => handleDeleteVariant(v.id)}
                                style={{ background: '#b91c1c', color: '#fff', border: 'none', borderRadius: '4px', padding: '0.12rem 0.4rem', fontSize: '0.7rem', cursor: 'pointer' }}
                              >
                                Remove
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteVariantId(null)}
                                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '0.7rem', cursor: 'pointer' }}
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteVariantId(v.id)}
                              style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', padding: '0.1rem' }}
                              title="Delete Variant"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
                    <div>
                      <label className="form-label">Label</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. 500 ml"
                        value={varLabel}
                        onChange={e => setVarLabel(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label">Size</label>
                      <input
                        type="number"
                        step="0.1"
                        className="form-control"
                        value={varPackageSize}
                        onChange={e => setVarPackageSize(Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <label className="form-label">Unit</label>
                      <select
                        className="form-control"
                        value={varUnit}
                        onChange={e => setVarUnit(e.target.value)}
                      >
                        <option value="kg">kg</option>
                        <option value="gm">gm</option>
                        <option value="ltr">ltr</option>
                        <option value="ml">ml</option>
                        <option value="pack">pack</option>
                        <option value="pcs">pcs</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Barcode</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Optional"
                        value={varBarcode}
                        onChange={e => setVarBarcode(e.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddVariant}
                      disabled={savingVariant}
                      className="btn btn-primary btn-sm"
                      style={{ height: '38px' }}
                    >
                      <Plus size={14} /> {savingVariant ? 'Adding...' : 'Add Variant'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Canonical Products List */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Canonical Products ({filteredCatalog.length})</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  Manage master catalog items, images, and pack size variants.
                </p>
              </div>
              {!showProductForm && (
                <button type="button" onClick={handleStartNewProduct} className="btn btn-primary btn-sm">
                  <Plus size={15} /> Add Canonical Product
                </button>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map(st => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setCatalogStatusFilter(st)}
                    className={`filter-pill ${catalogStatusFilter === st ? 'active' : ''}`}
                  >
                    {st === 'ALL' ? 'All Status' : st}
                  </button>
                ))}
                <select
                  className="form-control"
                  value={catalogCategoryFilter}
                  onChange={e => setCatalogCategoryFilter(e.target.value)}
                  style={{ width: 'auto', padding: '0.35rem 0.75rem', fontSize: '0.78rem', borderRadius: 'var(--radius-full)' }}
                >
                  <option value="ALL">All Categories</option>
                  {categoryOptions.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div style={{ position: 'relative', minWidth: '220px', flex: '0 1 280px' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search name, brand, barcode..."
                  value={catalogQuery}
                  onChange={e => setCatalogQuery(e.target.value)}
                  style={{ paddingLeft: '2.2rem', borderRadius: 'var(--radius-full)', fontSize: '0.83rem' }}
                />
                <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>

            <div className="table-responsive" style={{ padding: 0 }}>
              <table className="data-table" style={{ minWidth: '680px' }}>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Brand</th>
                    <th>Category</th>
                    <th>Pack / Variants</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCatalog.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                        No catalog products match your filters.
                      </td>
                    </tr>
                  ) : (
                    filteredCatalog.map(p => (
                      <tr key={p.id} style={{ backgroundColor: editingProductId === p.id ? 'var(--primary-light)' : undefined }}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                            <img
                              src={p.imageUrl || FALLBACK_IMG}
                              alt={p.name}
                              style={{ width: '40px', height: '40px', objectFit: 'contain', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', backgroundColor: '#fff', flexShrink: 0 }}
                              onError={(e: any) => { e.target.src = FALLBACK_IMG; }}
                            />
                            <div>
                              <div style={{ fontWeight: 700 }}>{p.name}</div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                #{p.id}{p.subcategory ? ` • ${p.subcategory}` : ''}{p.barcode ? ` • ${p.barcode}` : ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontWeight: 600 }}>{p.brand}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{p.category}</td>
                        <td>
                          {p.variants && p.variants.length > 0
                            ? p.variants.map(v => v.label).join(', ')
                            : `${p.packageSize} ${p.unit}`}
                        </td>
                        <td>
                          <span className={`badge ${p.active ? 'badge-green' : 'badge-gray'}`}>
                            {p.active ? 'ACTIVE' : 'INACTIVE'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            onClick={() => handleStartEditProduct(p)}
                            className="btn btn-secondary btn-sm"
                          >
                            <Pencil size={13} /> Edit
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Audit History */}
      {activeTab === 'AUDIT' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Platform Audit Trail</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                Immutable log of administrative approvals, rejections, and catalog updates.
              </p>
            </div>

            <div style={{ position: 'relative', minWidth: '220px', flex: '0 1 280px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search action, admin, or details..."
                value={auditQuery}
                onChange={e => setAuditQuery(e.target.value)}
                style={{ paddingLeft: '2.2rem', borderRadius: 'var(--radius-full)', fontSize: '0.83rem' }}
              />
              <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div className="card table-responsive" style={{ padding: 0 }}>
            <table className="data-table" style={{ minWidth: '580px' }}>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Admin</th>
                  <th>Action</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredAuditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No audit events found.
                    </td>
                  </tr>
                ) : (
                  filteredAuditLogs.map(log => {
                    const actionUpper = String(log.action || '').toUpperCase();
                    const badgeClass = actionUpper.includes('APPROVE')
                      ? 'badge-green'
                      : actionUpper.includes('REJECT')
                        ? 'badge-red'
                        : 'badge-purple';
                    return (
                      <tr key={log.id}>
                        <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td style={{ fontWeight: 600 }}>{log.adminEmail || `Admin #${log.adminUserId}`}</td>
                        <td>
                          <span className={`badge ${badgeClass}`}>
                            {log.action}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-muted)' }}>{log.details}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
