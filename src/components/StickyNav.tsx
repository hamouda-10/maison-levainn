import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { formatEgp } from '../data/bakeryData';

interface StickyNavProps {
  visible: boolean;
  cartCount: number;
  cartSubtotalEgp: number;
  onNavigate: (target: string) => void;
  onOpenCart: () => void;
}

export const StickyNav: React.FC<StickyNavProps> = ({
  visible,
  cartCount,
  cartSubtotalEgp,
  onNavigate,
  onOpenCart,
}) => {
  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="bg-[#FBF4E2]/95 backdrop-blur-md border-b border-[#5A3418]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-10 h-15 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#film"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#film');
            }}
            className="d text-2xl sm:text-3xl text-[#5A3418] whitespace-nowrap shrink-0"
          >
            ميزون لوفان
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-[#5A3418]" aria-label="أقسام الموقع">
            <a
              href="#menu"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#menu');
              }}
              className="hover:text-[#2A1C12] transition-colors whitespace-nowrap shrink-0"
            >
              قائمة الصباح
            </a>
            <a
              href="#shop"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#shop');
              }}
              className="hover:text-[#2A1C12] transition-colors whitespace-nowrap shrink-0"
            >
              المتجر
            </a>
            <a
              href="#bakery"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#bakery');
              }}
              className="hover:text-[#2A1C12] transition-colors whitespace-nowrap shrink-0"
            >
              عجينتنا
            </a>
            <a
              href="#visit"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#visit');
              }}
              className="hover:text-[#2A1C12] transition-colors whitespace-nowrap shrink-0"
            >
              الزيارة والتوصيل
            </a>
          </nav>

          {/* Zone 3: Single Primary Action (Cart) */}
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#5A3418] text-[#FBF4E2] hover:bg-[#2A1C12] transition-colors text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>السلة ({cartCount})</span>
            {cartSubtotalEgp > 0 && (
              <span className="hidden sm:inline border-r border-[#FBF4E2]/30 pr-2.5 tabular-nums text-[#F1D58A]">
                {formatEgp(cartSubtotalEgp)}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
