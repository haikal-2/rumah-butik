import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Category } from '../../types';
import { useToast } from '../../context/ToastContext';
import { slugify } from '../../lib/utils';
import Modal from '../../components/Modal';

export default function AdminCategories() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', image_url: '' });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    const { data } = await supabase.from('categories').select('*').order('name');
    setCategories((data as Category[]) || []);
    setLoading(false);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', image_url: '' });
    setShowModal(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({ name: cat.name, description: cat.description || '', image_url: cat.image_url || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      slug: slugify(form.name),
      description: form.description || null,
      image_url: form.image_url || null,
    };
    try {
      if (editing) {
        const { error } = await supabase.from('categories').update(payload).eq('id', editing.id);
        if (error) throw error;
        showToast('Kategori berhasil diperbarui', 'success');
      } else {
        const { error } = await supabase.from('categories').insert(payload);
        if (error) throw error;
        showToast('Kategori berhasil ditambahkan', 'success');
      }
      setShowModal(false);
      fetchCategories();
    } catch {
      showToast('Gagal menyimpan kategori', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!confirm(`Hapus kategori "${cat.name}"?`)) return;
    const { error } = await supabase.from('categories').delete().eq('id', cat.id);
    if (error) {
      showToast('Gagal menghapus kategori', 'error');
    } else {
      showToast('Kategori berhasil dihapus', 'success');
      fetchCategories();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5 sm:mb-8 gap-3">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-noir-50">Kelola Kategori</h1>
        <button onClick={openCreate} className="btn-gold flex items-center gap-2 text-sm px-4 py-2.5">
          <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Tambah Kategori</span><span className="sm:hidden">Tambah</span>
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 skeleton rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {categories.map((cat) => (
            <div key={cat.id} className="card p-4 sm:p-5 card-hover">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-noir-700 flex-shrink-0">
                  {cat.image_url && <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif text-base sm:text-lg text-noir-50">{cat.name}</h3>
                  <p className="text-noir-400 text-xs sm:text-sm line-clamp-2 mt-1">{cat.description || '-'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-noir-700">
                <button onClick={() => openEdit(cat)} className="btn-ghost text-xs sm:text-sm flex items-center gap-1.5">
                  <Pencil className="w-4 h-4" /> Edit
                </button>
                <button onClick={() => handleDelete(cat)} className="text-xs sm:text-sm text-noir-400 hover:text-red-400 transition-colors flex items-center gap-1.5 px-3 py-2">
                  <Trash2 className="w-4 h-4" /> Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Kategori' : 'Tambah Kategori'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-noir-300 mb-1.5">Nama Kategori</label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-sm text-noir-300 mb-1.5">Deskripsi</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field min-h-[80px]" />
          </div>
          <div>
            <label className="block text-sm text-noir-300 mb-1.5">URL Gambar</label>
            <input type="text" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="input-field" placeholder="https://..." />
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
