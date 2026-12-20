import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ClipboardList, Tags, TrendingUp, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatPrice, formatDate } from '../../lib/utils';
import type { Order } from '../../types';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    lowStock: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const [productsRes, ordersRes, lowStockRes] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('id, total, created_at, status, shipping_name'),
        supabase.from('products').select('id', { count: 'exact', head: true }).lt('stock', 5),
      ]);

      const orders = (ordersRes.data as Order[]) || [];
      const revenue = orders.reduce((sum, o) => sum + Number(o.total), 0);

      setStats({
        totalProducts: productsRes.count || 0,
        totalOrders: ordersRes.count || 0,
        totalRevenue: revenue,
        lowStock: lowStockRes.count || 0,
      });
      setRecentOrders(orders.slice(0, 5));
      setLoading(false);
    }
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Produk', value: stats.totalProducts, icon: Package, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Total Pesanan', value: stats.totalOrders, icon: ClipboardList, color: 'text-gold-400', bg: 'bg-gold-400/10' },
    { label: 'Total Pendapatan', value: formatPrice(stats.totalRevenue), icon: TrendingUp, color: 'text-green-400', bg: 'bg-green-400/10' },
    { label: 'Stok Menipis', value: stats.lowStock, icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-400/10' },
  ];

  const statusColors: Record<string, string> = {
    pending: 'text-yellow-400 bg-yellow-400/10',
    paid: 'text-blue-400 bg-blue-400/10',
    shipped: 'text-purple-400 bg-purple-400/10',
    delivered: 'text-green-400 bg-green-400/10',
    cancelled: 'text-red-400 bg-red-400/10',
  };

  const statusLabels: Record<string, string> = {
    pending: 'Menunggu',
    paid: 'Dibayar',
    shipped: 'Dikirim',
    delivered: 'Selesai',
    cancelled: 'Dibatalkan',
  };

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-noir-50 mb-8">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
              <p className="text-noir-400 text-sm">{stat.label}</p>
              <p className="text-noir-50 text-xl font-bold mt-1">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Link to="/admin/products" className="card p-5 card-hover flex items-center gap-4">
          <Package className="w-8 h-8 text-gold-400" />
          <div>
            <p className="text-noir-50 font-medium">Kelola Produk</p>
            <p className="text-noir-400 text-sm">Tambah, edit, hapus produk</p>
          </div>
        </Link>
        <Link to="/admin/categories" className="card p-5 card-hover flex items-center gap-4">
          <Tags className="w-8 h-8 text-gold-400" />
          <div>
            <p className="text-noir-50 font-medium">Kelola Kategori</p>
            <p className="text-noir-400 text-sm">Atur kategori produk</p>
          </div>
        </Link>
        <Link to="/admin/orders" className="card p-5 card-hover flex items-center gap-4">
          <ClipboardList className="w-8 h-8 text-gold-400" />
          <div>
            <p className="text-noir-50 font-medium">Kelola Pesanan</p>
            <p className="text-noir-400 text-sm">Lihat dan update status</p>
          </div>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="card p-6">
        <h2 className="font-serif text-xl text-noir-50 mb-4">Pesanan Terbaru</h2>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 skeleton rounded-lg" />
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <p className="text-noir-400 text-center py-8">Belum ada pesanan</p>
        ) : (
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between p-2 sm:p-3 rounded-lg bg-noir-700/50 border border-noir-700 gap-2">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gold-400/10 border border-gold-400/30 flex items-center justify-center flex-shrink-0">
                    <ClipboardList className="w-4 h-4 sm:w-5 sm:h-5 text-gold-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-noir-50 text-xs sm:text-sm font-medium truncate">#{order.id.slice(0, 8)}</p>
                    <p className="text-noir-400 text-[10px] sm:text-xs truncate">{order.shipping_name} - {formatDate(order.created_at)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                  <span className={`text-[10px] sm:text-xs px-2 sm:px-2.5 py-1 rounded-full ${statusColors[order.status]}`}>
                    {statusLabels[order.status]}
                  </span>
                  <span className="text-gold-400 font-medium text-sm">{formatPrice(Number(order.total))}</span>
                </div>
              </div>
            ))}
          </div>
        )}
        {recentOrders.length > 0 && (
          <Link to="/admin/orders" className="block text-center text-sm text-gold-400 hover:text-gold-300 transition-colors mt-4">
            Lihat Semua Pesanan
          </Link>
        )}
      </div>
    </div>
  );
}
