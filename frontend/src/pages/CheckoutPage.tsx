import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { Address, Order, PaymentTransaction } from '../types';
import { PaymentGatewayModal } from '../components/PaymentGatewayModal';
import { MapPin, Plus, Check, ShieldCheck, ArrowLeft } from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const { cart, refreshCart } = useCart();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'CASH_ON_DELIVERY' | 'ONLINE_SIMULATED'>('CASH_ON_DELIVERY');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);
  const [pendingTx, setPendingTx] = useState<PaymentTransaction | null>(null);

  const [showAddAddr, setShowAddAddr] = useState(false);
  const [newRecipient, setNewRecipient] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newLocality, setNewLocality] = useState('');
  const [newCity, setNewCity] = useState('New Delhi');
  const [newState, setNewState] = useState('Delhi');
  const [newPostalCode, setNewPostalCode] = useState('110001');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    const loadAddresses = async () => {
      try {
        const list = await api.users.getAddresses();
        setAddresses(list || []);
        if (list && list.length > 0) {
          const def = list.find(a => a.defaultAddress) || list[0];
          setSelectedAddressId(def.id || null);
        } else {
          setShowAddAddr(true);
        }
      } catch (err) {
        console.error('Failed to load addresses:', err);
      }
    };
    loadAddresses();
  }, [user, authLoading, navigate]);

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const added = await api.users.addAddress({
        recipientName: newRecipient.trim(),
        phone: newPhone.trim(),
        streetAddress: newStreet.trim(),
        locality: newLocality.trim(),
        city: newCity.trim(),
        state: newState.trim(),
        postalCode: newPostalCode.trim(),
        defaultAddress: true,
      });
      setAddresses(prev => [...prev, added]);
      setSelectedAddressId(added.id || null);
      setShowAddAddr(false);
    } catch (err: any) {
      showToast(err.message || 'Failed to save address', 'error');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setError('Please select or add a delivery address.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const order = await api.orders.checkout({
        addressId: selectedAddressId,
        paymentMethod,
      });
      await refreshCart();

      if (paymentMethod === 'ONLINE_SIMULATED') {
        try {
          const tx = await api.payments.initiate(order.id, order.grandTotal, 'ONLINE_SIMULATED');
          setPendingOrder(order);
          setPendingTx(tx);
          return;
        } catch (payErr) {
          console.error('Failed to initiate online payment:', payErr);
          navigate(`/orders/${order.id}?success=true`);
          return;
        }
      }

      api.payments.initiate(order.id, order.grandTotal, 'CASH_ON_DELIVERY').catch(() => {});
      navigate(`/orders/${order.id}?success=true`);
    } catch (err: any) {
      setError(err.message || 'Checkout failed. Please revalidate stock and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if ((!cart || cart.sellerGroups.length === 0) && !(pendingOrder && pendingTx)) {
    return (
      <div className="container" style={{ padding: '3rem 1rem', textAlign: 'center' }}>
        <h3>Your cart is empty</h3>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Marketplace</Link>
      </div>
    );
  }

  return (
    <div className="container fade-in" style={{ padding: '2rem 1rem' }}>
      
      <Link to="/cart" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
        <ArrowLeft size={16} /> Back to Cart
      </Link>

      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Checkout & Place Order</h1>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Review your delivery destination and confirm local fulfillment.
      </p>

      {error && (
        <div style={{
          backgroundColor: '#fee2e2', color: '#991b1b', padding: '0.85rem 1.25rem',
          borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.9rem', fontWeight: 600
        }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        
        <div style={{ flex: '1 1 300px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
          
          <div className="card" style={{ padding: 'clamp(1rem, 3vw, 1.5rem)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={20} color="var(--primary)" />
                <h3 style={{ fontSize: '1.15rem' }}>1. Delivery Address</h3>
              </div>
              {!showAddAddr && (
                <button
                  onClick={() => setShowAddAddr(true)}
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                >
                  <Plus size={14} /> Add New Address
                </button>
              )}
            </div>

            {!showAddAddr && addresses.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                {addresses.map(addr => (
                  <div
                    key={addr.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedAddressId(addr.id || null)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedAddressId(addr.id || null);
                      }
                    }}
                    style={{
                      border: selectedAddressId === addr.id ? '2px solid var(--primary)' : '1px solid var(--border)',
                      backgroundColor: selectedAddressId === addr.id ? 'var(--primary-light)' : '#ffffff',
                      borderRadius: 'var(--radius-md)', padding: '1rem', cursor: 'pointer',
                      position: 'relative'
                    }}
                  >
                    {selectedAddressId === addr.id && (
                      <span style={{ position: 'absolute', top: '8px', right: '8px', color: 'var(--primary)' }}>
                        <Check size={18} />
                      </span>
                    )}
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{addr.recipientName}</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.3rem 0' }}>
                      {addr.streetAddress}, {addr.locality}, {addr.city} - {addr.postalCode}
                    </p>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-main)', fontWeight: 600 }}>
                      Phone: {addr.phone}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {showAddAddr && (
              <form onSubmit={handleCreateAddress} style={{ backgroundColor: 'var(--bg-subtle)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <h4 style={{ fontSize: '0.95rem', marginBottom: '0.85rem' }}>Add New Delivery Address</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <input
                    type="text"
                    placeholder="Recipient Name"
                    value={newRecipient}
                    onChange={e => setNewRecipient(e.target.value)}
                    required
                    style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                  />
                  <input
                    type="text"
                    placeholder="Contact Phone Number"
                    value={newPhone}
                    onChange={e => setNewPhone(e.target.value)}
                    required
                    style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                  />
                </div>
                <div style={{ marginBottom: '0.75rem' }}>
                  <input
                    type="text"
                    placeholder="House / Flat / Street Address"
                    value={newStreet}
                    onChange={e => setNewStreet(e.target.value)}
                    required
                    style={{ width: '100%', padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
                  <input
                    type="text"
                    placeholder="Locality"
                    value={newLocality}
                    onChange={e => setNewLocality(e.target.value)}
                    style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={newCity}
                    onChange={e => setNewCity(e.target.value)}
                    required
                    style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                  />
                  <input
                    type="text"
                    placeholder="State"
                    value={newState}
                    onChange={e => setNewState(e.target.value)}
                    required
                    style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                  />
                  <input
                    type="text"
                    placeholder="PIN Code"
                    value={newPostalCode}
                    onChange={e => setNewPostalCode(e.target.value)}
                    required
                    style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button type="submit" className="btn btn-primary btn-sm">Save & Use</button>
                  {addresses.length > 0 && (
                    <button type="button" onClick={() => setShowAddAddr(false)} className="btn btn-secondary btn-sm">Cancel</button>
                  )}
                </div>
              </form>
            )}

          </div>

          <div className="card" style={{ padding: 'clamp(1rem, 3vw, 1.5rem)' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>2. Payment Selection</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <label style={{
                display: 'flex', alignItems: 'center', gap: '0.85rem',
                padding: '1rem', borderRadius: 'var(--radius-md)',
                border: paymentMethod === 'CASH_ON_DELIVERY' ? '2px solid var(--primary)' : '1px solid var(--border)',
                backgroundColor: paymentMethod === 'CASH_ON_DELIVERY' ? 'var(--primary-light)' : '#ffffff',
                cursor: 'pointer'
              }}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'CASH_ON_DELIVERY'}
                  onChange={() => setPaymentMethod('CASH_ON_DELIVERY')}
                />
                <div>
                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Cash on Delivery (COD)</span>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pay directly to the local shopkeeper or delivery partner.</p>
                </div>
              </label>

              <label style={{
                display: 'flex', alignItems: 'center', gap: '0.85rem',
                padding: '1rem', borderRadius: 'var(--radius-md)',
                border: paymentMethod === 'ONLINE_SIMULATED' ? '2px solid var(--primary)' : '1px solid var(--border)',
                backgroundColor: paymentMethod === 'ONLINE_SIMULATED' ? 'var(--primary-light)' : '#ffffff',
                cursor: 'pointer'
              }}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'ONLINE_SIMULATED'}
                  onChange={() => setPaymentMethod('ONLINE_SIMULATED')}
                />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Online Payment Gateway</span>
                    <span className="badge badge-amber" style={{ fontSize: '0.65rem' }}>Simulated Dev Mode</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Simulate UPI / NetBanking / Cards for test environment.</p>
                </div>
              </label>
            </div>
          </div>

        </div>

        <div style={{ flex: '1 1 280px', maxWidth: '380px', width: '100%' }}>
          <div className="card" style={{ padding: 'clamp(1rem, 3vw, 1.5rem)' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Final Breakdown</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Seller Groups:</span>
                <span style={{ fontWeight: 600 }}>{cart.sellerGroups.length} Stores</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Total Items:</span>
                <span style={{ fontWeight: 600 }}>{cart.totalItemCount} Units</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Items Subtotal:</span>
                <span>₹{cart.totalItemsPrice}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Delivery Charges:</span>
                <span>₹{cart.totalDeliveryFees}</span>
              </div>
            </div>

            <div style={{
              paddingTop: '1rem', borderTop: '2px dashed var(--border)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
              marginBottom: '1.5rem'
            }}>
              <span style={{ fontSize: '1.05rem', fontWeight: 700 }}>Total Payable:</span>
              <span style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--primary)' }}>
                ₹{cart.grandTotal}
              </span>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={submitting || !selectedAddressId}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.85rem', fontSize: '0.95rem' }}
            >
              {submitting ? 'Placing Orders...' : 'Confirm & Place Order'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <ShieldCheck size={14} color="var(--primary)" />
              <span>Direct fulfillment from local shops</span>
            </div>
          </div>
        </div>

      </div>

      {pendingOrder && pendingTx && (
        <PaymentGatewayModal
          orderId={pendingOrder.id}
          orderNumber={pendingOrder.orderNumber}
          amount={pendingOrder.grandTotal}
          transaction={pendingTx}
          onSuccess={() => {
            const targetId = pendingOrder.id;
            setPendingOrder(null);
            setPendingTx(null);
            navigate(`/orders/${targetId}?success=true`);
          }}
          onClose={() => {
            const targetId = pendingOrder.id;
            setPendingOrder(null);
            setPendingTx(null);
            navigate(`/orders/${targetId}`);
          }}
        />
      )}
    </div>
  );
};
