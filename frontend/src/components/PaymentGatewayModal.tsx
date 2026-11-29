import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../services/api';
import { PaymentTransaction } from '../types';
import { CreditCard, Smartphone, Landmark, ShieldCheck, X, CheckCircle2, AlertCircle } from 'lucide-react';

interface PaymentGatewayModalProps {
  orderId: number;
  orderNumber: string;
  amount: number;
  transaction: PaymentTransaction;
  onSuccess: (updatedTx: PaymentTransaction) => void;
  onClose: () => void;
}

export const PaymentGatewayModal: React.FC<PaymentGatewayModalProps> = ({
  orderId,
  orderNumber,
  amount,
  transaction,
  onSuccess,
  onClose,
}) => {
  const [channel, setChannel] = useState<'UPI' | 'CARD' | 'NETBANKING'>('UPI');
  const [upiId, setUpiId] = useState('customer@upi');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('123');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleConfirm = async (succeed: boolean) => {
    setProcessing(true);
    setErrorMsg(null);
    try {
      const updatedTx = await api.payments.confirm(transaction.transactionReference, succeed);
      await api.orders.updatePaymentStatus(orderId, succeed ? 'COMPLETED' : 'FAILED');
      if (succeed) {
        onSuccess(updatedTx);
      } else {
        setErrorMsg('Payment was declined by the gateway. You can retry below.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Payment processing failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !processing) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        backgroundColor: 'rgba(15, 23, 42, 0.7)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        className="card fade-in"
        style={{
          width: '100%',
          maxWidth: '460px',
          maxHeight: '92vh',
          overflowY: 'auto',
          padding: 'clamp(1.15rem, 3vw, 1.75rem)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <ShieldCheck size={20} color="var(--primary)" />
              <h3 style={{ fontSize: '1.15rem', margin: 0 }}>locaLift Secure Pay</h3>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Order {orderNumber} • Ref: {transaction.transactionReference}
            </div>
          </div>
          <button
            type="button"
            disabled={processing}
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        <div
          style={{
            backgroundColor: 'var(--primary-light)',
            border: '1px solid #a7f3d0',
            borderRadius: 'var(--radius-md)',
            padding: '0.85rem 1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.25rem',
          }}
        >
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#065f46' }}>Amount Payable</span>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)' }}>₹{amount}</span>
        </div>

        {errorMsg && (
          <div
            style={{
              backgroundColor: '#fee2e2',
              color: '#991b1b',
              padding: '0.75rem 0.9rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.82rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              marginBottom: '1rem',
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <button
            type="button"
            onClick={() => setChannel('UPI')}
            style={{
              padding: '0.65rem 0.5rem',
              borderRadius: 'var(--radius-md)',
              border: channel === 'UPI' ? '2px solid var(--primary)' : '1px solid var(--border)',
              backgroundColor: channel === 'UPI' ? 'var(--primary-light)' : '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.25rem',
              fontSize: '0.78rem',
              fontWeight: 700,
              color: channel === 'UPI' ? 'var(--primary)' : 'var(--text-main)',
            }}
          >
            <Smartphone size={18} />
            UPI / QR
          </button>

          <button
            type="button"
            onClick={() => setChannel('CARD')}
            style={{
              padding: '0.65rem 0.5rem',
              borderRadius: 'var(--radius-md)',
              border: channel === 'CARD' ? '2px solid var(--primary)' : '1px solid var(--border)',
              backgroundColor: channel === 'CARD' ? 'var(--primary-light)' : '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.25rem',
              fontSize: '0.78rem',
              fontWeight: 700,
              color: channel === 'CARD' ? 'var(--primary)' : 'var(--text-main)',
            }}
          >
            <CreditCard size={18} />
            Card
          </button>

          <button
            type="button"
            onClick={() => setChannel('NETBANKING')}
            style={{
              padding: '0.65rem 0.5rem',
              borderRadius: 'var(--radius-md)',
              border: channel === 'NETBANKING' ? '2px solid var(--primary)' : '1px solid var(--border)',
              backgroundColor: channel === 'NETBANKING' ? 'var(--primary-light)' : '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.25rem',
              fontSize: '0.78rem',
              fontWeight: 700,
              color: channel === 'NETBANKING' ? 'var(--primary)' : 'var(--text-main)',
            }}
          >
            <Landmark size={18} />
            NetBanking
          </button>
        </div>

        {channel === 'UPI' && (
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              UPI ID / VPA
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="yourname@okaxis"
              style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
            />
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              Supports GPay, PhonePe, Paytm, and BHIM UPI (Simulated Sandbox).
            </p>
          </div>
        )}

        {channel === 'CARD' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                Card Number
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Expiry
                </label>
                <input
                  type="text"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                  CVV
                </label>
                <input
                  type="password"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
                />
              </div>
            </div>
          </div>
        )}

        {channel === 'NETBANKING' && (
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Select Bank
            </label>
            <select
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              style={{ width: '100%', padding: '0.6rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}
            >
              <option value="HDFC Bank">HDFC Bank</option>
              <option value="ICICI Bank">ICICI Bank</option>
              <option value="State Bank of India">State Bank of India</option>
              <option value="Axis Bank">Axis Bank</option>
            </select>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <button
            type="button"
            disabled={processing}
            onClick={() => handleConfirm(true)}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
          >
            <CheckCircle2 size={18} />
            {processing ? 'Processing Payment...' : `Pay ₹${amount} Now`}
          </button>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              disabled={processing}
              onClick={() => handleConfirm(false)}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, color: '#b91c1c' }}
            >
              Simulate Failure
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={onClose}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
            >
              Pay Later
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
