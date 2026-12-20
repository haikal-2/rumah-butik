import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Product, Category } from '../../types';
import { useToast } from '../../context/ToastContext';
import { formatPrice, slugify } from '../../lib/utils';
import Modal from '../../components/Modal';

export default function AdminProducts() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    sale_price: '',
    images: '',
    category_id: '',
    stock: '',
    sizes: '',
    colors: '',
    status: 'active',
    featured: false,
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('*, category:categories(*)')
      .order('created_at', { ascending: false });
    setProducts((data as unknown as Product[]) || []);
    setLoading(false);
  };

  const fetchCategories = async () => {
    const { data } = await supabase.from('categories').select('*').order('name');
    setCategories((data as Category[]) || []);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '', description: '', price: '', sale_price: '', images: '',
      category_id: '', stock: '', sizes: '', colors: '', status: 'active', featured: false,
    });
    setShowModal(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      sale_price: product.sale_price ? String(product.sale_price) : '',
      images: product.images.join('\n'),
      category_id: product.category_id || '',
      stock: String(product.stock),
      sizes: product.sizes.join(', '),
      colors: product.colors.join(', '),
      status: product.status,
      featured: product.featured,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const images = form.images.split('\n').map((s) => s.trim()).filter(Boolean);
    const sizes = form.sizes.split(',').map((s) => s.trim()).filter(Boolean);
    const colors = form.colors.split(',').map((s) => s.trim()).filter(Boolean);
    const payload = {
      name: form.name,
      slug: slugify(form.name),
      description: form.description || null,
      price: parseFloat(form.price) || 0,
      sale_price: form.sale_price ? parseFloat(form.sale_price) : null,
      images,
      category_id: form.category_id || null,
      stock: parseInt(form.stock) || 0,
      sizes,
      colors,
      status: form.status,
      featured: form.featured,
    };

    try {
      if (editing) {
        const { error } = await supabase.from('products').update(payload).eq('id', editing.id);
        if (error) throw error;
        showToast('Produk berhasil diperbarui', 'success');
      } else {
        const { error } = await supabase.from('products').insert(payload);
        if (error) throw error;
        showToast('Produk berhasil ditambahkan', 'success');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      console.error('Save error:', err);
      showToast('Gagal menyimpan produk', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!confirm(`Hapus produk "${product.name}"?`)) return;
    const { error } = await supabase.from('products').delete().eq('id', product.id);
    if (error) {
      showToast('Gagal menghapus produk', 'error');
    } else {
      showToast('Produk berhasil dihapus', 'success');
      fetchProducts();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5 sm:mb-8 gap-3">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-noir-50">Kelola Produk</h1>
        <button onClick={openCreate} className="btn-gold flex items-center gap-2 text-sm px-4 py-2.5">
          <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Tambah Produk</span><span className="sm:hidden">Tambah</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 skeleton rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-noir-700 text-left text-noir-400 text-xs sm:text-sm">
                  <th className="p-3 sm:p-4 font-medium">Produk</th>
                  <th className="p-3 sm:p-4 font-medium">Kategori</th>
                  <th className="p-3 sm:p-4 font-medium">Harga</th>
                  <th className="p-3 sm:p-4 font-medium">Stok</th>
                  <th className="p-3 sm:p-4 font-medium">Status</th>
                  <th className="p-3 sm:p-4 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b border-noir-700/50 hover:bg-noir-700/30 transition-colors">
                    <td className="p-3 sm:p-4">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="w-10 h-12 sm:w-12 sm:h-14 rounded-lg overflow-hidden bg-noir-700 flex-shrink-0">
                          {product.images[0] && (
                            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-noir-50 text-xs sm:text-sm font-medium line-clamp-1">{product.name}</p>
                          {product.featured && <span className="text-[10px] sm:text-xs text-gold-400">Featured</span>}
                        </div>
                      </div>
                    </td>
                    <td className="p-3 sm:p-4 text-noir-300 text-xs sm:text-sm capitalize">{product.category?.name || '-'}</td>
                    <td className="p-3 sm:p-4">
                      <span className="text-gold-400 text-xs sm:text-sm font-medium">{formatPrice(product.sale_price ?? product.price)}</span>
                      {product.sale_price && (
                        <span className="text-noir-500 text-[10px] sm:text-xs line-through block">{formatPrice(product.price)}</span>
                      )}
                    </td>
                    <td className="p-3 sm:p-4">
                      <span className={`text-xs sm:text-sm ${product.stock < 5 ? 'text-red-400' : 'text-noir-300'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="p-3 sm:p-4">
                      <span className={`text-[10px] sm:text-xs px-2 sm:px-2.5 py-1 rounded-full ${
                        product.status === 'active' ? 'text-green-400 bg-green-400/10' : 'text-noir-400 bg-noir-700'
                      }`}>
                        {product.status === 'active' ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="p-3 sm:p-4">
                      <div className="flex items-center justify-end gap-1 sm:gap-2">
                        <button onClick={() => openEdit(product)} className="p-1.5 sm:p-2 text-noir-400 hover:text-gold-400 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(product)} className="p-1.5 sm:p-2 text-noir-400 hover:text-red-400 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {products.length === 0 && (
            <p className="text-noir-400 text-center py-12">Belum ada produk</p>
          )}
        </div>
      )}

      {/* Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Produk' : 'Tambah Produk'} maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-noir-300 mb-1.5">Nama Produk</label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-sm text-noir-300 mb-1.5">Deskripsi</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field min-h-[80px]" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm text-noir-300 mb-1.5">Harga (Rp)</label>
              <input type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm text-noir-300 mb-1.5">Harga Diskon (Rp)</label>
              <input type="number" value={form.sale_price} onChange={(e) => setForm({ ...form, sale_price: e.target.value })} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm text-noir-300 mb-1.5">URL Gambar (satu per baris)</label>
            <textarea value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} className="input-field min-h-[80px]" placeholder="https://..." />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm text-noir-300 mb-1.5">Kategori</label>
              <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input-field">
                <option value="">Pilih kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-noir-300 mb-1.5">Stok</label>
              <input type="number" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm text-noir-300 mb-1.5">Ukuran (pisah koma)</label>
              <input type="text" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="input-field" placeholder="S, M, L, XL" />
            </div>
            <div>
              <label className="block text-sm text-noir-300 mb-1.5">Warna (pisah koma)</label>
              <input type="text" value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} className="input-field" placeholder="Hitam, Putih, Navy" />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <div className="flex-1">
              <label className="block text-sm text-noir-300 mb-1.5">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </div>
            <label className="flex items-center gap-2 sm:mt-7 cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="w-4 h-4 accent-gold-400" />
              <span className="text-sm text-noir-300">Featured</span>
            </label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-gold flex-1">
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button type="button" onClick={() => setShowModal(false)} className="btn-ghost">Batal</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
