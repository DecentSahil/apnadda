import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useLocation } from '../context/LocationContext';
import { api } from '../services/api';
import { Category, ProductSearchHighlight } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Filter, Tag, RotateCcw, MapPin, Navigation } from 'lucide-react';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('query') || '';
  const categoryParam = searchParams.get('category') || '';
  const brandParam = searchParams.get('brand') || '';

  const { location, hasLocation, detectBrowserLocation, setLocationModalOpen } = useLocation();

  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [selectedBrand, setSelectedBrand] = useState(brandParam);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [results, setResults] = useState<ProductSearchHighlight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const performSearch = useCallback(async () => {
    if (!hasLocation) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.discovery.search({
        query: queryParam || undefined,
        category: categoryParam || undefined,
        brand: brandParam || undefined,
        lat: location.latitude || undefined,
        lng: location.longitude || undefined,
        postalCode: location.postalCode,
        radiusKm: location.radiusKm,
        size: 30,
      });
      setResults(data || []);
    } catch (err: any) {
      setError(err.message || 'Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [queryParam, categoryParam, brandParam, location, hasLocation]);

  useEffect(() => {
    setSelectedCategory(categoryParam);
    setSelectedBrand(brandParam);
    performSearch();
  }, [queryParam, categoryParam, brandParam, performSearch]);

  useEffect(() => {
    api.catalog.getCategories().then(c => setCategories(c || [])).catch(() => {});
    api.catalog.getBrands().then(b => setBrands(b || [])).catch(() => {});
  }, []);

  const updateFilters = (nextCategory: string, nextBrand: string, nextQuery: string = queryParam) => {
    const params: Record<string, string> = {};
    if (nextQuery.trim()) params.query = nextQuery.trim();
    if (nextCategory) params.category = nextCategory;
    if (nextBrand) params.brand = nextBrand;
    setSearchParams(params);
  };

  const handleCategoryClick = (catName: string) => {
    const newCat = selectedCategory === catName ? '' : catName;
    setSelectedCategory(newCat);
    updateFilters(newCat, selectedBrand);
  };

  const handleBrandChange = (brand: string) => {
    setSelectedBrand(brand);
    updateFilters(selectedCategory, brand);
  };

  const handleClearFilters = () => {
    setSelectedCategory('');
    setSelectedBrand('');
    setSearchParams({});
  };

  return (
    <div className="container fade-in" style={{ padding: '2rem 1rem' }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.35rem, 4vw, 1.75rem)', fontWeight: 800, marginBottom: '0.3rem' }}>
            {queryParam ? `Results for "${queryParam}"` : categoryParam ? categoryParam : 'All Catalog Products'}
          </h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            {loading ? 'Scanning local offers...' : `Showing ${results.length} products`} near PIN {location.postalCode} ({location.radiusKm} km radius)
          </p>
        </div>

        {(queryParam || selectedCategory || selectedBrand) && (
          <button onClick={handleClearFilters} className="btn btn-secondary btn-sm" style={{ gap: '0.35rem' }}>
            <RotateCcw size={14} /> Clear Filters
          </button>
        )}
      </div>

      <div className="hide-desktop" style={{ marginBottom: '1.25rem' }}>
        <div className="scroll-x-touch" style={{ marginBottom: '0.6rem' }}>
          <button
            onClick={() => handleCategoryClick('')}
            style={{
              padding: '0.4rem 0.85rem', borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border)', fontSize: '0.8rem',
              whiteSpace: 'nowrap', cursor: 'pointer', flexShrink: 0,
              backgroundColor: !selectedCategory ? 'var(--primary)' : '#ffffff',
              color: !selectedCategory ? '#ffffff' : 'var(--text-main)',
              fontWeight: !selectedCategory ? 700 : 500,
            }}
          >
            All Categories
          </button>
          {categories.map((c) => {
            const isSelected = selectedCategory === c.name;
            return (
              <button
                key={c.id}
                onClick={() => handleCategoryClick(c.name)}
                style={{
                  padding: '0.4rem 0.85rem', borderRadius: 'var(--radius-full)',
                  border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                  fontSize: '0.8rem', whiteSpace: 'nowrap', cursor: 'pointer', flexShrink: 0,
                  backgroundColor: isSelected ? 'var(--primary)' : '#ffffff',
                  color: isSelected ? '#ffffff' : 'var(--text-main)',
                  fontWeight: isSelected ? 700 : 500,
                }}
              >
                {c.name}
              </button>
            );
          })}
        </div>

        {brands.length > 0 && (
          <select
            value={selectedBrand}
            onChange={e => handleBrandChange(e.target.value)}
            style={{
              width: '100%', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)', fontSize: '0.85rem', backgroundColor: '#ffffff'
            }}
          >
            <option value="">All Brands</option>
            {brands.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        )}
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>

        <aside className="hide-mobile" style={{ width: '235px', flexShrink: 0 }}>
          <div className="card" style={{ padding: '1.25rem', position: 'sticky', top: '90px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
                <Filter size={18} color="var(--primary)" />
                <span>Filters</span>
              </div>
              {(selectedCategory || selectedBrand) && (
                <button
                  onClick={handleClearFilters}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Reset
                </button>
              )}
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Categories
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <button
                  onClick={() => handleCategoryClick('')}
                  style={{
                    textAlign: 'left', background: 'none', border: 'none',
                    padding: '0.35rem 0.5rem', borderRadius: 'var(--radius-sm)',
                    fontSize: '0.85rem', cursor: 'pointer',
                    backgroundColor: !selectedCategory ? 'var(--primary-light)' : 'transparent',
                    color: !selectedCategory ? 'var(--primary)' : 'var(--text-main)',
                    fontWeight: !selectedCategory ? 700 : 500,
                  }}
                >
                  All Categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => handleCategoryClick(c.name)}
                    style={{
                      textAlign: 'left', background: 'none', border: 'none',
                      padding: '0.35rem 0.5rem', borderRadius: 'var(--radius-sm)',
                      fontSize: '0.85rem', cursor: 'pointer',
                      backgroundColor: selectedCategory === c.name ? 'var(--primary-light)' : 'transparent',
                      color: selectedCategory === c.name ? 'var(--primary)' : 'var(--text-main)',
                      fontWeight: selectedCategory === c.name ? 700 : 500,
                    }}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {brands.length > 0 && (
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  Filter by Brand
                </label>
                <select
                  value={selectedBrand}
                  onChange={e => handleBrandChange(e.target.value)}
                  style={{
                    width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)', fontSize: '0.85rem'
                  }}
                >
                  <option value="">All Brands</option>
                  {brands.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </aside>

        <main style={{ flex: 1, minWidth: 0 }}>
          {error && (
            <div style={{
              backgroundColor: '#fee2e2', color: '#991b1b', padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: 600
            }}>
              {error}
            </div>
          )}
          {!hasLocation ? (
            <div className="card" style={{ padding: '2.5rem 1.5rem', textAlign: 'center', border: '1.5px dashed var(--primary)' }}>
              <MapPin size={40} color="var(--primary)" style={{ margin: '0 auto 0.85rem' }} />
              <h3 style={{ marginBottom: '0.45rem' }}>Enter your PIN or allow location access</h3>
              <p style={{ color: 'var(--text-muted)', maxWidth: '460px', margin: '0 auto 1.35rem', fontSize: '0.9rem' }}>
                Please share your GPS location or enter a 6-digit PIN code to view products and local shop prices.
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
          ) : loading ? (
            <div className="grid-products">
              {[1, 2, 3, 4, 5, 6].map(n => (
                <div key={n} className="card" style={{ padding: '1rem' }}>
                  <div className="skeleton" style={{ height: '165px', marginBottom: '0.75rem' }} />
                  <div className="skeleton" style={{ height: '12px', width: '60%', marginBottom: '0.5rem' }} />
                  <div className="skeleton" style={{ height: '18px', width: '90%', marginBottom: '0.85rem' }} />
                  <div className="skeleton" style={{ height: '36px', width: '100%' }} />
                </div>
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
              <Tag size={32} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
              <h3>No matching products found</h3>
              <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', marginBottom: '1.25rem' }}>
                Try adjusting your search query, clearing filters, or switching your delivery location.
              </p>
              <button onClick={handleClearFilters} className="btn btn-primary btn-sm">
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid-products">
              {results.map((item) => (
                <ProductCard key={item.product.id} item={item} />
              ))}
            </div>
          )}
        </main>

      </div>
    </div>
  );
};
