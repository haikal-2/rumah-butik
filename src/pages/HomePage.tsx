import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Truck, ShieldCheck, RefreshCw } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Product, Category } from '../types';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/Skeleton';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const [featuredRes, newRes, catRes] = await Promise.all([
        supabase
          .from('products')
          .select('*, category:categories(*)')
          .eq('status', 'active')
          .eq('featured', true)
          .order('created_at', { ascending: false })
          .limit(8),
        supabase
          .from('products')
          .select('*, category:categories(*)')
          .eq('status', 'active')
          .order('created_at', { ascending: false })
          .limit(4),
        supabase.from('categories').select('*').order('name'),
      ]);

      setFeaturedProducts((featuredRes.data as unknown as Product[]) || []);
      setNewProducts((newRes.data as unknown as Product[]) || []);
      setCategories((catRes.data as Category[]) || []);
      setLoading(false);
    }
    fetchData();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[70vh] min-h-[420px] sm:h-[80vh] sm:min-h-[500px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg?auto=compress&cs=tinysrgb&w=1920"
            alt="Rumah Butik"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-noir-950 via-noir-950/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-noir-950 via-transparent to-noir-950/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl animate-fade-in-up">
            <div className="inline-flex items-center gap-2 bg-gold-400/10 border border-gold-400/30 rounded-full px-3 sm:px-4 py-1 sm:py-1.5 mb-4 sm:mb-6">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-400" />
              <span className="text-xs sm:text-sm text-gold-400 font-medium">Koleksi Terbaru 2026</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-noir-50 leading-tight mb-4 sm:mb-6">
              Elegan dalam <span className="text-gradient-gold">Setiap Detail</span>
            </h1>
            <p className="text-sm sm:text-lg text-noir-200 mb-6 sm:mb-8 leading-relaxed max-w-xl">
              Temukan koleksi fashion premium yang dirancang khusus untuk Anda. Dress, kebaya, gamis, dan lebih banyak lagi.
            </p>
            <div className="flex flex-wrap gap-3 sm:gap-4">
              <Link to="/catalog" className="btn-gold inline-flex items-center gap-2 text-sm sm:text-base px-4 sm:px-6 py-2.5 sm:py-3">
                Belanja Sekarang <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/catalog?category=kebaya" className="btn-outline-gold text-sm sm:text-base px-4 sm:px-6 py-2.5 sm:py-3">
                Lihat Koleksi
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="bg-noir-800 border-y border-noir-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="grid grid-cols-3 gap-2 sm:gap-6">
            <div className="flex items-center gap-2 sm:gap-3 justify-center sm:justify-start">
              <Truck className="w-5 h-5 sm:w-6 sm:h-6 text-gold-400 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-noir-50">Gratis Ongkir</p>
                <p className="text-[10px] sm:text-xs text-noir-400 hidden sm:block">Untuk pembelian di atas Rp 500.000</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 justify-center sm:justify-start">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-gold-400 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-noir-50">Pembayaran Aman</p>
                <p className="text-[10px] sm:text-xs text-noir-400 hidden sm:block">Transaksi terjamin & terpercaya</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 justify-center sm:justify-start">
              <RefreshCw className="w-5 h-5 sm:w-6 sm:h-6 text-gold-400 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-noir-50">Tukar Mudah</p>
                <p className="text-[10px] sm:text-xs text-noir-400 hidden sm:block">7 hari tukar barang</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="text-center mb-6 sm:mb-10">
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-noir-50 mb-2 sm:mb-3">Kategori Pilihan</h2>
          <p className="text-noir-400 text-sm sm:text-base">Jelajahi koleksi berdasarkan kategori favorit Anda</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/catalog?category=${cat.slug}`}
              className="group relative aspect-square rounded-xl overflow-hidden card-hover"
            >
              <img
                src={cat.image_url || 'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg?auto=compress&cs=tinysrgb&w=400'}
                alt={cat.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-noir-950 via-noir-950/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-4 text-center">
                <h3 className="font-serif text-sm sm:text-lg text-noir-50 group-hover:text-gold-400 transition-colors">
                  {cat.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex items-center justify-between mb-5 sm:mb-8">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-noir-50">Produk Unggulan</h2>
            <p className="text-noir-400 mt-1 text-sm sm:text-base">Pilihan terbaik dari koleksi kami</p>
          </div>
          <Link to="/catalog" className="hidden sm:flex items-center gap-2 text-gold-400 hover:text-gold-300 transition-colors text-sm">
            Lihat Semua <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
      </section>

      {/* Promo Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-noir-800 to-noir-900 border border-gold-400/20">
          <div className="grid grid-cols-1 md:grid-cols-2 items-center">
            <div className="p-6 sm:p-8 lg:p-12 order-2 md:order-1">
              <div className="inline-flex items-center gap-2 bg-gold-400/10 border border-gold-400/30 rounded-full px-3 sm:px-4 py-1 sm:py-1.5 mb-3 sm:mb-4">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-400" />
                <span className="text-xs sm:text-sm text-gold-400 font-medium">Promo Spesial</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-noir-50 mb-3 sm:mb-4">
                Diskon Hingga <span className="text-gradient-gold">30%</span>
              </h2>
              <p className="text-noir-300 mb-5 sm:mb-6 text-sm sm:text-base">
                Dapatkan penawaran terbaik untuk koleksi pilihan. Berlaku untuk produk tertentu, terbatas!
              </p>
              <Link to="/catalog" className="btn-gold inline-flex items-center gap-2 text-sm sm:text-base px-4 sm:px-6 py-2.5 sm:py-3">
                Belanja Sekarang <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="h-48 sm:h-64 md:h-full order-1 md:order-2">
              <img
                src="https://images.pexels.com/photos/2065200/pexels-photo-2065200.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Promo"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-10 sm:pb-16">
        <div className="flex items-center justify-between mb-5 sm:mb-8">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-noir-50">Baru Tiba</h2>
            <p className="text-noir-400 mt-1 text-sm sm:text-base">Koleksi terbaru untuk Anda</p>
          </div>
          <Link to="/catalog" className="hidden sm:flex items-center gap-2 text-gold-400 hover:text-gold-300 transition-colors text-sm">
            Lihat Semua <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : newProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
      </section>
    </div>
  );
}
