import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Tags, ClipboardList, ArrowLeft, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate('/login');
      } else if (profile && !profile.is_admin) {
        navigate('/');
      }
    }
  }, [user, profile, loading, navigate]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  if (loading || !user || (profile && !profile.is_admin)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-noir-400">Memuat...</p>
      </div>
    );
  }

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { to: '/admin/products', label: 'Produk', icon: Package },
    { to: '/admin/categories', label: 'Kategori', icon: Tags },
    { to: '/admin/orders', label: 'Pesanan', icon: ClipboardList },
  ];

  const isActive = (item: typeof navItems[0]) => {
    if (item.exact) return location.pathname === item.to;
    return location.pathname.startsWith(item.to);
  };

  return (
    <div className="min-h-screen bg-noir-900 flex">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'fixed inset-0 z-50' : 'hidden'
        } lg:block lg:static lg:z-auto`}
      >
        {sidebarOpen && (
          <div className="absolute inset-0 bg-noir-950/80 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}
        <div className="relative w-16 sm:w-64 h-full bg-noir-950 border-r border-noir-700 flex flex-col transition-all duration-300">
          <div className="p-4 sm:p-6 border-b border-noir-700">
            <Link to="/" className="block">
              <h1 className="font-serif text-base sm:text-xl font-bold text-gradient-gold">Rumah Butik</h1>
              <p className="text-[10px] sm:text-xs text-noir-500 mt-1 hidden sm:block">Admin Panel</p>
            </Link>
          </div>
          <nav className="flex-1 p-2 sm:p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm transition-colors ${
                    isActive(item)
                      ? 'bg-gold-400/10 text-gold-400 border border-gold-400/30'
                      : 'text-noir-300 hover:bg-noir-800'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" /> <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="p-2 sm:p-4 border-t border-noir-700">
            <Link to="/" className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-2.5 rounded-lg text-xs sm:text-sm text-noir-300 hover:text-gold-400 hover:bg-noir-800 transition-colors">
              <ArrowLeft className="w-4 h-4 flex-shrink-0" /> <span className="hidden sm:inline">Kembali ke Toko</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden glass border-b border-noir-700 px-4 h-16 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-noir-50">
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <span className="font-serif text-lg text-gold-400">Admin Panel</span>
          <div className="w-6" />
        </header>

        <main className="flex-1 p-3 sm:p-4 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
