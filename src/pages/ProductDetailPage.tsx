import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Minus, Plus, ChevronRight, Check, Truck, ShieldCheck, RefreshCw } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Product } from '../types';
import { formatPrice, getDiscountPercentage } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    async function fetchProduct() {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*, category:categories(*)')
        .eq('slug', slug)
        .maybeSingle();

      if (error || !data) {
        setProduct(null);
        setLoading(false);
        return;
      }

      const prod = data as unknown as Product;
      setProduct(prod);
      setSelectedSize(prod.sizes[0] || '');
      setSelectedColor(prod.colors[0] || '');

      if (prod.category_id) {
        const { data: related } = await supabase
          .from('products')
          .select('*, category:categories(*)')
          .eq('status', 'active')
          .eq('category_id', prod.category_id)
          .neq('id', prod.id)
          .limit(4);
        setRelatedProducts((related as unknown as Product[]) || []);
      }

      setLoading(false);
    }
    fetchProduct();
  }, [slug]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (product.stock === 0) {
      showToast('Produk ini sedang habis', 'error');
      return;
    }
    if (product.sizes.length > 0 && !selectedSize) {
      showToast('Pilih ukuran terlebih dahulu', 'error');
      return;
    }
    try {
      await addItem(product, quantity, selectedSize, selectedColor);
      showToast(`${product.name} ditambahkan ke keranjang`);
    } catch {
      showToast('Gagal menambahkan ke keranjang', 'error');
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;
    if (product.stock === 0) {
      showToast('Produk ini sedang habis', 'error');
      return;
    }
    try {
      await addItem(product, quantity, selectedSize, selectedColor);
      navigate('/cart');
    } catch {
      showToast('Gagal menambahkan ke keranjang', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 lg:pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="aspect-[3/4] skeleton rounded-xl" />
          <div className="space-y-4">
            <div className="h-8 skeleton w-3/4" />
            <div className="h-6 skeleton w-1/3" />
            <div className="h-4 skeleton w-full" />
            <div className="h-4 skeleton w-2/3" />
            <div className="h-12 skeleton w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-20 lg:pt-24 flex items-center justify-center">
        <div className="text-center">
          <p className="text-noir-400 text-lg mb-4">Produk tidak ditemukan</p>
          <Link to="/catalog" className="btn-gold">Kembali ke Katalog</Link>
        </div>
      </div>
    );
  }

  const effectivePrice = product.sale_price ?? product.price;
  const hasDiscount = product.sale_price !== null && product.sale_price < product.price;

  return (
    <div className="min-h-screen pt-14 sm:pt-20 lg:pt-24">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-noir-400 mb-4 sm:mb-6 flex-wrap">
          <Link to="/" className="hover:text-gold-400 transition-colors">Beranda</Link>
          <ChevronRight className="w-3 h-3" />
          <Link to="/catalog" className="hover:text-gold-400 transition-colors">Katalog</Link>
          {product.category && (
            <>
              <ChevronRight className="w-3 h-3" />
              <Link to={`/catalog?category=${product.category.slug}`} className="hover:text-gold-400 transition-colors capitalize">
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="w-3 h-3" />
          <span className="text-noir-50 truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div>
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-noir-800 border border-noir-700 mb-3 sm:mb-4">
              <img
                src={product.images[selectedImage] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-16 h-20 sm:w-20 sm:h-24 rounded-lg overflow-hidden border-2 transition-colors flex-shrink-0 ${
                      selectedImage === i ? 'border-gold-400' : 'border-noir-700 hover:border-noir-500'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            {product.featured && (
              <div className="inline-flex items-center gap-2 bg-gold-400/10 border border-gold-400/30 rounded-full px-3 py-1 mb-3">
                <Check className="w-3.5 h-3.5 text-gold-400" />
                <span className="text-xs text-gold-400 font-medium">Produk Unggulan</span>
              </div>
            )}

            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-noir-50 mb-3">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 sm:gap-3 mb-5 sm:mb-6 flex-wrap">
              <span className="text-xl sm:text-2xl font-bold text-gold-400">{formatPrice(effectivePrice)}</span>
              {hasDiscount && (
                <>
                  <span className="text-base sm:text-lg text-noir-400 line-through">{formatPrice(product.price)}</span>
                  <span className="bg-gold-400 text-noir-900 text-xs sm:text-sm font-bold px-2 py-0.5 rounded">
                    -{getDiscountPercentage(product.price, product.sale_price!)}%
                  </span>
                </>
              )}
            </div>

            {product.description && (
              <p className="text-noir-300 leading-relaxed mb-5 sm:mb-6 text-sm sm:text-base">{product.description}</p>
            )}

            {/* Colors */}
            {product.colors.length > 0 && (
              <div className="mb-6">
                <p className="text-sm font-medium text-noir-50 mb-2">Warna: <span className="text-gold-400">{selectedColor}</span></p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 rounded-lg text-sm border transition-colors ${
                        selectedColor === color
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

            {/* Sizes */}
            {product.sizes.length > 0 && (
              <div className="mb-6">
                <p className="text-sm font-medium text-noir-50 mb-2">Ukuran: <span className="text-gold-400">{selectedSize}</span></p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[3rem] px-4 py-2 rounded-lg text-sm border transition-colors ${
                        selectedSize === size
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

            {/* Stock */}
            <div className="mb-6">
              {product.stock > 0 ? (
                <p className="text-sm text-green-400 flex items-center gap-2">
                  <Check className="w-4 h-4" /> Stok tersedia: {product.stock} pcs
                </p>
              ) : (
                <p className="text-sm text-red-400">Stok habis</p>
              )}
            </div>

            {/* Quantity */}
            <div className="mb-6">
              <p className="text-sm font-medium text-noir-50 mb-2">Jumlah</p>
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-noir-600 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 text-noir-300 hover:text-gold-400 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-noir-50 font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="p-3 text-noir-300 hover:text-gold-400 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="btn-outline-gold flex-1 flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-5 h-5" /> Tambah ke Keranjang
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="btn-gold flex-1"
              >
                Beli Sekarang
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-5 sm:pt-6 border-t border-noir-700">
              <div className="text-center">
                <Truck className="w-5 h-5 sm:w-6 sm:h-6 text-gold-400 mx-auto mb-1 sm:mb-2" />
                <p className="text-[10px] sm:text-xs text-noir-400">Gratis Ongkir</p>
              </div>
              <div className="text-center">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-gold-400 mx-auto mb-1 sm:mb-2" />
                <p className="text-[10px] sm:text-xs text-noir-400">Pembayaran Aman</p>
              </div>
              <div className="text-center">
                <RefreshCw className="w-5 h-5 sm:w-6 sm:h-6 text-gold-400 mx-auto mb-1 sm:mb-2" />
                <p className="text-[10px] sm:text-xs text-noir-400">7 Hari Tukar</p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-10 sm:mt-16">
            <h2 className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-noir-50 mb-4 sm:mb-6">Produk Terkait</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
