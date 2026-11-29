import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, Store, Award } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer style={{ backgroundColor: '#ffffff', borderTop: '1px solid var(--border)', marginTop: '3rem', padding: '2.5rem 0 1.5rem' }}>
      <div className="container">
        
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.25rem', paddingBottom: '2rem', borderBottom: '1px solid var(--border)',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <div style={{ padding: '0.55rem', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-md)', flexShrink: 0 }}>
              <Store size={22} color="var(--primary)" />
            </div>
            <div>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.15rem' }}>Local Neighborhood Shops</h4>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Support verified Kirana and local stores in your vicinity.</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <div style={{ padding: '0.55rem', backgroundColor: 'var(--accent-amber-light)', borderRadius: 'var(--radius-md)', flexShrink: 0 }}>
              <Award size={22} color="var(--accent-amber)" />
            </div>
            <div>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.15rem' }}>Live Price Comparison</h4>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Instantly discover lowest product price and lowest delivery cost.</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <div style={{ padding: '0.55rem', backgroundColor: 'var(--accent-blue-light)', borderRadius: 'var(--radius-md)', flexShrink: 0 }}>
              <Truck size={22} color="var(--accent-blue)" />
            </div>
            <div>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.15rem' }}>Fast Hyperlocal Delivery</h4>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Direct from store counter to your doorstep within 1-2 hours.</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <div style={{ padding: '0.55rem', backgroundColor: '#f3e8ff', borderRadius: 'var(--radius-md)', flexShrink: 0 }}>
              <ShieldCheck size={22} color="var(--accent-purple)" />
            </div>
            <div>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.15rem' }}>Transparent Pricing</h4>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Exact delivery fees shown upfront. No hidden marketplace surcharges.</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <Link to="/" style={{ textDecoration: 'none' }}>
              <BrandLogo size="md" />
            </Link>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
              Hyperlocal Multi-Vendor Marketplace Ecosystem • Built for Indian Local Commerce
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.82rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
            <Link to="/seller/dashboard">Become a Seller</Link>
            <Link to="/search">Compare Prices</Link>
            <Link to="/admin/dashboard">Admin Portal</Link>
          </div>
        </div>

        <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '1.5rem' }}>
          © {new Date().getFullYear()} locaLift Marketplace. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
