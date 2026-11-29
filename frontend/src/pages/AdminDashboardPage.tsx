import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Shop, CanonicalProduct, Category, ProductVariant } from '../types';
import {
  ShieldCheck,
  Store,
  Check,
  X,
  Plus,
  Activity,
  AlertTriangle,
  History,
  Upload,
  Pencil,
  Search,
  Trash2
} from 'lucide-react';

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
  const [catalogQuery, setCatalogQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const [editingProductId, setEditingProductId] = useState<number | null>(null);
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
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  const loadAdminData = async () => {
    setLoading(true);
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
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'ADMIN') {
      alert('Access restricted to Marketplace Administrators');
      navigate('/');
      return;
    }
    loadAdminData();
  }, [user, authLoading, navigate]);

  const handleApprove = async (shopId: number) => {
    try {
      await api.admin.approveSeller(shopId);
      setActionMsg(`Shop #${shopId} approved and activated successfully.`);
      loadAdminData();
    } catch (err: any) {
      alert(err.message || 'Approval failed');
    }
  };

  const handleReject = async (shopId: number) => {
    const reason = prompt('Enter rejection reason for the shopkeeper:', 'Documentation or address verification could not be validated.');
    if (reason) {
      try {
        await api.admin.rejectSeller(shopId, reason);
        setActionMsg(`Shop #${shopId} rejected.`);
        loadAdminData();
      } catch (err: any) {
        alert(err.message || 'Rejection failed');
      }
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
      alert(err.message || 'Image upload failed');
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
      setActionMsg(`Added variant "${created.label}" to product #${editingProductId}.`);
    } catch (err: any) {
      alert(err.message || 'Failed to add variant');
    } finally {
      setSavingVariant(false);
    }
  };

  const handleDeleteVariant = async (variantId: number) => {
    if (!confirm('Remove this variant?')) return;
    try {
      await api.catalog.deleteVariant(variantId);
      setEditingVariants(prev => prev.filter(v => v.id !== variantId));
      const catalogPage = await api.catalog.getProducts({ page: 0, size: 100 }).catch(() => ({ content: [] }));
      setCatalogProducts(catalogPage?.content || []);
    } catch (err: any) {
      alert(err.message || 'Failed to delete variant');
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
        setActionMsg(`Updated canonical product "${payload.name}" successfully.`);
      } else {
        await api.catalog.createProduct(payload);
        setActionMsg(`Created canonical product "${payload.name}" successfully.`);
      }
      resetProductForm();
      const catalogPage = await api.catalog.getProducts({ page: 0, size: 100 }).catch(() => ({ content: [] }));
      setCatalogProducts(catalogPage?.content || []);
    } catch (err: any) {
      alert(err.message || 'Failed to save product');
    } finally {
      setSavingProduct(false);
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>Loading admin dashboard...</div>;
  }

  return (
    <div className="container fade-in" style={{ padding: '2rem 1rem' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <div style={{ padding: '0.5rem', backgroundColor: '#f3e8ff', borderRadius: 'var(--radius-md)' }}>
          <ShieldCheck size={28} color="var(--accent-purple)" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Admin Marketplace Portal</h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Supervise seller onboardings, moderate canonical catalog, and audit actions.
          </p>
        </div>
      </div>

      {actionMsg && (
        <div style={{
          backgroundColor: '#dcfce7', color: '#15803d', padding: '0.75rem 1.25rem',
          borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.85rem', fontWeight: 600
        }}>
          {actionMsg}
        </div>
      )}

      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem', marginBottom: '2rem'
      }}>
        <div className="card" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>PENDING VERIFICATIONS</span>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: pendingShops.length > 0 ? '#b45309' : '#15803d', marginTop: '0.25rem' }}>
            {pendingShops.length}
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>ACTIVE SHOPS</span>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.25rem' }}>
            {metrics?.activeShopsCount || allShops.filter(s => s.status === 'ACTIVE').length}
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOTAL REGISTERED SELLERS</span>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.25rem' }}>
            {allShops.length}
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>AUDIT LOGGED EVENTS</span>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--accent-purple)', marginTop: '0.25rem' }}>
            {auditLogs.length}
          </div>
        </div>
      </div>

      <div className="scroll-x-touch" style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border)', marginBottom: '1.5rem', overflowX: 'auto', whiteSpace: 'nowrap', WebkitOverflowScrolling: 'touch' }}>
        <button
          onClick={() => setActiveTab('PENDING_SELLERS')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0,
            borderBottom: activeTab === 'PENDING_SELLERS' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'PENDING_SELLERS' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700, fontSize: '0.9rem'
          }}
        >
          Seller Approvals ({pendingShops.length})
        </button>
        <button
          onClick={() => setActiveTab('ALL_SELLERS')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0,
            borderBottom: activeTab === 'ALL_SELLERS' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'ALL_SELLERS' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700, fontSize: '0.9rem'
          }}
        >
          All Sellers ({allShops.length})
        </button>
        <button
          onClick={() => setActiveTab('CATALOG')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0,
            borderBottom: activeTab === 'CATALOG' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'CATALOG' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700, fontSize: '0.9rem'
          }}
        >
          Catalog Management
        </button>
        <button
          onClick={() => setActiveTab('AUDIT')}
          style={{
            padding: '0.75rem 1rem', background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0,
            borderBottom: activeTab === 'AUDIT' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'AUDIT' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700, fontSize: '0.9rem'
          }}
        >
          Audit History ({auditLogs.length})
        </button>
      </div>

      {activeTab === 'PENDING_SELLERS' && (
        <div>
          {pendingShops.length === 0 ? (
            <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              🎉 All seller verification submissions have been processed! No pending shops in queue.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {pendingShops.map(s => (
                <div key={s.id} className="card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{s.shopName}</h3>
                      <span className="badge badge-amber">Pending Verification</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Category: <strong>{s.shopCategory}</strong> • Phone: {s.contactPhone}
                    </p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      Address: {s.addressLine}, {s.locality}, {s.city} - {s.postalCode}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handleReject(s.id)}
                      className="btn btn-secondary btn-sm"
                      style={{ color: '#b91c1c', borderColor: '#fca5a5' }}
                    >
                      <X size={15} /> Reject
                    </button>
                    <button
                      onClick={() => handleApprove(s.id)}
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

      {activeTab === 'ALL_SELLERS' && (
        <div className="card table-responsive" style={{ padding: 0 }}>
          <table style={{ width: '100%', minWidth: '550px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>ID</th>
                <th style={{ padding: '0.85rem 1rem' }}>Store Name</th>
                <th style={{ padding: '0.85rem 1rem' }}>Category</th>
                <th style={{ padding: '0.85rem 1rem' }}>Phone</th>
                <th style={{ padding: '0.85rem 1rem' }}>PIN Code</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {allShops.map(s => (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.85rem 1rem' }}>#{s.id}</td>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 700 }}>{s.shopName}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>{s.shopCategory}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>{s.contactPhone}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>{s.postalCode}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <span className={`badge ${s.status === 'ACTIVE' ? 'badge-green' : s.status === 'PENDING_VERIFICATION' ? 'badge-amber' : 'badge-gray'}`}>
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'CATALOG' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <form onSubmit={handleSaveCanonicalProduct} className="card" style={{ padding: 'clamp(1rem, 3vw, 1.75rem)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>
                {editingProductId !== null ? `Edit Canonical Product #${editingProductId}` : 'Create Standardized Canonical Product'}
              </h2>
              {editingProductId !== null && (
                <button type="button" onClick={resetProductForm} className="btn btn-secondary btn-sm">
                  <X size={14} /> Cancel Edit
                </button>
              )}
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Canonical items are managed by Admin and can be listed by multiple local shops for price comparison.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Product Name (with pack size) *
                </label>
                <input
                  type="text"
                  value={prodName}
                  onChange={e => setProdName(e.target.value)}
                  placeholder="e.g. Fortune Kachi Ghani Pure Mustard Oil 1 L"
                  required
                  style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Brand *
                </label>
                <input
                  type="text"
                  value={prodBrand}
                  onChange={e => setProdBrand(e.target.value)}
                  placeholder="e.g. Fortune"
                  required
                  style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Category
                </label>
                <select
                  value={prodCategory}
                  onChange={e => setProdCategory(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
                >
                  {(categories.length > 0 ? categories.map(c => c.name) : [
                    'Atta, Flours & Sooji',
                    'Edible Oils & Ghee',
                    'Dairy & Eggs',
                    'Rice, Dals & Pulses',
                    'Snacks & Beverages',
                    'Cleaning & Household',
                    'Spices, Salt & Sugar',
                    'Personal Care & Hygiene',
                  ]).map(catName => (
                    <option key={catName} value={catName}>{catName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Subcategory
                </label>
                <input
                  type="text"
                  value={prodSubcategory}
                  onChange={e => setProdSubcategory(e.target.value)}
                  placeholder="e.g. Mustard Oil"
                  style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Barcode
                </label>
                <input
                  type="text"
                  value={prodBarcode}
                  onChange={e => setProdBarcode(e.target.value)}
                  placeholder="e.g. 8906007284158"
                  style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Package Size *
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={prodPackageSize}
                  onChange={e => setProdPackageSize(Number(e.target.value))}
                  required
                  style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Unit
                </label>
                <select
                  value={prodUnit}
                  onChange={e => setProdUnit(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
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
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Description
              </label>
              <input
                type="text"
                value={prodDescription}
                onChange={e => setProdDescription(e.target.value)}
                placeholder="Short product description"
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
              />
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Product Image (Upload from Device or Paste URL)
              </label>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                <label
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: uploadingImage ? 'wait' : 'pointer' }}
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
                value={prodImage}
                onChange={e => setProdImage(e.target.value)}
                placeholder="/api/v1/catalog/images/... or https://..."
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button type="submit" disabled={savingProduct} className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
                {savingProduct ? 'Saving...' : editingProductId !== null ? 'Save Product Changes' : 'Create Canonical Product'}
              </button>
              {editingProductId !== null && (
                <button type="button" onClick={resetProductForm} className="btn btn-secondary">
                  Cancel
                </button>
              )}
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
                      <button
                        type="button"
                        onClick={() => handleDeleteVariant(v.id)}
                        style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', padding: '0.1rem' }}
                        title="Delete Variant"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.25rem' }}>Label</label>
                  <input
                    type="text"
                    placeholder="e.g. 500 ml"
                    value={varLabel}
                    onChange={e => setVarLabel(e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.25rem' }}>Size</label>
                  <input
                    type="number"
                    step="0.1"
                    value={varPackageSize}
                    onChange={e => setVarPackageSize(Number(e.target.value))}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.25rem' }}>Unit</label>
                  <select
                    value={varUnit}
                    onChange={e => setVarUnit(e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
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
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.25rem' }}>Barcode</label>
                  <input
                    type="text"
                    placeholder="Optional"
                    value={varBarcode}
                    onChange={e => setVarBarcode(e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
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

          {/* Canonical Products List */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', margin: 0 }}>All Canonical Products ({catalogProducts.length})</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  Click Edit on any product to update details or upload a new image.
                </p>
              </div>
              <div style={{ position: 'relative', minWidth: '240px', flex: '0 1 300px' }}>
                <input
                  type="text"
                  placeholder="Search catalog products..."
                  value={catalogQuery}
                  onChange={e => setCatalogQuery(e.target.value)}
                  style={{
                    width: '100%', padding: '0.5rem 0.85rem 0.5rem 2.2rem',
                    borderRadius: 'var(--radius-full)', border: '1px solid var(--border)', fontSize: '0.85rem'
                  }}
                />
                <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>

            <div className="table-responsive" style={{ padding: 0 }}>
              <table style={{ width: '100%', minWidth: '680px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
                    <th style={{ padding: '0.75rem 0.85rem' }}>Product</th>
                    <th style={{ padding: '0.75rem 0.85rem' }}>Brand</th>
                    <th style={{ padding: '0.75rem 0.85rem' }}>Category</th>
                    <th style={{ padding: '0.75rem 0.85rem' }}>Pack</th>
                    <th style={{ padding: '0.75rem 0.85rem' }}>Status</th>
                    <th style={{ padding: '0.75rem 0.85rem', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {catalogProducts
                    .filter(p => {
                      if (!catalogQuery.trim()) return true;
                      const q = catalogQuery.toLowerCase();
                      return (
                        p.name.toLowerCase().includes(q) ||
                        p.brand.toLowerCase().includes(q) ||
                        p.category.toLowerCase().includes(q) ||
                        (p.barcode || '').toLowerCase().includes(q)
                      );
                    })
                    .map(p => (
                      <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', backgroundColor: editingProductId === p.id ? 'var(--primary-light)' : undefined }}>
                        <td style={{ padding: '0.75rem 0.85rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                            <img
                              src={p.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100'}
                              alt={p.name}
                              style={{ width: '40px', height: '40px', objectFit: 'contain', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', backgroundColor: '#fff', flexShrink: 0 }}
                              onError={(e: any) => { e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100'; }}
                            />
                            <div>
                              <div style={{ fontWeight: 700 }}>{p.name}</div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                #{p.id}{p.subcategory ? ` • ${p.subcategory}` : ''}{p.barcode ? ` • ${p.barcode}` : ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '0.75rem 0.85rem', fontWeight: 600 }}>{p.brand}</td>
                        <td style={{ padding: '0.75rem 0.85rem', color: 'var(--text-muted)' }}>{p.category}</td>
                        <td style={{ padding: '0.75rem 0.85rem' }}>
                          {p.variants && p.variants.length > 0
                            ? p.variants.map(v => v.label).join(', ')
                            : `${p.packageSize} ${p.unit}`}
                        </td>
                        <td style={{ padding: '0.75rem 0.85rem' }}>
                          <span className={`badge ${p.active ? 'badge-green' : 'badge-gray'}`}>
                            {p.active ? 'ACTIVE' : 'INACTIVE'}
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem 0.85rem', textAlign: 'right' }}>
                          <button
                            type="button"
                            onClick={() => handleStartEditProduct(p)}
                            className="btn btn-secondary btn-sm"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'AUDIT' && (
        <div className="card table-responsive" style={{ padding: 0 }}>
          <table style={{ width: '100%', minWidth: '550px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Timestamp</th>
                <th style={{ padding: '0.85rem 1rem' }}>Admin</th>
                <th style={{ padding: '0.85rem 1rem' }}>Action</th>
                <th style={{ padding: '0.85rem 1rem' }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map(log => (
                <tr key={log.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)' }}>
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>{log.adminEmail || `Admin #${log.adminUserId}`}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <span className="badge badge-purple" style={{ backgroundColor: '#f3e8ff', color: 'var(--accent-purple)' }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)' }}>{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};
