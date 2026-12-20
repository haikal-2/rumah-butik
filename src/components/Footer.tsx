import { Link } from 'react-router-dom';
import { Instagram, Facebook, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-noir-950 border-t border-noir-700 mt-10 sm:mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          {/* Brand */}
          <div className="md:col-span-1 col-span-2">
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-gradient-gold mb-2 sm:mb-3">Rumah Butik</h3>
            <p className="text-xs sm:text-sm text-noir-400 leading-relaxed">
              Fashion elegan dan berkualitas untuk setiap momen istimewa Anda.
            </p>
            <div className="flex gap-2 sm:gap-3 mt-3 sm:mt-4">
              <a href="#" className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-noir-800 border border-noir-600 flex items-center justify-center text-noir-300 hover:text-gold-400 hover:border-gold-400 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-noir-800 border border-noir-600 flex items-center justify-center text-noir-300 hover:text-gold-400 hover:border-gold-400 transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-lg text-gold-400 mb-4">Belanja</h4>
            <ul className="space-y-2">
              <li><Link to="/catalog" className="text-sm text-noir-400 hover:text-gold-400 transition-colors">Semua Produk</Link></li>
              <li><Link to="/catalog?category=dress" className="text-sm text-noir-400 hover:text-gold-400 transition-colors">Dress</Link></li>
              <li><Link to="/catalog?category=kebaya" className="text-sm text-noir-400 hover:text-gold-400 transition-colors">Kebaya</Link></li>
              <li><Link to="/catalog?category=gamis" className="text-sm text-noir-400 hover:text-gold-400 transition-colors">Gamis</Link></li>
              <li><Link to="/catalog?category=aksesoris" className="text-sm text-noir-400 hover:text-gold-400 transition-colors">Aksesoris</Link></li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="font-serif text-lg text-gold-400 mb-4">Bantuan</h4>
            <ul className="space-y-2">
              <li><Link to="/account" className="text-sm text-noir-400 hover:text-gold-400 transition-colors">Akun Saya</Link></li>
              <li><Link to="/account?tab=orders" className="text-sm text-noir-400 hover:text-gold-400 transition-colors">Pesanan Saya</Link></li>
              <li><a href="#" className="text-sm text-noir-400 hover:text-gold-400 transition-colors">Kebijakan Pengembalian</a></li>
              <li><a href="#" className="text-sm text-noir-400 hover:text-gold-400 transition-colors">Pengiriman</a></li>
              <li><a href="#" className="text-sm text-noir-400 hover:text-gold-400 transition-colors">FAQ</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif text-lg text-gold-400 mb-4">Kontak</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-noir-400">
                <MapPin className="w-4 h-4 text-gold-400 mt-0.5 flex-shrink-0" />
                Jl. Fashion No. 123, Jakarta, Indonesia
              </li>
              <li className="flex items-center gap-2 text-sm text-noir-400">
                <Phone className="w-4 h-4 text-gold-400 flex-shrink-0" />
                +62 812 3456 7890
              </li>
              <li className="flex items-center gap-2 text-sm text-noir-400">
                <Mail className="w-4 h-4 text-gold-400 flex-shrink-0" />
                info@rumahbutik.com
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-noir-700 text-center">
          <p className="text-xs sm:text-sm text-noir-500">
            &copy; {new Date().getFullYear()} Rumah Butik. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
