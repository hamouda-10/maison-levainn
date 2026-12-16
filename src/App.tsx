import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Check, ShoppingBag } from 'lucide-react';
import { ScrollFilmHero } from './components/ScrollFilmHero';
import { StickyNav } from './components/StickyNav';
import { MenuAndShopSection } from './components/MenuAndShopSection';
import { FeatureSection } from './components/FeatureSection';
import { VisitSection } from './components/VisitSection';
import { FooterSection } from './components/FooterSection';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { formatEgp } from './data/bakeryData';
import { CartItem, OrderRecord, Product, ProductVariant } from './types/bakery';

const CART_STORAGE_KEY = 'maison_levain_eg_cart_v1';
const ORDERS_STORAGE_KEY = 'maison_levain_eg_orders_v1';

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [pastFilmHero, setPastFilmHero] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Persist cart and order history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  // Lenis smooth scrolling (disabled under prefers-reduced-motion)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis scroll when drawers/modals are open
  useEffect(() => {
    const anyModalOpen = Boolean(selectedProduct || cartOpen || checkoutOpen);
    if (anyModalOpen) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [selectedProduct, cartOpen, checkoutOpen]);

  // IntersectionObserver scroll reveal (.rv -> .rv.in with 0.08s sibling stagger)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.rv'));
    if (reduced || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((n) => n.classList.add('in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const newlyVisible = entries.filter((e) => e.isIntersecting);
        newlyVisible.forEach((entry, idx) => {
          const el = entry.target as HTMLElement;
          el.style.transitionDelay = `${(idx * 0.08).toFixed(2)}s`;
          el.classList.add('in');
          observer.unobserve(el);
        });
      },
      { rootMargin: '0px 0px -8% 0px' }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);

  const handleNavigate = useCallback((target: string) => {
    const el = document.querySelector<HTMLElement>(target);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.6 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  const handleAddToCart = useCallback(
    (product: Product, variant: ProductVariant, quantity = 1) => {
      const key = `${product.id}_${variant.id}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            variantId: variant.id,
            name: product.name,
            variantLabel: variant.label,
            unitPriceEgp: variant.priceEgp,
            quantity,
            image: product.image,
          },
        ];
      });
      showToast(`أُضيف ${product.name} (${variant.label}) إلى السلة`);
    },
    [showToast]
  );

  const handleQuickAddDefault = useCallback(
    (product: Product) => {
      handleAddToCart(product, product.variants[0], 1);
    },
    [handleAddToCart]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleOrderComplete = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setAppliedPromo(null);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotalEgp = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPriceEgp * item.quantity, 0),
    [cart]
  );

  return (
    <div className="min-h-screen bg-[#2A1C12] text-[#2A1C12]">
      <StickyNav
        visible={pastFilmHero}
        cartCount={cartCount}
        cartSubtotalEgp={cartSubtotalEgp}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />

      <main>
        <ScrollFilmHero
          onNavigate={handleNavigate}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
          onQuickAdd={handleQuickAddDefault}
          onSelectProduct={setSelectedProduct}
          onFilmProgress={setPastFilmHero}
        />

        <MenuAndShopSection
          onAddToCart={handleAddToCart}
          onSelectProduct={setSelectedProduct}
          onNavigate={handleNavigate}
        />

        <FeatureSection />

        <VisitSection onNavigate={handleNavigate} />
      </main>

      <FooterSection
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* Interactive Product Detail Modal */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-over Cart & Past Orders Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        orders={orders}
        appliedPromo={appliedPromo}
        onApplyPromo={setAppliedPromo}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
        onBrowseShop={() => handleNavigate('#shop')}
      />

      {/* Egyptian Local Currency Checkout Modal */}
      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        appliedPromo={appliedPromo}
        onClose={() => setCheckoutOpen(false)}
        onOrderComplete={handleOrderComplete}
      />

      {/* Subtle Add-to-Cart Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-3 px-4 py-3 rounded-full bg-[#2A1C12] text-[#FBF4E2] shadow-xl border border-[#F1D58A]/30">
          <Check className="w-4 h-4 text-[#F1D58A] shrink-0" />
          <span className="text-xs sm:text-sm font-bold">{toastMsg}</span>
          <button
            type="button"
            onClick={() => {
              setToastMsg(null);
              setCartOpen(true);
            }}
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#F1D58A] hover:underline cursor-pointer mr-1 whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>السلة ({formatEgp(cartSubtotalEgp)})</span>
          </button>
        </div>
      )}
    </div>
  );
}
