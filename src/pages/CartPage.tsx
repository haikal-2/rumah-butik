import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/utils';

export default function CartPage() {
  const { items, loading, removeItem, updateQuantity, totalItems, totalPrice } = useCart();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen pt-20 lg:pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-8 skeleton w-48 mb-6" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 skeleton rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-20 lg:pt-24 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-24 h-24 rounded-full bg-noir-800 border border-noir-600 flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-10 h-10 text-noir-500" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-noir-50 mb-3">Keranjang Kosong</h1>
          <p className="text-noir-400 mb-6">Belum ada produk di keranjang Anda. Yuk mulai belanja!</p>
          <Link to="/catalog" className="btn-gold inline-flex items-center gap-2">
            Mulai Belanja <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-14 sm:pt-20 lg:pt-24">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-noir-50 mb-4 sm:mb-6">
          Keranjang Belanja ({totalItems})
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3 sm:space-y-4">
            {items.map((item) => {
              const product = item.product;
              if (!product) return null;
              const price = product.sale_price ?? product.price;
              return (
                <div
                  key={`${item.product_id}-${item.size}-${item.color}`}
                  className="card p-3 sm:p-4 flex gap-3 sm:gap-4 animate-fade-in"
                >
                  <Link to={`/product/${product.slug}`} className="flex-shrink-0">
                    <div className="w-20 h-28 sm:w-24 sm:h-32 rounded-lg overflow-hidden bg-noir-700">
                      <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${product.slug}`}>
                      <h3 className="font-serif text-base sm:text-lg text-noir-50 hover:text-gold-400 transition-colors line-clamp-1">
                        {product.name}
                      </h3>
                    </Link>
                    <div className="flex flex-wrap gap-2 sm:gap-3 mt-1 text-xs sm:text-sm text-noir-400">
                      {item.size && <span>Ukuran: {item.size}</span>}
                      {item.color && <span>Warna: {item.color}</span>}
                    </div>
                    <p className="text-gold-400 font-semibold mt-1 sm:mt-2 text-sm sm:text-base">{formatPrice(price)}</p>

                    <div className="flex items-center justify-between mt-2 sm:mt-3">
                      <div className="flex items-center border border-noir-600 rounded-lg">
                        <button
                          onClick={() => updateQuantity(item.product_id, item.size, item.color, item.quantity - 1)}
                          className="p-1.5 sm:p-2 text-noir-300 hover:text-gold-400 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </button>
                        <span className="w-8 sm:w-10 text-center text-noir-50 text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product_id, item.size, item.color, item.quantity + 1)}
                          disabled={item.quantity >= product.stock}
                          className="p-1.5 sm:p-2 text-noir-300 hover:text-gold-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-noir-50 font-semibold text-sm sm:text-base sm:hidden">{formatPrice(price * item.quantity)}</span>
                        <button
                          onClick={() => removeItem(item.product_id, item.size, item.color)}
                          className="text-noir-400 hover:text-red-400 transition-colors p-1.5 sm:p-2"
                        >
                          <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="text-right hidden sm:block">
                    <p className="text-noir-400 text-sm">Subtotal</p>
                    <p className="text-noir-50 font-semibold">{formatPrice(price * item.quantity)}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="card p-6 lg:sticky lg:top-24">
              <h2 className="font-serif text-xl text-noir-50 mb-4">Ringkasan Pesanan</h2>
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-noir-300">
                  <span>Subtotal ({totalItems} item)</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-noir-300">
                  <span>Ongkos Kirim</span>
                  <span className="text-green-400">Gratis</span>
                </div>
                <div className="border-t border-noir-600 pt-3 flex justify-between text-lg font-semibold">
                  <span className="text-noir-50">Total</span>
                  <span className="text-gold-400">{formatPrice(totalPrice)}</span>
                </div>
              </div>
              <button
                onClick={() => navigate('/checkout')}
                className="btn-gold w-full flex items-center justify-center gap-2"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/catalog"
                className="block text-center text-sm text-noir-400 hover:text-gold-400 transition-colors mt-4"
              >
                Lanjut Belanja
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
