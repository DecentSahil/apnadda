import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Shop, CanonicalProduct } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { Store, MapPin, Clock, Truck, ShieldCheck, ShoppingBag, ArrowLeft, ArrowUpRight, Search, Check } from 'lucide-react';

export const ShopDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [shop, setShop] = useState<Shop | null>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [productsMap, setProductsMap] = useState<Record<string, CanonicalProduct>>({});
  const [storeQuery, setStoreQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchShopData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [shopData, listingsData, catalogData] = await Promise.all([
          api.seller.getShopById(id),
          api.seller.getListings(id),
          api.catalog.getProducts({ page: 0, size: 100 }),
        ]);

        setShop(shopData);
        setListings(listingsData || []);

        const map: Record<string, CanonicalProduct> = {};
        if (catalogData && catalogData.content) {
          catalogData.content.forEach((p: CanonicalProduct) => {
            map[p.id] = p;
          });
        }
        setProductsMap(map);
      } catch (err: any) {
        setError(err.message || 'Failed to load shop details');
      } finally {
        setLoading(false);
      }
    };
    fetchShopData();
  }, [id]);

  const handleAddToCart = async (listingId: string) => {
    if (!user) {
      showToast('Please sign in to add items to your cart', 'error');
      navigate('/login');
      return;
    }
    setAddingId(listingId);
    try {
      await addToCart(listingId, 1);
      setAddedId(listingId);
      setTimeout(() => setAddedId(null), 1600);
    } catch (err: any) {
      showToast(err.message || 'Failed to add item to cart', 'error');
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '2rem 1rem' }}>
        <div className="skeleton" style={{ height: '140px', marginBottom: '1.5rem' }} />
        <div className="grid-products">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton" style={{ height: '240px' }} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ padding: '3rem 1rem', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '460px', margin: '0 auto', padding: '2rem' }}>
          <h3 style={{ marginBottom: '0.5rem', color: '#b91c1c' }}>Unable to load shop</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem', fontSize: '0.9rem' }}>{error}</p>
          <Link to="/" className="btn btn-primary">Back Home</Link>
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="container" style={{ padding: '3rem 1rem', textAlign: 'center' }}>
        <h3>Shop not found</h3>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>Back Home</Link>
      </div>
    );
  }

  return (
    <div className="container fade-in" style={{ padding: '2rem 1rem' }}>
      
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
        <ArrowLeft size={16} /> Back to Marketplace
      </Link>

      <div className="card" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>{shop.shopName}</h1>
              <span className="badge badge-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                <ShieldCheck size={14} /> Verified Seller
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              {shop.description || 'Neighborhood retail store with fresh staples and daily essentials.'}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <MapPin size={15} color="var(--primary)" />
              <span>{shop.addressLine}, {shop.locality}, {shop.city} - {shop.postalCode}</span>
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--bg-subtle)', padding: '1rem', borderRadius: 'var(--radius-md)', minWidth: '235px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
              <Clock size={15} color="var(--text-muted)" />
              <span>Hours: <strong>{shop.openingTime || '08:00'} – {shop.closingTime || '22:00'}</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
              <Truck size={15} color="var(--primary)" />
              <span>Base Delivery: <strong>{shop.baseDeliveryFee ? `₹${shop.baseDeliveryFee}` : 'Free'}</strong></span>
            </div>
            <div style={{ fontSize: '0.85rem', marginBottom: '0.4rem' }}>
              Min Order: <strong>₹{shop.minOrderAmount || 0}</strong>
              {shop.freeDeliveryThreshold && shop.freeDeliveryThreshold > 0 ? (
                <span> • Free above <strong>₹{shop.freeDeliveryThreshold}</strong></span>
              ) : null}
            </div>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
              {shop.deliveryAvailable && <span className="badge badge-green" style={{ fontSize: '0.68rem' }}>Delivery</span>}
              {shop.pickupAvailable && <span className="badge badge-blue" style={{ fontSize: '0.68rem' }}>Store Pickup</span>}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem' }}>
            Products from {shop.shopName} ({listings.length})
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Click on any product image or title to compare prices across other neighborhood stores.
          </p>
        </div>

        <div style={{ position: 'relative', minWidth: '240px', flex: '0 1 300px' }}>
          <input
            type="text"
            placeholder="Search in this store..."
            value={storeQuery}
            onChange={(e) => setStoreQuery(e.target.value)}
            style={{
              width: '100%', padding: '0.5rem 0.85rem 0.5rem 2.2rem',
              borderRadius: 'var(--radius-full)', border: '1px solid var(--border)',
              fontSize: '0.85rem', outline: 'none', backgroundColor: '#ffffff'
            }}
          />
          <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
        </div>
      </div>

      {listings.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          This shop hasn't published active listings yet.
        </div>
      ) : (
        <div className="grid-products">
          {listings.filter((l: any) => {
            if (!storeQuery.trim()) return true;
            const prod = productsMap[l.canonicalProductId];
            const q = storeQuery.toLowerCase();
            return prod?.name.toLowerCase().includes(q) || prod?.brand.toLowerCase().includes(q) || prod?.category.toLowerCase().includes(q);
          }).map((l: any) => {
            const product = productsMap[l.canonicalProductId];
            const matchedVariant = product?.variants?.find(v => v.id === l.variantId);
            const compareUrl = product
              ? (l.variantId ? `/compare/${product.id}?variantId=${l.variantId}` : `/compare/${product.id}`)
              : '#';
            const avail = l.availableStock ?? l.stockQuantity;
            const hasStock = avail > 0;
            const discountPct = l.mrp > l.sellingPrice ? Math.round(((l.mrp - l.sellingPrice) / l.mrp) * 100) : 0;

            return (
              <div key={l.id} className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column' }}>
                
                <Link
                  to={compareUrl}
                  style={{
                    position: 'relative', height: '170px', marginBottom: '0.75rem',
                    overflow: 'hidden', borderRadius: 'var(--radius-md)', display: 'block',
                    backgroundColor: '#ffffff', cursor: 'pointer'
                  }}
                  title={product ? `Compare prices for ${product.name}` : ''}
                >
                  <img
                    src={matchedVariant?.imageUrl || product?.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300'}
                    alt={product?.name || `Product #${l.canonicalProductId}`}
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    onError={(e: any) => { e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300'; }}
                  />
                  {product?.brand && (
                    <span className="badge badge-amber" style={{ position: 'absolute', top: '8px', left: '8px' }}>
                      {product.brand}
                    </span>
                  )}
                  {discountPct > 0 && (
                    <span className="badge badge-green" style={{ position: 'absolute', top: '8px', right: '8px' }}>
                      {discountPct}% OFF
                    </span>
                  )}
                </Link>

                <Link
                  to={compareUrl}
                  style={{ textDecoration: 'none', display: 'block' }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                    {product
                      ? `${product.category} • ${matchedVariant ? matchedVariant.label : `${product.packageSize} ${product.unit}`}`
                      : `Product #${l.canonicalProductId}`}
                  </div>

                  <h3 style={{
                    fontSize: '0.95rem', fontWeight: 700, margin: '0.2rem 0 0.5rem',
                    minHeight: '2.6rem', lineHeight: 1.3, color: 'var(--text-main)',
                    cursor: 'pointer'
                  }}>
                    {product?.name || `Canonical Product #${l.canonicalProductId}`}
                  </h3>
                </Link>

                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{
                    display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%',
                    backgroundColor: hasStock ? '#10b981' : '#ef4444'
                  }}></span>
                  <span style={{ fontWeight: 600, color: hasStock ? '#15803d' : '#b91c1c' }}>
                    {hasStock ? `${avail} in stock` : 'Out of stock'}
                  </span>
                </div>

                <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.75rem' }}>
                    <div>
                      <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)' }}>
                        ₹{l.sellingPrice}
                      </div>
                      {l.mrp > l.sellingPrice && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <span style={{ textDecoration: 'line-through' }}>MRP ₹{l.mrp}</span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleAddToCart(l.id)}
                      disabled={!hasStock || addingId === l.id}
                      className="btn btn-primary btn-sm"
                      style={{
                        padding: '0.45rem 0.85rem', fontSize: '0.85rem',
                        backgroundColor: addedId === l.id ? '#15803d' : undefined
                      }}
                    >
                      {addedId === l.id ? <Check size={14} /> : <ShoppingBag size={14} />}
                      {addingId === l.id ? 'Adding...' : addedId === l.id ? 'Added' : 'Add'}
                    </button>
                  </div>

                  {product && (
                    <Link
                      to={`/compare/${product.id}`}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem',
                        fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600,
                        textDecoration: 'none', padding: '0.4rem 0',
                        backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)'
                      }}
                    >
                      Compare prices with other shops <ArrowUpRight size={13} />
                    </Link>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

