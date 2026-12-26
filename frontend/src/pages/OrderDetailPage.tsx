import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Order, PaymentTransaction } from '../types';
import { PaymentGatewayModal } from '../components/PaymentGatewayModal';
import { CheckCircle2, Store, Truck, Clock, ArrowLeft, CreditCard, X } from 'lucide-react';

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isNewOrder = searchParams.get('success') === 'true';
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [payment, setPayment] = useState<PaymentTransaction | null>(null);
  const [showPayModal, setShowPayModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('Customer requested cancellation');
  const [initiatingPay, setInitiatingPay] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadOrderAndPayment = async (orderId: string) => {
    try {
      const ord = await api.orders.getOrderById(orderId);
      setOrder(ord);
      const tx = await api.payments.getByOrderId(orderId).catch(() => null);
      setPayment(tx);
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
    if (!id) return;
    loadOrderAndPayment(id);
  }, [id, user, authLoading, navigate]);

  const handleOpenPayment = async () => {
    if (!order) return;
    if (payment) {
      setShowPayModal(true);
      return;
    }
    setInitiatingPay(true);
    try {
      const tx = await api.payments.initiate(order.id, order.grandTotal, order.paymentMethod);
      setPayment(tx);
      setShowPayModal(true);
    } catch (err: any) {
      showToast(err.message || 'Unable to initiate payment', 'error');
    } finally {
      setInitiatingPay(false);
    }
  };

  const handleCancelOrder = () => {
    if (!order) return;
    setCancelReason('Customer requested cancellation');
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || !cancelReason.trim()) return;
    setCancelling(true);
    try {
      const updated = await api.orders.cancelOrder(order.id, cancelReason.trim());
      setOrder(updated);
      setShowCancelModal(false);
      showToast('Order cancelled successfully.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Unable to cancel order', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>Loading order details...</div>;
  }

  if (!order) {
    return (
      <div className="container" style={{ padding: '3rem 1rem', textAlign: 'center' }}>
        <h3>Order not found</h3>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>Return Home</Link>
      </div>
    );
  }

  return (
    <div className="container fade-in" style={{ padding: '2rem 1rem', maxWidth: '800px' }}>
      
      <Link to="/orders" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
        <ArrowLeft size={16} /> All Orders
      </Link>

      {isNewOrder && (
        <div style={{
          backgroundColor: '#dcfce7', border: '1.5px solid #86efac', borderRadius: 'var(--radius-lg)',
          padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '2rem'
        }}>
          <CheckCircle2 size={36} color="#15803d" />
          <div>
            <h2 style={{ fontSize: '1.25rem', color: '#15803d', fontWeight: 800 }}>Order Placed Successfully!</h2>
            <p style={{ fontSize: '0.85rem', color: '#166534', margin: '0.2rem 0 0' }}>
              Your order #{order.orderNumber} has been received and routed to the respective neighborhood shops.
            </p>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Order Reference</span>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800 }}>{order.orderNumber}</h1>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Placed on {new Date(order.createdAt).toLocaleString()}
            </span>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span className={`badge ${order.overallStatus === 'DELIVERED' ? 'badge-green' : order.overallStatus === 'CANCELLED' ? 'badge-red' : 'badge-amber'}`}>
              Status: {order.overallStatus}
            </span>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.4rem' }}>
              ₹{order.grandTotal}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {order.paymentMethod === 'CASH_ON_DELIVERY' ? 'Cash on Delivery' : 'Online Payment'}
            </div>
          </div>
        </div>

        <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', fontSize: '0.85rem' }}>
          <strong>Deliver to: </strong>
          <span style={{ color: 'var(--text-muted)' }}>
            {order.deliveryAddress?.recipientName} • {order.deliveryAddress?.streetAddress} (Phone: {order.deliveryAddress?.phone})
          </span>
        </div>

        <div style={{
          marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.85rem' }}>
            <CreditCard size={16} color="var(--primary)" />
            <strong>Payment:</strong>
            <span className={`badge ${order.paymentStatus === 'COMPLETED' ? 'badge-green' : order.paymentStatus === 'FAILED' ? 'badge-red' : 'badge-amber'}`}>
              {order.paymentStatus}
            </span>
            {payment?.transactionReference && (
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Ref: {payment.transactionReference}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            {order.paymentMethod === 'ONLINE_SIMULATED' && order.paymentStatus !== 'COMPLETED' && order.overallStatus !== 'CANCELLED' && (
              <button
                type="button"
                onClick={handleOpenPayment}
                disabled={initiatingPay}
                className="btn btn-primary btn-sm"
              >
                {initiatingPay ? 'Initiating...' : order.paymentStatus === 'FAILED' ? 'Retry Payment' : 'Pay Now'}
              </button>
            )}

            {(order.overallStatus === 'PENDING' || order.overallStatus === 'CONFIRMED') && (
              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="btn btn-secondary btn-sm"
                style={{ color: '#b91c1c' }}
              >
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </div>
        </div>

        <div style={{
          marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px dashed var(--border)',
          display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem',
          fontSize: '0.82rem', color: 'var(--text-muted)'
        }}>
          <span>Items Total: <strong>₹{order.totalItemsAmount}</strong></span>
          <span>Delivery Total: <strong>{order.totalDeliveryAmount > 0 ? `₹${order.totalDeliveryAmount}` : 'FREE'}</strong></span>
          <span>Grand Total: <strong style={{ color: 'var(--text-main)' }}>₹{order.grandTotal}</strong></span>
        </div>

        {order.overallStatus === 'CANCELLED' && order.cancellationReason && (
          <div style={{
            marginTop: '0.85rem', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)',
            backgroundColor: '#fee2e2', color: '#991b1b', fontSize: '0.8rem', fontWeight: 600
          }}>
            Cancellation Reason: {order.cancellationReason}
          </div>
        )}
      </div>

      <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Store Fulfillment Packages</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {order.fulfillmentGroups.map((group, idx) => (
          <div key={group.id} className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem', paddingBottom: '0.65rem', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Store size={18} color="var(--primary)" />
                  <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Package {idx + 1}: {group.shopName}</h3>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Truck size={12} /> {group.fulfillmentType === 'PICKUP' ? 'Store Pickup' : 'Home Delivery'}
                  </span>
                  {group.estimatedDeliveryTime && group.status !== 'DELIVERED' && group.status !== 'CANCELLED' && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Clock size={12} /> Est: {new Date(group.estimatedDeliveryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
              </div>
              <span className={`badge ${group.status === 'DELIVERED' ? 'badge-green' : group.status === 'CANCELLED' ? 'badge-red' : 'badge-amber'}`}>
                {group.status}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
              {group.items.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    <img
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100'}
                      alt={item.productName}
                      style={{ width: '44px', height: '44px', objectFit: 'contain', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', backgroundColor: '#fff', flexShrink: 0 }}
                      onError={(e: any) => { e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100'; }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.productName}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        ₹{item.unitPriceSnapshot} × {item.quantity} ({item.packageSize} {item.unit})
                      </div>
                    </div>
                  </div>
                  <span style={{ fontWeight: 700, flexShrink: 0 }}>₹{item.itemSubtotal}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', paddingTop: '0.5rem', borderTop: '1px dashed var(--border)' }}>
              <span>Delivery Fee: {group.deliveryFee > 0 ? `₹${group.deliveryFee}` : 'Free'}</span>
              <span>Package Subtotal: <strong>₹{group.groupTotal}</strong></span>
            </div>
          </div>
        ))}
      </div>

      {showPayModal && payment && (
        <PaymentGatewayModal
          orderId={order.id}
          orderNumber={order.orderNumber}
          amount={order.grandTotal}
          transaction={payment}
          onSuccess={() => {
            setShowPayModal(false);
            loadOrderAndPayment(order.id);
          }}
          onClose={() => {
            setShowPayModal(false);
            loadOrderAndPayment(order.id);
          }}
        />
      )}

      {showCancelModal && order && createPortal(
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCancelModal(false);
          }}
        >
          <div className="card fade-in modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Cancel Order #{order.orderNumber}</h3>
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleConfirmCancel}>
              <label className="form-label">Reason for cancelling *</label>
              <textarea
                className="form-control"
                rows={3}
                value={cancelReason}
                onChange={e => setCancelReason(e.target.value)}
                required
                style={{ marginBottom: '1rem' }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" onClick={() => setShowCancelModal(false)} className="btn btn-secondary btn-sm">
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={cancelling}
                  className="btn btn-sm"
                  style={{ backgroundColor: '#b91c1c', color: '#fff' }}
                >
                  {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
};
