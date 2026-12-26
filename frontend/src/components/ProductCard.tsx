import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ProductSearchHighlight } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { ShoppingBag, Check, Scale, MapPin } from 'lucide-react';

interface ProductCardProps {
  item: ProductSearchHighlight;
}

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300';

export const ProductCard: React.FC<ProductCardProps> = ({ item }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const p = item.product;
  const compareUrl = item.bestPriceVariantId
    ? `/compare/${p.id}?variantId=${item.bestPriceVariantId}`
    : `/compare/${p.id}`;
  const count = item.eligibleOffersCount || 0;
  const discount = item.bestDiscountPercentage ? Math.round(item.bestDiscountPercentage) : 0;
  const hasMrpDiscount = item.bestOfferMrp && item.lowestPrice && item.bestOfferMrp > item.lowestPrice;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Please sign in to add items to your cart', 'error');
      navigate('/login');
      return;
    }
    if (!item.bestPriceListingId || adding) return;
    setAdding(true);
    try {
      await addToCart(item.bestPriceListingId, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1600);
    } catch (err: any) {
      showToast(err.message || 'Failed to add item to cart', 'error');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="card product-card">
      <Link
        to={compareUrl}
        style={{
          position: 'relative',
          height: '165px',
          marginBottom: '0.75rem',
          overflow: 'hidden',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ffffff',
          padding: '0.5rem',
        }}
        title={`Compare offers for ${p.name}`}
      >
        <img
          src={p.imageUrl || FALLBACK_IMAGE}
          alt={p.name}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          onError={(e: any) => {
            e.target.src = FALLBACK_IMAGE;
          }}
        />

        {discount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '6px',
              left: '6px',
              backgroundColor: '#15803d',
              color: '#ffffff',
              fontSize: '0.68rem',
              fontWeight: 800,
              padding: '0.2rem 0.45rem',
              borderRadius: 'var(--radius-sm)',
              letterSpacing: '0.02em',
            }}
          >
            {discount}% OFF
          </span>
        )}

        {count > 0 && (
          <span
            className="badge badge-amber"
            style={{
              position: 'absolute',
              top: '6px',
              right: '6px',
              fontSize: '0.65rem',
              padding: '0.18rem 0.5rem',
            }}
          >
            {count} {count === 1 ? 'Shop' : 'Shops'}
          </span>
        )}
      </Link>

      <Link to={compareUrl} style={{ textDecoration: 'none', display: 'block' }}>
        <div
          style={{
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.03em',
          }}
        >
          {p.brand} • {p.packageSize} {p.unit}
        </div>

        <h3
          className="line-clamp-2"
          style={{
            fontSize: '0.92rem',
            fontWeight: 700,
            margin: '0.28rem 0 0.45rem',
            minHeight: '2.45rem',
            lineHeight: 1.32,
            color: 'var(--text-main)',
          }}
        >
          {p.name}
        </h3>
      </Link>

      {item.variants && item.variants.length > 1 && (
        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
          {item.variants.slice(0, 3).map(v => (
            <span
              key={v.id}
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                padding: '0.15rem 0.45rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: v.id === item.bestPriceVariantId ? 'var(--primary-light)' : 'var(--bg-subtle)',
                color: v.id === item.bestPriceVariantId ? 'var(--primary)' : 'var(--text-muted)',
                border: `1px solid ${v.id === item.bestPriceVariantId ? '#a7f3d0' : 'var(--border)'}`,
              }}
            >
              {v.label}
            </span>
          ))}
          {item.variants.length > 3 && (
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              +{item.variants.length - 3}
            </span>
          )}
        </div>
      )}

      <div style={{ marginTop: 'auto', paddingTop: '0.65rem', borderTop: '1px solid var(--border)' }}>
        <div style={{ marginBottom: '0.7rem' }}>
          {item.lowestPrice ? (
            <>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.45rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  ₹{item.lowestPrice}
                </span>
                {hasMrpDiscount && (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-light)', textDecoration: 'line-through' }}>
                    ₹{item.bestOfferMrp}
                  </span>
                )}
              </div>
              {item.bestPriceShopName && (
                <div
                  style={{
                    fontSize: '0.72rem',
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    marginTop: '0.15rem',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  <MapPin size={11} color="var(--primary)" style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    Best at <strong>{item.bestPriceShopName}</strong>
                    {item.nearestDistanceKm != null ? ` • ${item.nearestDistanceKm} km` : ''}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', padding: '0.35rem 0' }}>
              No local sellers in radius
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.45rem' }}>
          {item.bestPriceListingId && item.inStock ? (
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={adding}
              className="btn btn-primary btn-sm"
              style={{
                flex: 1,
                fontSize: '0.78rem',
                padding: '0.5rem 0.55rem',
                backgroundColor: added ? '#15803d' : undefined,
              }}
            >
              {added ? <Check size={14} /> : <ShoppingBag size={14} />}
              {adding ? '...' : added ? 'Added' : 'Add'}
            </button>
          ) : null}

          <Link
            to={`/compare/${p.id}`}
            className={`btn btn-sm ${item.bestPriceListingId && item.inStock ? 'btn-outline' : 'btn-primary'}`}
            style={{
              flex: item.bestPriceListingId && item.inStock ? 1 : 1,
              fontSize: '0.78rem',
              padding: '0.5rem 0.55rem',
            }}
          >
            <Scale size={14} />
            {count > 1 ? `Compare (${count})` : 'View Offers'}
          </Link>
        </div>
      </div>
    </div>
  );
};
