import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Trash2, Plus, Minus, ArrowRight, Store, AlertCircle, ShoppingBag, Truck } from 'lucide-react';

export const CartPage: React.FC = () => {
  const { cart, loading, updateQuantity, removeItem } = useCart();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleUpdateQty = async (itemId: string, nextQty: number) => {
    try {
      await updateQuantity(itemId, nextQty);
    } catch (err: any) {
      showToast(err.message || 'Failed to update quantity', 'error');
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      await removeItem(itemId);
    } catch (err: any) {
      showToast(err.message || 'Failed to remove item', 'error');
    }
  };

  if (authLoading || loading) {
    return <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>Loading cart...</div>;
  }

  if (!user) {
    return (
      <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '440px', margin: '0 auto', padding: '2.5rem' }}>
          <ShoppingBag size={48} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ marginBottom: '0.5rem' }}>Please sign in to view your cart</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Your cart is securely stored with your account.
          </p>
          <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
            Sign In to Continue
          </Link>
        </div>
      </div>
    );
  }

  if (!cart || cart.sellerGroups.length === 0) {
    return (
      <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '480px', margin: '0 auto', padding: '3rem' }}>
          <ShoppingBag size={52} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ marginBottom: '0.5rem' }}>Your Cart is Empty</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Discover neighborhood shops and compare live prices on daily essentials.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const hasUnmetMinOrder = cart.sellerGroups.some(g => !g.meetsMinOrder);

  return (
    <div className="container fade-in" style={{ padding: '2rem 1rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Your Shopping Cart</h1>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Items are grouped by neighborhood seller for transparent local fulfillment.
      </p>

      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        
        <div style={{ flex: '1 1 340px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%' }}>
          {cart.sellerGroups.map(group => (
            <div key={group.shopId} className="card" style={{ padding: '1.25rem', border: '1.5px solid var(--border)' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)', flexWrap: 'wrap', gap: '0.5rem' }}>
                <Link to={`/shops/${group.shopId}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
                  <Store size={18} color="var(--primary)" />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>{group.shopName}</h3>
                </Link>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Delivery: <strong style={{ color: group.deliveryFee === 0 ? '#15803d' : 'inherit' }}>{group.deliveryFee > 0 ? `₹${group.deliveryFee}` : 'FREE'}</strong>
                </div>
              </div>

              {group.deliveryFee > 0 && group.freeDeliveryThreshold && group.freeDeliveryThreshold > group.groupSubtotal && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  backgroundColor: 'var(--primary-light)', color: '#065f46',
                  padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)',
                  fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.85rem'
                }}>
                  <Truck size={15} style={{ flexShrink: 0 }} />
                  <span>
                    Add ₹{(group.freeDeliveryThreshold - group.groupSubtotal).toFixed(2)} more from {group.shopName} for <strong>FREE delivery</strong>!
                  </span>
                </div>
              )}

              {!group.meetsMinOrder && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  backgroundColor: '#fee2e2', color: '#991b1b',
                  padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)',
                  fontSize: '0.78rem', fontWeight: 600, marginBottom: '1rem'
                }}>
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>
                    Min order: ₹{group.minOrderAmount}. (Add ₹{(group.minOrderAmount - group.groupSubtotal).toFixed(2)} more)
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {group.items.map(item => {
                  const compareUrl = item.variantId
                    ? `/compare/${item.canonicalProductId}?variantId=${item.variantId}`
                    : `/compare/${item.canonicalProductId}`;
                  return (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: '1 1 180px', minWidth: 0 }}>
                      <Link to={compareUrl} style={{ flexShrink: 0 }}>
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          style={{ width: '52px', height: '52px', objectFit: 'contain', borderRadius: 'var(--radius-sm)', backgroundColor: '#fff', border: '1px solid var(--border)' }}
                          onError={(e: any) => { e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100'; }}
                        />
                      </Link>
                      <div style={{ minWidth: 0 }}>
                        <Link to={compareUrl} style={{ textDecoration: 'none' }}>
                          <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.productName}
                          </h4>
                        </Link>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {item.brand} • {item.packageSize} {item.unit} • ₹{item.unitPrice}
                        </div>
                        {!item.inStock ? (
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#b91c1c' }}>Out of stock</span>
                        ) : item.availableStock <= 5 ? (
                          <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#b45309' }}>Only {item.availableStock} left</span>
                        ) : null}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: 'auto' }}>
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                        <button
                          aria-label={`Decrease quantity of ${item.productName}`}
                          disabled={item.quantity <= 1}
                          onClick={() => handleUpdateQty(item.id, item.quantity - 1)}
                          style={{
                            background: 'none', border: 'none', padding: '0.35rem 0.6rem',
                            cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer',
                            opacity: item.quantity <= 1 ? 0.4 : 1
                          }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ padding: '0 0.4rem', fontSize: '0.85rem', fontWeight: 700 }}>
                          {item.quantity}
                        </span>
                        <button
                          aria-label={`Increase quantity of ${item.productName}`}
                          onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.availableStock}
                          style={{
                            background: 'none', border: 'none', padding: '0.35rem 0.6rem',
                            cursor: item.quantity >= item.availableStock ? 'not-allowed' : 'pointer',
                            opacity: item.quantity >= item.availableStock ? 0.4 : 1
                          }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <div style={{ fontSize: '0.95rem', fontWeight: 800, minWidth: '55px', textAlign: 'right' }}>
                        ₹{item.subtotal}
                      </div>

                      <button
                        aria-label={`Remove ${item.productName} from cart`}
                        onClick={() => handleRemoveItem(item.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', padding: '0.3rem' }}
                        title="Remove Item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );})}
              </div>

              <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Store Subtotal:</span>
                <span style={{ fontWeight: 800 }}>₹{group.groupTotal}</span>
              </div>

            </div>
          ))}
        </div>

        <div className="sticky-summary" style={{ flex: '1 1 280px', width: '100%', maxWidth: '360px' }}>
          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Order Summary</h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.65rem', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Items Total ({cart.totalItemCount}):</span>
              <span>₹{cart.totalItemsPrice}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.65rem', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Total Delivery Fees:</span>
              <span style={{ color: cart.totalDeliveryFees === 0 ? '#15803d' : 'inherit' }}>
                {cart.totalDeliveryFees === 0 ? 'FREE' : `₹${cart.totalDeliveryFees}`}
              </span>
            </div>

            <div style={{
              margin: '1rem 0', paddingTop: '1rem', borderTop: '2px dashed var(--border)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'
            }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>Grand Payable:</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>
                ₹{cart.grandTotal}
              </span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              disabled={hasUnmetMinOrder}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.85rem' }}
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>

            {hasUnmetMinOrder && (
              <p style={{ fontSize: '0.75rem', color: '#b91c1c', textAlign: 'center', marginTop: '0.5rem' }}>
                Please meet minimum order requirements for all shops before checkout.
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
