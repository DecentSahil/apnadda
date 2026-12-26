import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Order } from '../types';
import { Package, ArrowRight } from 'lucide-react';

export const OrderHistoryPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    api.orders.getCustomerOrders()
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user, authLoading, navigate]);

  if (authLoading || loading) {
    return <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>Loading your orders...</div>;
  }

  return (
    <div className="container fade-in" style={{ padding: '2rem 1rem', maxWidth: '800px' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Your Orders</h1>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Track incoming deliveries from neighborhood shops and past order history.
      </p>

      {orders.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <Package size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3>No past orders found</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1.5rem' }}>
            Browse local products and compare shop prices to place your first order.
          </p>
          <Link to="/" className="btn btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {orders.map(order => {
            const allItems = order.fulfillmentGroups.flatMap(g => g.items || []);
            const firstItemName = allItems[0]?.productName;
            const extraCount = allItems.length > 1 ? allItems.length - 1 : 0;
            return (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="card"
                style={{ padding: '1.25rem', display: 'block', textDecoration: 'none', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>#{order.orderNumber}</h3>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                      <span className={`badge ${order.overallStatus === 'DELIVERED' ? 'badge-green' : order.overallStatus === 'CANCELLED' ? 'badge-red' : 'badge-amber'}`}>
                        {order.overallStatus}
                      </span>
                      <span className={`badge ${order.paymentStatus === 'COMPLETED' ? 'badge-green' : order.paymentStatus === 'FAILED' ? 'badge-red' : 'badge-gray'}`}>
                        Pay: {order.paymentStatus}
                      </span>
                    </div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.35rem' }}>
                      ₹{order.grandTotal}
                    </div>
                  </div>
                </div>

                {firstItemName && (
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.3rem' }}>
                    {firstItemName}{extraCount > 0 ? ` + ${extraCount} more ${extraCount === 1 ? 'item' : 'items'}` : ''}
                  </div>
                )}

                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  {order.fulfillmentGroups.length} store fulfillment {order.fulfillmentGroups.length === 1 ? 'package' : 'packages'} • {order.deliveryAddress?.streetAddress}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <span className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    View Full Tracking Details <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
