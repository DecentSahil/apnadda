import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useLocation } from '../context/LocationContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { PriceComparisonResult, ProductOffer } from '../types';
import {
  ArrowLeft,
  CheckCircle,
  Truck,
  ShoppingBag,
  MapPin,
  TrendingDown,
  Navigation,
  Info
} from 'lucide-react';

export const ProductComparePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const variantParam = searchParams.get('variantId');
  const selectedVariantId = variantParam || undefined;
  const { location, hasLocation, detectBrowserLocation, setLocationModalOpen } = useLocation();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [comparison, setComparison] = useState<PriceComparisonResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'LOWEST_PRICE' | 'LOWEST_TOTAL_COST' | 'NEAREST'>('LOWEST_PRICE');
  const [addingListingId, setAddingListingId] = useState<string | null>(null);
  const [addedListingId, setAddedListingId] = useState<string | null>(null);

  const fetchComparison = useCallback(async () => {
    if (!id) return;
    if (!hasLocation) {
      setComparison(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.discovery.compare(id, {
        variantId: selectedVariantId,
        lat: location.latitude || undefined,
        lng: location.longitude || undefined,
        postalCode: location.postalCode,
        radiusKm: location.radiusKm,
        sortBy,
      });
      setComparison(data);
    } catch (err: any) {
      setError(err.message || 'Failed to compare offers');
    } finally {
      setLoading(false);
    }
  }, [id, selectedVariantId, location, sortBy, hasLocation]);

  useEffect(() => {
    fetchComparison();
  }, [fetchComparison]);

  const handleAddToCart = async (listingId: string) => {
    if (!user) {
      showToast('Please sign in to add items to your cart', 'error');
      navigate('/login');
      return;
    }
    setAddingListingId(listingId);
    try {
      await addToCart(listingId, 1);
      setAddedListingId(listingId);
      setTimeout(() => setAddedListingId(null), 1600);
    } catch (err: any) {
      showToast(err.message || 'Failed to add item to cart', 'error');
    } finally {
      setAddingListingId(null);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-muted)' }}>
          Scanning neighborhood shop prices...
        </div>
      </div>
    );
  }

  if (!hasLocation) {
    return (
      <div className="container" style={{ padding: '3rem 1rem' }}>
        <div className="card" style={{ padding: '2.5rem 1.5rem', textAlign: 'center', border: '1.5px dashed var(--primary)' }}>
          <MapPin size={40} color="var(--primary)" style={{ margin: '0 auto 0.85rem' }} />
          <h2 style={{ marginBottom: '0.5rem' }}>Enter your PIN or allow location access</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '460px', margin: '0 auto 1.35rem', fontSize: '0.9rem' }}>
            Please share your GPS location or enter a 6-digit PIN code to compare neighborhood shop prices for this product.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => detectBrowserLocation()} className="btn btn-primary">
              <Navigation size={15} /> Allow GPS Location
            </button>
            <button onClick={() => setLocationModalOpen(true)} className="btn btn-outline">
              <MapPin size={15} /> Enter PIN Code
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (error || !comparison) {
    return (
      <div className="container" style={{ padding: '3rem 1rem' }}>
        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
          <h2 style={{ color: 'var(--text-main)', marginBottom: '0.75rem' }}>Unable to load comparison</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{error || 'Product not found'}</p>
          <Link to="/" className="btn btn-primary">Back to Marketplace</Link>
        </div>
      </div>
    );
  }

  const p = comparison.canonicalProduct;
  const offers = comparison.offers || [];
  const variants = p.variants || [];
  const activeVariantId = comparison.selectedVariantId || selectedVariantId || variants[0]?.id;
  const activeVariant = variants.find(v => v.id === activeVariantId);
  const displayImage = activeVariant?.imageUrl || p.imageUrl;
  const displayPack = activeVariant ? `${activeVariant.packageSize} ${activeVariant.unit}` : `${p.packageSize} ${p.unit}`;
  const displayBarcode = activeVariant?.barcode || p.barcode;

  return (
    <div className="container fade-in" style={{ padding: '1.5rem 0.75rem' }}>

      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem' }}>
        <ArrowLeft size={15} /> Back to Catalog
      </Link>

      <div className="card" style={{ padding: '1.25rem', marginBottom: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ width: 'clamp(90px, 20vw, 130px)', height: 'clamp(90px, 20vw, 130px)', borderRadius: 'var(--radius-md)', overflow: 'hidden', backgroundColor: '#ffffff', flexShrink: 0 }}>
          <img
            src={displayImage}
            alt={p.name}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            onError={(e: any) => { e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200'; }}
          />
        </div>

        <div style={{ flex: 1, minWidth: '220px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.3rem', flexWrap: 'wrap' }}>
            <span className="badge badge-gray">{p.brand}</span>
            <span className="badge badge-blue">{p.category}</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.2rem, 3.5vw, 1.5rem)', fontWeight: 800, marginBottom: '0.4rem', lineHeight: 1.25 }}>
            {p.name}
          </h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
            Standard package: <strong>{displayPack}</strong>
            {p.subcategory && <span> • {p.subcategory}</span>}
            {displayBarcode && <span> • Barcode: {displayBarcode}</span>}
          </p>
          {p.description && (
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.5rem', lineHeight: 1.45 }}>
              {p.description}
            </p>
          )}

          {variants.length > 0 && (
            <div style={{ margin: '0.55rem 0 0.65rem' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                Select Pack Size / Variant
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {variants.map(v => {
                  const isSelected = v.id === activeVariantId;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSearchParams({ variantId: String(v.id) })}
                      style={{
                        padding: '0.38rem 0.85rem',
                        borderRadius: 'var(--radius-md)',
                        border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border)',
                        backgroundColor: isSelected ? 'var(--primary-light)' : '#ffffff',
                        color: isSelected ? 'var(--primary)' : 'var(--text-main)',
                        fontWeight: isSelected ? 800 : 600,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                      }}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
            <MapPin size={13} color="var(--primary)" />
            <span>Offers in: <strong>{comparison.searchLocationInfo}</strong></span>
            <button
              onClick={() => setLocationModalOpen(true)}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline', fontSize: '0.78rem' }}
            >
              Change
            </button>
          </div>
        </div>
      </div>

      {offers.length > 0 && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '0.75rem', marginBottom: '1.25rem'
        }}>
          <div className="card" style={{ padding: '1rem', borderLeft: '4px solid #10b981', backgroundColor: '#f0fdf4' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#15803d', fontWeight: 700, fontSize: '0.75rem' }}>
              <TrendingDown size={15} /> CHEAPEST PRODUCT
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#15803d', margin: '0.15rem 0' }}>
              ₹{comparison.lowestProductPrice}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              at {comparison.bestPriceOffer?.shopName}
            </div>
          </div>

          <div className="card" style={{ padding: '1rem', borderLeft: '4px solid #f59e0b', backgroundColor: '#fffbeb' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#b45309', fontWeight: 700, fontSize: '0.75rem' }}>
              <Truck size={15} /> LOWEST TOTAL COST
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#b45309', margin: '0.15rem 0' }}>
              ₹{comparison.lowestEstimatedTotalCost}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              at {comparison.bestTotalCostOffer?.shopName}
            </div>
          </div>

          <div className="card" style={{ padding: '1rem', borderLeft: '4px solid #3b82f6', backgroundColor: '#eff6ff' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#1d4ed8', fontWeight: 700, fontSize: '0.75rem' }}>
              <Navigation size={15} /> NEAREST STORE
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1d4ed8', margin: '0.15rem 0' }}>
              {comparison.nearestOffer?.distanceKm ? `${comparison.nearestOffer.distanceKm} km` : 'Local Area'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {comparison.nearestOffer?.shopName}
            </div>
          </div>
        </div>
      )}

      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem'
      }}>
        <h2 style={{ fontSize: '1.1rem' }}>
          Available Offers ({offers.length} {offers.length === 1 ? 'store' : 'stores'})
        </h2>

        <div className="scroll-x-touch" style={{
          backgroundColor: 'var(--bg-subtle)', padding: '0.25rem',
          borderRadius: 'var(--radius-md)', maxWidth: '100%'
        }}>
          <button
            onClick={() => setSortBy('LOWEST_PRICE')}
            className={`btn btn-sm ${sortBy === 'LOWEST_PRICE' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', padding: '0.35rem 0.65rem', whiteSpace: 'nowrap' }}
          >
            Lowest Price
          </button>
          <button
            onClick={() => setSortBy('LOWEST_TOTAL_COST')}
            className={`btn btn-sm ${sortBy === 'LOWEST_TOTAL_COST' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', padding: '0.35rem 0.65rem', whiteSpace: 'nowrap' }}
          >
            Lowest Total Cost
          </button>
          <button
            onClick={() => setSortBy('NEAREST')}
            className={`btn btn-sm ${sortBy === 'NEAREST' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', padding: '0.35rem 0.65rem', whiteSpace: 'nowrap' }}
          >
            Nearest Store
          </button>
        </div>
      </div>

      {offers.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem 1rem', textAlign: 'center' }}>
          <Info size={32} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ marginBottom: '0.5rem' }}>No offers in your neighborhood</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 1.25rem', fontSize: '0.85rem' }}>
            No approved shops have listed this item within {location.radiusKm} km of PIN {location.postalCode}. Try expanding your search radius.
          </p>
          <button onClick={() => setLocationModalOpen(true)} className="btn btn-primary">
            Adjust Location or Radius
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {offers.map((offer: ProductOffer) => {
            const isLowestPrice = offer.lowestProductPrice;
            const isLowestTotal = offer.lowestTotalCost;
            return (
              <div
                key={offer.listingId}
                className={`offer-card ${isLowestPrice ? 'highlight-cheapest' : isLowestTotal ? 'highlight-total' : ''}`}
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  flexWrap: 'wrap', gap: '1rem', padding: '1rem'
                }}
              >
                <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{offer.shopName}</h3>
                    {isLowestPrice && <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>Cheapest Product</span>}
                    {isLowestTotal && <span className="badge badge-amber" style={{ fontSize: '0.65rem' }}>Lowest Total</span>}
                    {offer.nearestShop && <span className="badge badge-blue" style={{ fontSize: '0.65rem' }}>Nearest</span>}
                  </div>

                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                    {offer.shopLocality}, {offer.shopCity}
                    {offer.distanceKm !== null && <span> • <strong>{offer.distanceKm} km</strong></span>}
                  </p>

                  <div style={{ display: 'flex', gap: '0.65rem', fontSize: '0.75rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                    <span>Stock: <strong style={{ color: offer.inStock ? '#15803d' : '#b91c1c' }}>{offer.inStock ? `${offer.availableStock} in stock` : 'Out of stock'}</strong></span>
                    {offer.minOrderAmount && offer.minOrderAmount > 0 ? (
                      <span>Min Order: ₹{offer.minOrderAmount}</span>
                    ) : null}
                    {offer.deliveryAvailable && <span>• Home Delivery</span>}
                    {offer.pickupAvailable && <span>• Store Pickup</span>}
                  </div>
                </div>

                <div style={{ textAlign: 'left', minWidth: '150px', flex: '0 1 auto' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
                      ₹{offer.productPrice}
                    </span>
                    {offer.mrp > offer.productPrice && (
                      <span style={{ fontSize: '0.8rem', textDecoration: 'line-through', color: 'var(--text-light)' }}>
                        ₹{offer.mrp}
                      </span>
                    )}
                    {offer.discountPercentage > 0 && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#15803d' }}>
                        {Math.round(offer.discountPercentage)}% OFF
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '0.1rem 0' }}>
                    Delivery: <strong style={{ color: offer.freeDeliveryApplied ? '#15803d' : 'inherit' }}>
                      {offer.freeDeliveryApplied ? 'FREE' : `₹${offer.deliveryFee}`}
                    </strong>
                  </div>

                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)' }}>
                    Total: ₹{offer.estimatedTotalCost}
                  </div>
                </div>

                <div style={{ flex: '0 1 200px', minWidth: '160px', display: 'flex', flexDirection: 'column', gap: '0.45rem', alignItems: 'stretch' }}>
                  <button
                    onClick={() => handleAddToCart(offer.listingId)}
                    disabled={!offer.inStock || addingListingId === offer.listingId}
                    className="btn btn-primary"
                    style={{
                      width: '100%', fontSize: '0.85rem', padding: '0.55rem 1rem',
                      backgroundColor: addedListingId === offer.listingId ? '#15803d' : undefined
                    }}
                  >
                    <ShoppingBag size={15} />
                    {addingListingId === offer.listingId
                      ? 'Adding...'
                      : addedListingId === offer.listingId
                        ? 'Added to Cart ✓'
                        : offer.inStock
                          ? 'Add to Cart'
                          : 'Out of Stock'}
                  </button>
                  <Link
                    to={`/shops/${offer.shopId}`}
                    style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', textDecoration: 'underline' }}
                  >
                    View Shop Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ marginTop: '2.5rem', padding: '1rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '0.5rem' }}>
        <CheckCircle size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
        <span>
          locaLift transparently compares prices among participating, verified neighborhood stores within your selected radius. We never manipulate prices or claim a seller is the absolute cheapest outside the scanned geographic scope.
        </span>
      </div>

    </div>
  );
};
