import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Store, User as UserIcon, Mail, Lock, Phone } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<'CUSTOMER' | 'SELLER'>('CUSTOMER');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role,
      });
      if (role === 'SELLER') {
        navigate('/seller/dashboard');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container fade-in" style={{ padding: 'clamp(1.5rem, 4vw, 3rem) 1rem', display: 'flex', justifyContent: 'center' }}>
      <div className="card" style={{ width: '100%', maxWidth: '480px', padding: 'clamp(1.25rem, 4vw, 2rem)' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Create Your Account</h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Join the neighborhood marketplace as a Customer or Local Store Owner
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.5rem', backgroundColor: 'var(--bg-subtle)', padding: '0.25rem', borderRadius: 'var(--radius-md)' }}>
          <button
            type="button"
            onClick={() => setRole('CUSTOMER')}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
              padding: '0.6rem', border: 'none', borderRadius: 'var(--radius-sm)',
              cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem',
              backgroundColor: role === 'CUSTOMER' ? '#ffffff' : 'transparent',
              color: role === 'CUSTOMER' ? 'var(--primary)' : 'var(--text-muted)',
              boxShadow: role === 'CUSTOMER' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <UserIcon size={16} /> Customer
          </button>
          <button
            type="button"
            onClick={() => setRole('SELLER')}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
              padding: '0.6rem', border: 'none', borderRadius: 'var(--radius-sm)',
              cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem',
              backgroundColor: role === 'SELLER' ? '#ffffff' : 'transparent',
              color: role === 'SELLER' ? 'var(--primary)' : 'var(--text-muted)',
              boxShadow: role === 'SELLER' ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <Store size={16} /> Local Shop Owner
          </button>
        </div>

        {role === 'SELLER' && (
          <div style={{
            backgroundColor: 'var(--accent-amber-light)', border: '1px solid #fcd34d',
            padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-md)',
            fontSize: '0.75rem', color: '#92400e', marginBottom: '1.25rem'
          }}>
            ℹ️ As a shopkeeper, you will set up your shop profile and submit it for admin verification before listing products publicly.
          </div>
        )}

        {error && (
          <div style={{
            backgroundColor: '#fee2e2', color: '#991b1b', padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: 600
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Full Name / Owner Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              required
              style={{
                width: '100%', padding: '0.65rem 0.85rem',
                borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: '0.9rem'
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                style={{
                  width: '100%', padding: '0.65rem 0.85rem 0.65rem 2.25rem',
                  borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: '0.9rem'
                }}
              />
              <Mail size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Mobile Phone
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="9876543210"
                style={{
                  width: '100%', padding: '0.65rem 0.85rem 0.65rem 2.25rem',
                  borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: '0.9rem'
                }}
              />
              <Phone size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Password (min. 6 characters)
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                style={{
                  width: '100%', padding: '0.65rem 0.85rem 0.65rem 2.25rem',
                  borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: '0.9rem'
                }}
              />
              <Lock size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.75rem', fontSize: '0.95rem' }}
          >
            {submitting ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};
