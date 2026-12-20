import { useEffect, useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Product, Category } from '../types';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/Skeleton';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const selectedCategory = searchParams.get('category') || '';
  const searchQuery = searchParams.get('search') || '';
  const sortBy = searchParams.get('sort') || 'newest';
  const selectedSizes = searchParams.get('sizes')?.split(',').filter(Boolean) || [];
  const selectedColors = searchParams.get('colors')?.split(',').filter(Boolean) || [];
  const priceRange = searchParams.get('price') || 'all';

  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase.from('categories').select('*').order('name');
      setCategories((data as Category[]) || []);
    }
    fetchCategories();
  }, []);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      let query = supabase
        .from('products')
        .select('*, category:categories(*)')
        .eq('status', 'active');

      if (selectedCategory) {
        query = query.eq('category.slug', selectedCategory);
      }

      if (searchQuery) {
        query = query.or(`name.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`);
      }

      if (sortBy === 'price-low') {
        query = query.order('price', { ascending: true });
      } else if (sortBy === 'price-high') {
        query = query.order('price', { ascending: false });
      } else {
        query = query.order('created_at', { ascending: false });
      }

      const { data, error } = await query;
      if (error) {
        console.error('Error fetching products:', error);
        setProducts([]);
        setLoading(false);
        return;
      }

      let filtered = (data as unknown as Product[]) || [];

      if (selectedSizes.length > 0) {
        filtered = filtered.filter((p) => p.sizes.some((s) => selectedSizes.includes(s)));
      }

      if (selectedColors.length > 0) {
        filtered = filtered.filter((p) => p.colors.some((c) => selectedColors.includes(c)));
      }

      if (priceRange === 'under-300') {
        filtered = filtered.filter((p) => (p.sale_price ?? p.price) < 300000);
      } else if (priceRange === '300-500') {
        filtered = filtered.filter((p) => {
          const price = p.sale_price ?? p.price;
          return price >= 300000 && price <= 500000;
        });
      } else if (priceRange === 'over-500') {
        filtered = filtered.filter((p) => (p.sale_price ?? p.price) > 500000);
      }

      setProducts(filtered);
      setLoading(false);
    }
    fetchProducts();
  }, [selectedCategory, searchQuery, sortBy, selectedSizes.join(','), selectedColors.join(','), priceRange]);

  const allSizes = useMemo(() => {
    const sizes = new Set<string>();
    products.forEach((p) => p.sizes.forEach((s) => sizes.add(s)));
    return Array.from(sizes).sort();
  }, [products]);

  const allColors = useMemo(() => {
    const colors = new Set<string>();
    products.forEach((p) => p.colors.forEach((c) => colors.add(c)));
    return Array.from(colors);
  }, [products]);

  const updateFilter = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const toggleArrayFilter = (key: string, value: string) => {
    const current = searchParams.get(key)?.split(',').filter(Boolean) || [];
    const newValue = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    updateFilter(key, newValue.join(','));
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const hasActiveFilters = selectedCategory || searchQuery || selectedSizes.length > 0 || selectedColors.length > 0 || priceRange !== 'all';

  return (
    <div className="min-h-screen pt-14 sm:pt-20 lg:pt-24">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs sm:text-sm text-noir-400 mb-4 sm:mb-6 overflow-hidden">
          <Link to="/" className="hover:text-gold-400 transition-colors whitespace-nowrap">Beranda</Link>
          <span>/</span>
          <span className="text-noir-50 whitespace-nowrap">Katalog</span>
          {selectedCategory && (
            <>
              <span>/</span>
              <span className="text-gold-400 capitalize whitespace-nowrap">{selectedCategory}</span>
            </>
          )}
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-noir-50">
              {selectedCategory ? <span className="capitalize">{selectedCategory}</span> : 'Semua Produk'}
            </h1>
            <p className="text-noir-400 mt-1 text-sm sm:text-base">
              {loading ? 'Memuat...' : `${products.length} produk ditemukan`}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Sort */}
            <div className="relative flex-1 sm:flex-none">
              <select
                value={sortBy}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="appearance-none bg-noir-800 border border-noir-600 text-noir-50 rounded-lg pl-3 sm:pl-4 pr-8 sm:pr-10 py-2 sm:py-2.5 text-xs sm:text-sm focus:outline-none focus:border-gold-400 cursor-pointer w-full"
              >
                <option value="newest">Terbaru</option>
                <option value="price-low">Harga Terendah</option>
                <option value="price-high">Harga Tertinggi</option>
              </select>
              <ChevronDown className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-noir-400 pointer-events-none" />
            </div>

            {/* Mobile filter toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden btn-ghost flex items-center gap-2 text-xs sm:text-sm py-2 px-3 whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4" /> Filter
            </button>
          </div>
        </div>

        <div className="flex gap-0 lg:gap-8">
          {/* Sidebar Filters */}
          <aside className={`${showFilters ? 'fixed inset-0 z-50 bg-noir-950/95 backdrop-blur-sm p-4 overflow-y-auto' : 'hidden'} lg:block lg:static lg:bg-transparent lg:z-auto lg:p-0 lg:w-64 lg:flex-shrink-0`}>
            <div className="lg:sticky lg:top-24 space-y-5 sm:space-y-6">
              <div className="flex items-center justify-between lg:hidden">
                <h3 className="font-serif text-lg sm:text-xl text-gold-400">Filter</h3>
                <button onClick={() => setShowFilters(false)} className="text-noir-400 p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Category filter */}
              <div>
                <h3 className="font-medium text-noir-50 mb-3">Kategori</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => updateFilter('category', '')}
                    className={`block w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                      !selectedCategory ? 'bg-gold-400/10 text-gold-400 border border-gold-400/30' : 'text-noir-300 hover:bg-noir-800'
                    }`}
                  >
                    Semua Kategori
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => updateFilter('category', cat.slug)}
                      className={`block w-full text-left text-sm px-3 py-2 rounded-lg transition-colors capitalize ${
                        selectedCategory === cat.slug ? 'bg-gold-400/10 text-gold-400 border border-gold-400/30' : 'text-noir-300 hover:bg-noir-800'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price filter */}
              <div>
                <h3 className="font-medium text-noir-50 mb-3">Harga</h3>
                <div className="space-y-2">
                  {[
                    { value: 'all', label: 'Semua Harga' },
                    { value: 'under-300', label: 'Di bawah Rp 300.000' },
                    { value: '300-500', label: 'Rp 300.000 - Rp 500.000' },
                    { value: 'over-500', label: 'Di atas Rp 500.000' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => updateFilter('price', opt.value === 'all' ? '' : opt.value)}
                      className={`block w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${
                        priceRange === opt.value || (opt.value === 'all' && !priceRange)
                          ? 'bg-gold-400/10 text-gold-400 border border-gold-400/30'
                          : 'text-noir-300 hover:bg-noir-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size filter */}
              {allSizes.length > 0 && (
                <div>
                  <h3 className="font-medium text-noir-50 mb-3">Ukuran</h3>
                  <div className="flex flex-wrap gap-2">
                    {allSizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => toggleArrayFilter('sizes', size)}
                        className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                          selectedSizes.includes(size)
                            ? 'bg-gold-400 text-noir-900 border-gold-400'
                            : 'border-noir-600 text-noir-300 hover:border-gold-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color filter */}
              {allColors.length > 0 && (
                <div>
                  <h3 className="font-medium text-noir-50 mb-3">Warna</h3>
                  <div className="flex flex-wrap gap-2">
                    {allColors.map((color) => (
                      <button
                        key={color}
                        onClick={() => toggleArrayFilter('colors', color)}
                        className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                          selectedColors.includes(color)
                            ? 'bg-gold-400 text-noir-900 border-gold-400'
                            : 'border-noir-600 text-noir-300 hover:border-gold-400'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-sm text-gold-400 hover:text-gold-300 transition-colors">
                  Hapus Semua Filter
                </button>
              )}
            </div>
          </aside>

          {/* Products grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 sm:py-20 text-center px-4">
                <p className="text-noir-400 text-base sm:text-lg mb-2">Tidak ada produk ditemukan</p>
                <p className="text-noir-500 text-xs sm:text-sm mb-6">Coba ubah filter atau kata kunci pencarian</p>
                <button onClick={clearFilters} className="btn-outline-gold text-sm px-4 py-2.5">
                  Hapus Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
