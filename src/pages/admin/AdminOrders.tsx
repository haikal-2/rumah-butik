import { useEffect, useState } from 'react';
import { ChevronDown, Eye } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Order } from '../../types';
import { formatPrice, formatDate } from '../../lib/utils';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/Modal';

export default function AdminOrders() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });
    setOrders((data as Order[]) || []);
    setLoading(false);
  };

  const updateStatus = async (orderId: string, status: string) => {
    setUpdating(true);
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (error) {
      showToast('Gagal update status', 'error');
    } else {
      showToast('Status pesanan diperbarui', 'success');
      fetchOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: status as Order['status'] });
      }
    }
    setUpdating(false);
  };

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

  return (
    <div>
      <h1 className="font-serif text-2xl sm:text-3xl font-bold text-noir-50 mb-5 sm:mb-8">Kelola Pesanan</h1>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 skeleton rounded-lg" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-noir-400">Belum ada pesanan</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-noir-700 text-left text-noir-400 text-xs sm:text-sm">
                  <th className="p-3 sm:p-4 font-medium">ID</th>
                  <th className="p-3 sm:p-4 font-medium">Pelanggan</th>
                  <th className="p-3 sm:p-4 font-medium">Tanggal</th>
                  <th className="p-3 sm:p-4 font-medium">Total</th>
                  <th className="p-3 sm:p-4 font-medium">Status</th>
                  <th className="p-3 sm:p-4 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-noir-700/50 hover:bg-noir-700/30 transition-colors">
                    <td className="p-3 sm:p-4 text-noir-50 text-xs sm:text-sm font-medium">#{order.id.slice(0, 8)}</td>
                    <td className="p-3 sm:p-4">
                      <p className="text-noir-50 text-xs sm:text-sm">{order.shipping_name}</p>
                      <p className="text-noir-400 text-[10px] sm:text-xs">{order.shipping_phone}</p>
                    </td>
                    <td className="p-3 sm:p-4 text-noir-300 text-xs sm:text-sm">{formatDate(order.created_at)}</td>
                    <td className="p-3 sm:p-4 text-gold-400 font-medium text-xs sm:text-sm">{formatPrice(Number(order.total))}</td>
                    <td className="p-4">
                      <div className="relative inline-block">
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          disabled={updating}
                          className={`appearance-none text-xs font-medium px-3 py-1.5 pr-8 rounded-full border cursor-pointer transition-colors ${statusColors[order.status]}`}
                        >
                          <option value="pending">Menunggu Pembayaran</option>
                          <option value="paid">Sudah Dibayar</option>
                          <option value="shipped">Dikirim</option>
                          <option value="delivered">Selesai</option>
                          <option value="cancelled">Dibatalkan</option>
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none" />
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => setSelectedOrder(order)} className="p-2 text-noir-400 hover:text-gold-400 transition-colors inline-flex">
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      <Modal isOpen={!!selectedOrder} onClose={() => setSelectedOrder(null)} title={`Pesanan #${selectedOrder?.id.slice(0, 8) || ''}`} maxWidth="max-w-2xl">
        {selectedOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-noir-400 text-sm">Status</p>
                <span className={`text-xs font-medium px-3 py-1 rounded-full border ${statusColors[selectedOrder.status]}`}>
                  {statusLabels[selectedOrder.status]}
                </span>
              </div>
              <div>
                <p className="text-noir-400 text-sm">Tanggal</p>
                <p className="text-noir-50 text-sm">{formatDate(selectedOrder.created_at)}</p>
              </div>
            </div>

            <div className="border-t border-noir-700 pt-4">
              <p className="text-noir-400 text-sm mb-2">Informasi Pengiriman</p>
              <div className="bg-noir-700/50 rounded-lg p-4 space-y-1 text-sm text-noir-200">
                <p><span className="text-noir-400">Nama:</span> {selectedOrder.shipping_name}</p>
                <p><span className="text-noir-400">Telepon:</span> {selectedOrder.shipping_phone}</p>
                <p><span className="text-noir-400">Alamat:</span> {selectedOrder.shipping_address}</p>
                <p><span className="text-noir-400">Kota:</span> {selectedOrder.shipping_city}, {selectedOrder.shipping_postal_code}</p>
                <p><span className="text-noir-400">Pembayaran:</span> {selectedOrder.payment_method}</p>
              </div>
            </div>

            <div className="border-t border-noir-700 pt-4">
              <p className="text-noir-400 text-sm mb-3">Item Pesanan</p>
              <div className="space-y-3">
                {selectedOrder.order_items?.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-12 h-14 rounded-lg overflow-hidden bg-noir-700 flex-shrink-0">
                      {item.image_url && <img src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-noir-50 text-sm line-clamp-1">{item.product_name}</p>
                      <p className="text-noir-400 text-xs">{item.size} / {item.color} / Qty: {item.quantity}</p>
                    </div>
                    <p className="text-gold-400 text-sm">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-noir-700 pt-4 flex justify-between items-center">
              <span className="text-noir-50 font-medium">Total</span>
              <span className="text-gold-400 text-xl font-bold">{formatPrice(Number(selectedOrder.total))}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
