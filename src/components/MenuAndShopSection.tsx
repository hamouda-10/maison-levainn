import React, { useMemo, useState } from 'react';
import { Check, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { CATEGORIES, PRODUCTS, formatEgp } from '../data/bakeryData';
import { Product, ProductCategory, ProductVariant } from '../types/bakery';

interface MenuAndShopSectionProps {
  onAddToCart: (product: Product, variant: ProductVariant, quantity?: number) => void;
  onSelectProduct: (product: Product) => void;
  onNavigate: (target: string) => void;
}

type SortMode = 'featured' | 'price_asc' | 'price_desc';

export const MenuAndShopSection: React.FC<MenuAndShopSectionProps> = ({
  onAddToCart,
  onSelectProduct,
  onNavigate,
}) => {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const menuLeft = useMemo(
    () => PRODUCTS.filter((p) => p.featuredInMenu && p.menuColumn === 'left'),
    []
  );
  const menuRight = useMemo(
    () => PRODUCTS.filter((p) => p.featuredInMenu && p.menuColumn === 'right'),
    []
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      const matchesCat = activeCategory === 'all' || p.category === activeCategory;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    if (sortMode === 'price_asc') {
      list = [...list].sort((a, b) => a.priceEgp - b.priceEgp);
    } else if (sortMode === 'price_desc') {
      list = [...list].sort((a, b) => b.priceEgp - a.priceEgp);
    }
    return list;
  }, [activeCategory, searchQuery, sortMode]);

  const getActiveVariant = (product: Product): ProductVariant => {
    const chosenId = selectedVariants[product.id];
    return product.variants.find((v) => v.id === chosenId) || product.variants[0];
  };

  const handleQuickAdd = (product: Product, variant: ProductVariant) => {
    onAddToCart(product, variant, 1);
    const key = `${product.id}_${variant.id}`;
    setJustAddedKey(key);
    window.setTimeout(() => {
      setJustAddedKey((curr) => (curr === key ? null : curr));
    }, 1100);
  };

  return (
    <>
      {/* SECTION 1: Signature Butter Morning Menu */}
      <section
        id="menu"
        className="bg-[#F1D58A] text-[#2A1C12] py-14 sm:py-20 px-5 sm:px-14 lg:px-16"
      >
        <div className="max-w-[1380px] mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 lg:gap-12">
            <h2 className="d rv text-[#5A3418] text-5xl sm:text-6xl lg:text-[82px] leading-[1.15]">
              دافئ في السابعة.
              <br />
              ينفد قبل الظهيرة.
            </h2>
            <p className="rv max-w-[430px] text-base sm:text-lg leading-relaxed text-[#2A1C12]/90 lg:mt-4">
              تشكيلة صباحية يومية من المخبوزات الباريسية الأصيلة، تُحضّر على دفعات صغيرة بالزبدة الفرنسية الفاخرة، ومكوّنات موسمية مختارة، وتخمير طبيعي بطيء.
            </p>
          </div>

          <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-2 gap-x-16 xl:gap-x-20 gap-y-2">
            {/* Right column in RTL (primary classics) */}
            <div className="flex flex-col">
              {menuLeft.map((item) => {
                const defaultVariant = item.variants[0];
                const added = justAddedKey === `${item.id}_${defaultVariant.id}`;
                return (
                  <div
                    key={item.id}
                    className="rv border-t-[1.5px] border-[#5A3418]/40 py-5 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(item)}
                        className="d text-2xl sm:text-[32px] text-[#5A3418] hover:text-[#2A1C12] transition-colors text-right cursor-pointer"
                      >
                        {item.name}
                      </button>
                      <span className="font-bold text-xl sm:text-2xl text-[#5A3418] tabular-nums shrink-0">
                        {formatEgp(item.priceEgp)}
                      </span>
                    </div>
                    <div className="flex items-end justify-between gap-4">
                      <p className="text-sm sm:text-base text-[#2A1C12]/85 leading-relaxed max-w-[440px]">
                        {item.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(item, defaultVariant)}
                        className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#5A3418] hover:text-[#2A1C12] border-b border-[#5A3418]/50 pb-0.5 shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        {added ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>أُضيف</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>أضف للسلة</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="rv mt-8 hidden lg:block">
                <button
                  type="button"
                  onClick={() => onNavigate('#shop')}
                  className="pill"
                >
                  تصفّح المتجر الكامل
                </button>
              </div>
            </div>

            {/* Left column in RTL */}
            <div className="flex flex-col">
              {menuRight.map((item) => {
                const defaultVariant = item.variants[0];
                const added = justAddedKey === `${item.id}_${defaultVariant.id}`;
                return (
                  <div
                    key={item.id}
                    className="rv border-t-[1.5px] border-[#5A3418]/40 py-5 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(item)}
                        className="d text-2xl sm:text-[32px] text-[#5A3418] hover:text-[#2A1C12] transition-colors text-right cursor-pointer"
                      >
                        {item.name}
                      </button>
                      <span className="font-bold text-xl sm:text-2xl text-[#5A3418] tabular-nums shrink-0">
                        {formatEgp(item.priceEgp)}
                      </span>
                    </div>
                    <div className="flex items-end justify-between gap-4">
                      <p className="text-sm sm:text-base text-[#2A1C12]/85 leading-relaxed max-w-[440px]">
                        {item.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(item, defaultVariant)}
                        className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#5A3418] hover:text-[#2A1C12] border-b border-[#5A3418]/50 pb-0.5 shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        {added ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>أُضيف</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>أضف للسلة</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="rv mt-8 lg:hidden">
                <button
                  type="button"
                  onClick={() => onNavigate('#shop')}
                  className="pill w-full"
                >
                  تصفّح المتجر الكامل
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Full Artisanal Egyptian E-Commerce Storefront */}
      <section
        id="shop"
        className="bg-[#FBF4E2] text-[#2A1C12] py-16 sm:py-24 px-5 sm:px-14 lg:px-16 border-t border-[#5A3418]/15"
      >
        <div className="max-w-[1380px] mx-auto">
          {/* Storefront Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#5A3418]/20">
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#5A3418]/80 mb-2">
                الطلب المباشر من الفرن · توصيل مجاني فوق ٥٠٠ ج.م · كود الخصم LEVAIN10
              </p>
              <h2 className="d text-4xl sm:text-6xl text-[#5A3418] leading-tight">
                متجر ميزون لوفان اليومي
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#2A1C12]/80 max-w-md leading-relaxed">
              اختر من بين ١٢ صنفاً طازجاً بالأسعار المصرية، مع خيارات العبوات الفردية وبوكسات التجمعات وخيارات دفع محلية مرنة.
            </p>
          </div>

          {/* Interactive Filter & Search Controls */}
          <div className="mt-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {/* Category Segmented Tabs */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
              role="tablist"
              aria-label="تصنيفات المخبوزات"
            >
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#5A3418] text-[#FBF4E2]'
                        : 'bg-[#F6EEDF] text-[#5A3418] hover:bg-[#F1D58A]/60 border border-[#5A3418]/15'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-[#5A3418]/60 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن كرواسون، فستق، خبز..."
                  aria-label="البحث في منتجات المخبز"
                  className="w-full pr-10 pl-4 py-2.5 rounded-full bg-[#F6EEDF] border border-[#5A3418]/20 text-sm text-[#2A1C12] placeholder:text-[#5A3418]/50 focus:outline-none focus:border-[#5A3418]"
                />
              </div>

              <div className="relative flex items-center">
                <SlidersHorizontal className="w-4 h-4 text-[#5A3418]/70 absolute right-3.5 pointer-events-none" />
                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  aria-label="ترتيب المنتجات"
                  className="appearance-none w-full sm:w-auto pr-10 pl-8 py-2.5 rounded-full bg-[#F6EEDF] border border-[#5A3418]/20 text-sm font-semibold text-[#5A3418] focus:outline-none focus:border-[#5A3418] cursor-pointer"
                >
                  <option value="featured">الأكثر طلباً</option>
                  <option value="price_asc">السعر: من الأقل</option>
                  <option value="price_desc">السعر: من الأعلى</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="mt-12 py-16 text-center bg-[#F6EEDF] border border-[#5A3418]/15 rounded-2xl">
              <p className="d text-3xl text-[#5A3418]">لم نجد مخبوزات مطابقة لبحثك</p>
              <p className="mt-2 text-sm text-[#2A1C12]/75">
                جرّب البحث باسم آخر أو استعرض كل أصناف الفرن اليومية.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="mt-5 pill"
              >
                عرض كل المخبوزات
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product) => {
                const activeVariant = getActiveVariant(product);
                const added = justAddedKey === `${product.id}_${activeVariant.id}`;
                const hasImgError = imgErrors[product.id];

                return (
                  <article
                    key={product.id}
                    className="group bg-[#F6EEDF] border border-[#5A3418]/15 rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {/* Product Photography */}
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-[#E9DEC8] block cursor-pointer text-right"
                      aria-label={`عرض تفاصيل ${product.name}`}
                    >
                      {hasImgError ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F1D58A]/60 to-[#C9B9A3]/60 p-6 text-center">
                          <span className="d text-3xl text-[#5A3418]">{product.name}</span>
                          <span className="mt-1 text-xs text-[#5A3418]/80">{product.categoryLabel}</span>
                        </div>
                      ) : (
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setImgErrors((prev) => ({ ...prev, [product.id]: true }))
                          }
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      )}
                    </button>

                    {/* Card Content */}
                    <div className="p-5 sm:p-6 flex flex-col flex-1">
                      {/* Clean Unboxed Metadata */}
                      <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[#5A3418]/80 font-semibold">
                        <span>{product.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.weight}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.bakeNote}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="mt-2 d text-2xl sm:text-[28px] text-[#5A3418] hover:text-[#2A1C12] transition-colors text-right cursor-pointer"
                      >
                        {product.name}
                      </button>

                      <p className="mt-2 text-sm text-[#2A1C12]/80 leading-relaxed line-clamp-2">
                        {product.description}
                      </p>

                      {/* Variant Selector */}
                      <div className="mt-4 pt-3.5 border-t border-[#5A3418]/15">
                        <div className="flex flex-wrap gap-1.5">
                          {product.variants.map((variant) => {
                            const selected = variant.id === activeVariant.id;
                            return (
                              <button
                                key={variant.id}
                                type="button"
                                onClick={() =>
                                  setSelectedVariants((prev) => ({
                                    ...prev,
                                    [product.id]: variant.id,
                                  }))
                                }
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                  selected
                                    ? 'bg-[#5A3418] text-[#FBF4E2]'
                                    : 'bg-[#FBF4E2] text-[#5A3418] border border-[#5A3418]/20 hover:border-[#5A3418]'
                                }`}
                              >
                                {variant.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Price & Add CTA */}
                      <div className="mt-auto pt-5 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-xl sm:text-2xl font-extrabold text-[#5A3418] tabular-nums">
                            {formatEgp(activeVariant.priceEgp)}
                          </div>
                          {activeVariant.note && (
                            <div className="text-xs font-bold text-[#8B4B1F]">
                              {activeVariant.note}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product, activeVariant)}
                          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                            added
                              ? 'bg-[#2A1C12] text-[#F1D58A]'
                              : 'bg-[#5A3418] text-[#FBF4E2] hover:bg-[#2A1C12]'
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>تمت الإضافة</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              <span>أضف للسلة</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
