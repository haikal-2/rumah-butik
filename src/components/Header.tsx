import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, Search, User, Menu, X, LogOut, Package, LayoutDashboard } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { totalItems } = useCart();
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { to: '/catalog', label: 'Semua Produk' },
    { to: '/catalog?category=dress', label: 'Dress' },
    { to: '/catalog?category=kebaya', label: 'Kebaya' },
    { to: '/catalog?category=gamis', label: 'Gamis' },
    { to: '/catalog?category=atasan', label: 'Atasan' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled ? 'glass shadow-lg' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 lg:h-20">
            {/* Mobile menu button */}
            <button
              className="lg:hidden text-noir-50 hover:text-gold-400 transition-colors flex-shrink-0 p-1"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group flex-shrink-0">
              <span className="font-serif text-base sm:text-xl lg:text-2xl font-bold text-gradient-gold tracking-wide">
                Rumah Butik
              </span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-sm font-medium text-noir-200 hover:text-gold-400 transition-colors relative group"
                >
                  {link.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gold-400 group-hover:w-full transition-all duration-300" />
                </Link>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-1 sm:gap-2 lg:gap-4 flex-shrink-0">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="text-noir-50 hover:text-gold-400 transition-colors p-1.5"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* User menu */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="text-noir-50 hover:text-gold-400 transition-colors p-1.5 flex items-center gap-1"
                  >
                    <User className="w-5 h-5" />
                  </button>
                  {userMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                      <div className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-1.5rem)] bg-noir-800 border border-noir-600 rounded-lg shadow-xl py-2 animate-fade-in-down z-50">
                        <div className="px-4 py-2 border-b border-noir-600">
                          <p className="text-sm font-medium text-noir-50 truncate">{profile?.full_name || user.email}</p>
                          <p className="text-xs text-noir-400 truncate">{user.email}</p>
                        </div>
                        <Link to="/account" className="flex items-center gap-2 px-4 py-2.5 text-sm text-noir-200 hover:text-gold-400 hover:bg-noir-700 transition-colors">
                          <User className="w-4 h-4" /> Akun Saya
                        </Link>
                        <Link to="/account?tab=orders" className="flex items-center gap-2 px-4 py-2.5 text-sm text-noir-200 hover:text-gold-400 hover:bg-noir-700 transition-colors">
                          <Package className="w-4 h-4" /> Pesanan Saya
                        </Link>
                        {profile?.is_admin && (
                          <Link to="/admin" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gold-400 hover:bg-noir-700 transition-colors">
                            <LayoutDashboard className="w-4 h-4" /> Dashboard Admin
                          </Link>
                        )}
                        <button
                          onClick={() => { signOut(); navigate('/'); }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-noir-200 hover:text-red-400 hover:bg-noir-700 transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> Keluar
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <Link to="/login" className="text-noir-50 hover:text-gold-400 transition-colors p-1.5">
                  <User className="w-5 h-5" />
                </Link>
              )}

              {/* Cart */}
              <Link to="/cart" className="relative text-noir-50 hover:text-gold-400 transition-colors p-1.5">
                <ShoppingBag className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-gold-400 text-noir-900 text-[10px] font-bold w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Search bar */}
          {searchOpen && (
            <div className="pb-3 sm:pb-4 animate-fade-in-down">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-noir-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari produk..."
                  autoFocus
                  className="w-full bg-noir-800 border border-noir-600 text-noir-50 rounded-lg pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 text-sm sm:text-base focus:outline-none focus:border-gold-400"
                />
              </form>
            </div>
          )}
        </div>
      </header>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 lg:hidden">
          <div className="absolute inset-0 bg-noir-950/80 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="absolute top-14 sm:top-16 left-0 right-0 bg-noir-900 border-y border-noir-700 animate-fade-in-down max-h-[calc(100vh-3.5rem)] sm:max-h-[calc(100vh-4rem)] overflow-y-auto">
            <nav className="flex flex-col p-3 sm:p-4 gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="px-4 py-3 text-noir-200 hover:text-gold-400 hover:bg-noir-800 rounded-lg transition-colors text-sm sm:text-base"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
