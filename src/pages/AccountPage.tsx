import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { User, Package, LogOut, ShoppingBag, MapPin, Phone, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import type { Order } from '../types';
import { formatPrice, formatDate } from '../lib/utils';

export default function AccountPage() {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'profile';
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [editing, setEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
    city: profile?.city || '',
    postal_code: profile?.postal_code || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=account');
    }
  }, [user, navigate]);

  useEffect(() => {
    setProfileForm({
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
      address: profile?.address || '',
      city: profile?.city || '',
      postal_code: profile?.postal_code || '',
    });
  }, [profile]);

  useEffect(() => {
    if (user && tab === 'orders') {
      fetchOrders();
    }
  }, [user, tab]);

  const fetchOrders = async () => {
    if (!user) return;
    setLoadingOrders(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching orders:', error);
    } else {
      setOrders((data as Order[]) || []);
    }
    setLoadingOrders(false);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: profileForm.full_name,
        phone: profileForm.phone,
        address: profileForm.address,
        city: profileForm.city,
        postal_code: profileForm.postal_code,
      })
      .eq('id', user.id);
    if (error) {
      showToast('Gagal menyimpan profil', 'error');
    } else {
      showToast('Profil berhasil diperbarui', 'success');
      setEditing(false);
      await refreshProfile();
    }
    setSavingProfile(false);
  };

  if (!user) return null;

  const statusColors: Record<string, string> = {
    pending: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    paid: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
    shipped: 'text-purple-400 bg-purple-400/10 border-purple-400/30',
    delivered: 'text-green-400 bg-green-400/10 border-green-400/30',
    cancelled: 'text-red-400 bg-red-400/10 border-red-400/30',
  };

  const statusLabels: Record<string, string> = {
    pending: 'Menunggu Pembayaran',
    paid: 'Sudah Dibayar',
    shipped: 'Dikirim',
    delivered: 'Selesai',
    cancelled: 'Dibatalkan',
  };

  const tabs = [
    { id: 'profile', label: 'Profil', icon: User },
    { id: 'orders', label: 'Pesanan', icon: Package },
  ];

  return (
    <div className="min-h-screen pt-14 sm:pt-20 lg:pt-24">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-noir-50 mb-5 sm:mb-8">Akun Saya</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="card p-4 sm:p-5">
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-noir-700">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gold-400/10 border border-gold-400/30 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 sm:w-6 sm:h-6 text-gold-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-noir-50 font-medium truncate text-sm sm:text-base">{profile?.full_name || 'Pengguna'}</p>
                  <p className="text-xs text-noir-400 truncate">{user.email}</p>
                </div>
              </div>
              <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
                {tabs.map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSearchParams({ tab: t.id })}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                        tab === t.id ? 'bg-gold-400/10 text-gold-400 border border-gold-400/30' : 'text-noir-300 hover:bg-noir-700'
                      }`}
                    >
                      <Icon className="w-4 h-4" /> {t.label}
                    </button>
                  );
                })}
                {profile?.is_admin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm text-gold-400 hover:bg-noir-700 transition-colors whitespace-nowrap flex-shrink-0"
                  >
                    <ShoppingBag className="w-4 h-4" /> Dashboard Admin
                  </Link>
                )}
                <button
                  onClick={() => { signOut(); navigate('/'); }}
                  className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm text-noir-300 hover:text-red-400 hover:bg-noir-700 transition-colors whitespace-nowrap flex-shrink-0"
                >
                  <LogOut className="w-4 h-4" /> Keluar
                </button>
              </nav>
            </div>
          </aside>

          {/* Content */}
          <div className="lg:col-span-3">
            {tab === 'profile' && (
              <div className="card p-4 sm:p-6">
                <div className="flex items-center justify-between mb-4 sm:mb-6">
                  <h2 className="font-serif text-lg sm:text-xl text-noir-50">Informasi Profil</h2>
                  {!editing && (
                    <button onClick={() => setEditing(true)} className="btn-ghost text-xs sm:text-sm">
                      Edit
                    </button>
                  )}
                </div>

                {editing ? (
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-noir-300 mb-1.5">Nama Lengkap</label>
                        <input
                          type="text"
                          value={profileForm.full_name}
                          onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-noir-300 mb-1.5">Nomor Telepon</label>
                        <input
                          type="tel"
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                          className="input-field"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm text-noir-300 mb-1.5">Alamat</label>
                        <textarea
                          value={profileForm.address}
                          onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                          className="input-field min-h-[80px]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-noir-300 mb-1.5">Kota</label>
                        <input
                          type="text"
                          value={profileForm.city}
                          onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-noir-300 mb-1.5">Kode Pos</label>
                        <input
                          type="text"
                          value={profileForm.postal_code}
                          onChange={(e) => setProfileForm({ ...profileForm, postal_code: e.target.value })}
                          className="input-field"
                        />
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button type="submit" disabled={savingProfile} className="btn-gold">
                        {savingProfile ? 'Menyimpan...' : 'Simpan'}
                      </button>
                      <button type="button" onClick={() => setEditing(false)} className="btn-ghost">
                        Batal
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-noir-300">
                      <User className="w-5 h-5 text-gold-400" />
                      <span>{profile?.full_name || '-'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-noir-300">
                      <Mail className="w-5 h-5 text-gold-400" />
                      <span>{user.email}</span>
                    </div>
                    <div className="flex items-center gap-3 text-noir-300">
                      <Phone className="w-5 h-5 text-gold-400" />
                      <span>{profile?.phone || '-'}</span>
                    </div>
                    <div className="flex items-start gap-3 text-noir-300">
                      <MapPin className="w-5 h-5 text-gold-400 mt-0.5" />
                      <span>
                        {profile?.address ? `${profile.address}, ${profile.city || ''} ${profile.postal_code || ''}` : '-'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === 'orders' && (
              <div>
                <h2 className="font-serif text-lg sm:text-xl text-noir-50 mb-4 sm:mb-6">Riwayat Pesanan</h2>
                {loadingOrders ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-32 skeleton rounded-xl" />
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="card p-12 text-center">
                    <Package className="w-12 h-12 text-noir-500 mx-auto mb-4" />
                    <p className="text-noir-400 mb-4">Belum ada pesanan</p>
                    <Link to="/catalog" className="btn-gold inline-flex">Mulai Belanja</Link>
                  </div>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    {orders.map((order) => (
                      <div key={order.id} className="card p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-3 sm:mb-4 pb-3 sm:pb-4 border-b border-noir-700">
                          <div>
                            <p className="text-sm text-noir-400">Pesanan</p>
                            <p className="text-noir-50 font-medium">#{order.id.slice(0, 8)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-noir-400">Tanggal</p>
                            <p className="text-noir-50 text-sm">{formatDate(order.created_at)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-noir-400">Total</p>
                            <p className="text-gold-400 font-semibold">{formatPrice(order.total)}</p>
                          </div>
                          <span className={`text-xs font-medium px-3 py-1 rounded-full border ${statusColors[order.status]}`}>
                            {statusLabels[order.status]}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {order.order_items?.map((item) => (
                            <div key={item.id} className="flex items-center gap-3">
                              <div className="w-12 h-14 rounded-lg overflow-hidden bg-noir-700 flex-shrink-0">
                                {item.image_url && <img src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm text-noir-50 line-clamp-1">{item.product_name}</p>
                                <p className="text-xs text-noir-400">
                                  {item.size} / {item.color} / Qty: {item.quantity}
                                </p>
                              </div>
                              <p className="text-sm text-gold-400">{formatPrice(item.price * item.quantity)}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
