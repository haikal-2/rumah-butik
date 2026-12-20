import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, Landmark, Wallet, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import { formatPrice } from '../lib/utils';

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    name: profile?.full_name || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
    city: profile?.city || '',
    postal_code: profile?.postal_code || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('transfer');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (profile) {
      setShipping((prev) => ({
        name: prev.name || profile.full_name || '',
        phone: prev.phone || profile.phone || '',
        address: prev.address || profile.address || '',
        city: prev.city || profile.city || '',
        postal_code: prev.postal_code || profile.postal_code || '',
      }));
    }
  }, [profile]);

  if (!user) {
    return (
      <div className="min-h-screen pt-20 lg:pt-24 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h1 className="font-serif text-2xl font-bold text-noir-50 mb-3">Login Diperlukan</h1>
          <p className="text-noir-400 mb-6">Silakan login terlebih dahulu untuk melanjutkan checkout.</p>
          <div className="flex gap-3 justify-center">
            <Link to="/login?redirect=checkout" className="btn-gold">Login</Link>
            <Link to="/register?redirect=checkout" className="btn-outline-gold">Daftar</Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-20 lg:pt-24 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-noir-400 text-lg mb-4">Keranjang Anda kosong</p>
          <Link to="/catalog" className="btn-gold">Mulai Belanja</Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);
    try {
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          total: totalPrice,
          status: 'pending',
          shipping_name: shipping.name,
          shipping_phone: shipping.phone,
          shipping_address: shipping.address,
          shipping_city: shipping.city,
          shipping_postal_code: shipping.postal_code,
          payment_method: paymentMethod,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_id: item.product_id,
        product_name: item.product?.name || '',
        price: item.product?.sale_price ?? item.product?.price ?? 0,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        image_url: item.product?.images[0] || null,
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw itemsError;

      await clearCart();
      showToast('Pesanan berhasil dibuat!', 'success');
      navigate('/account?tab=orders');
    } catch (err) {
      console.error('Checkout error:', err);
      showToast('Gagal membuat pesanan. Silakan coba lagi.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const paymentMethods = [
    { id: 'transfer', label: 'Transfer Bank', icon: Landmark },
    { id: 'ewallet', label: 'E-Wallet', icon: Wallet },
    { id: 'cod', label: 'Bayar di Tempat (COD)', icon: CreditCard },
  ];

  return (
    <div className="min-h-screen pt-14 sm:pt-20 lg:pt-24">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        <Link to="/cart" className="inline-flex items-center gap-2 text-noir-400 hover:text-gold-400 transition-colors mb-4 sm:mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Keranjang
        </Link>

        <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-noir-50 mb-5 sm:mb-8">Checkout</h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8">
          {/* Shipping & Payment */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Shipping Form */}
            <div className="card p-4 sm:p-6">
              <h2 className="font-serif text-lg sm:text-xl text-noir-50 mb-3 sm:mb-4">Informasi Pengiriman</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm text-noir-300 mb-1.5">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={shipping.name}
                    onChange={(e) => setShipping({ ...shipping, name: e.target.value })}
                    className="input-field"
                    placeholder="Nama lengkap penerima"
                  />
                </div>
                <div>
                  <label className="block text-sm text-noir-300 mb-1.5">Nomor Telepon</label>
                  <input
                    type="tel"
                    required
                    value={shipping.phone}
                    onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                    className="input-field"
                    placeholder="08xxxxxxxxxx"
                  />
                </div>
                <div>
                  <label className="block text-sm text-noir-300 mb-1.5">Kode Pos</label>
                  <input
                    type="text"
                    required
                    value={shipping.postal_code}
                    onChange={(e) => setShipping({ ...shipping, postal_code: e.target.value })}
                    className="input-field"
                    placeholder="12345"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm text-noir-300 mb-1.5">Alamat Lengkap</label>
                  <textarea
                    required
                    value={shipping.address}
                    onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                    className="input-field min-h-[80px]"
                    placeholder="Jl. Contoh No. 123, RT/RW, Kelurahan, Kecamatan"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm text-noir-300 mb-1.5">Kota</label>
                  <input
                    type="text"
                    required
                    value={shipping.city}
                    onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                    className="input-field"
                    placeholder="Jakarta Selatan"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="card p-4 sm:p-6">
              <h2 className="font-serif text-lg sm:text-xl text-noir-50 mb-3 sm:mb-4">Metode Pembayaran</h2>
              <div className="space-y-2 sm:space-y-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  return (
                    <label
                      key={method.id}
                      className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                        paymentMethod === method.id
                          ? 'border-gold-400 bg-gold-400/5'
                          : 'border-noir-600 hover:border-noir-500'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="sr-only"
                      />
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === method.id ? 'border-gold-400' : 'border-noir-500'
                      }`}>
                        {paymentMethod === method.id && <div className="w-2.5 h-2.5 rounded-full bg-gold-400" />}
                      </div>
                      <Icon className="w-5 h-5 text-gold-400" />
                      <span className="text-noir-50">{method.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="card p-4 sm:p-6 lg:sticky lg:top-24">
              <h2 className="font-serif text-lg sm:text-xl text-noir-50 mb-3 sm:mb-4">Ringkasan Pesanan</h2>
              <div className="space-y-3 mb-4 max-h-48 sm:max-h-64 overflow-y-auto">
                {items.map((item) => {
                  const price = item.product?.sale_price ?? item.product?.price ?? 0;
                  return (
                    <div key={`${item.product_id}-${item.size}-${item.color}`} className="flex gap-3">
                      <div className="w-14 h-16 rounded-lg overflow-hidden bg-noir-700 flex-shrink-0">
                        {item.product?.images[0] && (
                          <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-noir-50 line-clamp-1">{item.product?.name}</p>
                        <p className="text-xs text-noir-400">
                          {item.size} / {item.color} / Qty: {item.quantity}
                        </p>
                        <p className="text-sm text-gold-400 font-medium">{formatPrice(price * item.quantity)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="border-t border-noir-600 pt-3 space-y-2">
                <div className="flex justify-between text-noir-300 text-sm">
                  <span>Subtotal</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-noir-300 text-sm">
                  <span>Ongkos Kirim</span>
                  <span className="text-green-400">Gratis</span>
                </div>
                <div className="flex justify-between text-lg font-semibold pt-2 border-t border-noir-600">
                  <span className="text-noir-50">Total</span>
                  <span className="text-gold-400">{formatPrice(totalPrice)}</span>
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="btn-gold w-full mt-4 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>Memproses...</>
                ) : (
                  <><Check className="w-5 h-5" /> Buat Pesanan</>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
