import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { formatPrice, getDiscountPercentage } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { showToast } = useToast();

  const effectivePrice = product.sale_price ?? product.price;
  const hasDiscount = product.sale_price !== null && product.sale_price < product.price;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) {
      showToast('Produk ini sedang habis', 'error');
      return;
    }
    const size = product.sizes[0] || 'One Size';
    const color = product.colors[0] || 'Default';
    try {
      await addItem(product, 1, size, color);
      showToast(`${product.name} ditambahkan ke keranjang`);
    } catch {
      showToast('Gagal menambahkan ke keranjang', 'error');
    }
  };

  return (
    <Link to={`/product/${product.slug}`} className="card card-hover group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-noir-700">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {hasDiscount && (
          <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-gold-400 text-noir-900 text-[10px] sm:text-xs font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md">
            -{getDiscountPercentage(product.price, product.sale_price!)}%
          </div>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-noir-900/60 flex items-center justify-center">
            <span className="text-noir-50 font-semibold text-xs sm:text-sm uppercase tracking-wider">Stok Habis</span>
          </div>
        )}
        {product.featured && product.stock > 0 && (
          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-noir-900/80 text-gold-400 text-[10px] sm:text-xs font-semibold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md border border-gold-400/30">
            Featured
          </div>
        )}
        <button
          onClick={handleQuickAdd}
          disabled={product.stock === 0}
          className="absolute bottom-0 left-0 right-0 bg-gold-400 text-noir-900 font-semibold py-2.5 sm:py-3 flex items-center justify-center gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm"
        >
          <ShoppingBag className="w-4 h-4" />
          Tambah ke Keranjang
        </button>
      </div>
      <div className="p-3 sm:p-4">
        <h3 className="font-serif text-sm sm:text-base text-noir-50 line-clamp-1 group-hover:text-gold-400 transition-colors">
          {product.name}
        </h3>
        <div className="mt-1.5 sm:mt-2 flex items-center gap-2 flex-wrap">
          <span className="text-gold-400 font-semibold text-sm sm:text-base">{formatPrice(effectivePrice)}</span>
          {hasDiscount && (
            <span className="text-noir-400 text-xs sm:text-sm line-through">{formatPrice(product.price)}</span>
          )}
        </div>
        {product.colors.length > 0 && (
          <div className="mt-1.5 sm:mt-2 flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((color) => (
              <span
                key={color}
                className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border border-noir-500"
                style={{ backgroundColor: getColorValue(color) }}
                title={color}
              />
            ))}
            {product.colors.length > 4 && (
              <span className="text-[10px] sm:text-xs text-noir-400">+{product.colors.length - 4}</span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}

function getColorValue(color: string): string {
  const colorMap: Record<string, string> = {
    'Hitam': '#0A0A0A',
    'Putih': '#FFFFFF',
    'Navy': '#1B2845',
    'Maroon': '#800000',
    'Merah': '#DC2626',
    'Emas': '#D4AF37',
    'Cream': '#F5F5DC',
    'Sage': '#9CAF88',
    'Dusty': '#C4A882',
    'Emerald': '#047857',
    'Burgundy': '#5C0A20',
  };
  return colorMap[color] || '#666666';
}
