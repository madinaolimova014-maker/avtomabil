import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { User } from '../types/rental';

export type ActivePage = 'storefront' | 'orders' | 'admin';

interface HeaderProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onOpenFavorites: () => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  favoritesCount: number;
  cartCount: number;
  currentUser: User | null;
}

export function Header({
  activePage,
  onNavigate,
  onOpenFavorites,
  onOpenCart,
  onOpenAuth,
  favoritesCount,
  cartCount,
  currentUser,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const firstName = currentUser ? currentUser.fullName.trim().split(' ')[0] : '';

  const handleNav = (action: () => void) => {
    action();
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#e2e6ec]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('storefront')}
          className="font-display text-xl font-extrabold tracking-tight text-[#0f1419] whitespace-nowrap shrink-0"
        >
          AvtoLuks
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525b66]">
          <button
            type="button"
            onClick={() => onNavigate('storefront')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activePage === 'storefront'
                ? 'border-[#c81e1e] text-[#0f1419]'
                : 'border-transparent hover:text-[#0f1419]'
            }`}
          >
            Avtopark
          </button>

          <button
            type="button"
            onClick={onOpenFavorites}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#0f1419] transition-colors"
          >
            Sevimlilar{favoritesCount > 0 ? ` (${favoritesCount})` : ''}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#0f1419] transition-colors"
          >
            Savat{cartCount > 0 ? ` (${cartCount})` : ''}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activePage === 'orders'
                ? 'border-[#c81e1e] text-[#0f1419]'
                : 'border-transparent hover:text-[#0f1419]'
            }`}
          >
            Buyurtmalar
          </button>

          {currentUser?.role === 'admin' && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activePage === 'admin'
                  ? 'border-[#c81e1e] text-[#0f1419]'
                  : 'border-transparent hover:text-[#0f1419]'
              }`}
            >
              Admin panel
            </button>
          )}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className={`px-4 py-2 text-sm rounded-lg whitespace-nowrap shrink-0 ${
              currentUser ? 'btn-outline' : 'btn-dark'
            }`}
          >
            {currentUser ? firstName : 'Kirish'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Menyuni ochish"
            className="md:hidden p-2 rounded-lg border border-[#e2e6ec] text-[#0f1419]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Sheet */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-[#e2e6ec] px-5 py-4 flex flex-col gap-3 text-sm font-medium text-[#0f1419]">
          <button
            type="button"
            onClick={() => handleNav(() => onNavigate('storefront'))}
            className="text-left py-2 border-b border-[#eff1f5]"
          >
            Avtopark
          </button>
          <button
            type="button"
            onClick={() => handleNav(onOpenFavorites)}
            className="text-left py-2 border-b border-[#eff1f5]"
          >
            Sevimlilar ({favoritesCount})
          </button>
          <button
            type="button"
            onClick={() => handleNav(onOpenCart)}
            className="text-left py-2 border-b border-[#eff1f5]"
          >
            Savat ({cartCount})
          </button>
          <button
            type="button"
            onClick={() => handleNav(() => onNavigate('orders'))}
            className="text-left py-2 border-b border-[#eff1f5]"
          >
            Buyurtmalar
          </button>
          {currentUser?.role === 'admin' && (
            <button
              type="button"
              onClick={() => handleNav(() => onNavigate('admin'))}
              className="text-left py-2 text-[#c81e1e] font-semibold"
            >
              Admin panel
            </button>
          )}
        </div>
      )}
    </header>
  );
}
