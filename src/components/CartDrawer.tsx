import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  FREE_DELIVERY_THRESHOLD_EGP,
  PROMO_CODES,
  formatEgp,
} from '../data/bakeryData';
import { CartItem, OrderRecord } from '../types/bakery';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  orders: OrderRecord[];
  appliedPromo: string | null;
  onApplyPromo: (code: string | null) => void;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onProceedToCheckout: () => void;
  onBrowseShop: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  orders,
  appliedPromo,
  onApplyPromo,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
  onBrowseShop,
}) => {
  const [activeTab, setActiveTab] = useState<'cart' | 'orders'>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const subtotalEgp = items.reduce(
    (sum, item) => sum + item.unitPriceEgp * item.quantity,
    0
  );
  const promoInfo = appliedPromo ? PROMO_CODES[appliedPromo] : null;
  const discountEgp = promoInfo ? Math.round(subtotalEgp * promoInfo.discountRate) : 0;
  const afterDiscount = Math.max(0, subtotalEgp - discountEgp);
  const qualifiesFreeDelivery = afterDiscount >= FREE_DELIVERY_THRESHOLD_EGP;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD_EGP - afterDiscount);
  const freeProgressPct = Math.min(
    100,
    Math.round((afterDiscount / FREE_DELIVERY_THRESHOLD_EGP) * 100)
  );

  const handleApplyCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) return;
    if (PROMO_CODES[cleaned]) {
      onApplyPromo(cleaned);
      setPromoError('');
      setPromoInput('');
    } else {
      setPromoError('كود غير صحيح — جرّب LEVAIN10 لخصم ١٠٪');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2A1C12]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="سلة المشتريات وطلباتي"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#FBF4E2] text-[#2A1C12] flex flex-col shadow-2xl border-r border-[#5A3418]/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-[#5A3418]/15 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#5A3418]" />
            <h2 className="d text-3xl text-[#5A3418]">سلة المشتريات</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-full hover:bg-[#5A3418]/10 text-[#5A3418] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Tabs: Cart vs Past Orders */}
        <div className="px-5 pt-3 pb-2 border-b border-[#5A3418]/10 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('cart')}
            className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              activeTab === 'cart'
                ? 'bg-[#5A3418] text-[#FBF4E2]'
                : 'bg-[#F6EEDF] text-[#5A3418] hover:bg-[#F1D58A]/50'
            }`}
          >
            السلة الحالية ({items.reduce((acc, i) => acc + i.quantity, 0)})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-[#5A3418] text-[#FBF4E2]'
                : 'bg-[#F6EEDF] text-[#5A3418] hover:bg-[#F1D58A]/50'
            }`}
          >
            طلباتي السابقة ({orders.length})
          </button>
        </div>

        {activeTab === 'cart' ? (
          <>
            {/* Free Delivery Progress */}
            {items.length > 0 && (
              <div className="px-5 py-3 bg-[#F6EEDF] border-b border-[#5A3418]/15">
                <div className="flex items-center gap-2 text-xs font-bold text-[#5A3418]">
                  <Truck className="w-4 h-4 shrink-0" />
                  {qualifiesFreeDelivery ? (
                    <span>مبروك! طلبك مؤهل للتوصيل المجاني داخل القاهرة والجيزة</span>
                  ) : (
                    <span>
                      أضف <strong className="tabular-nums">{formatEgp(remainingForFree)}</strong> للحصول على توصيل مجاني
                    </span>
                  )}
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-[#5A3418]/15 overflow-hidden">
                  <div
                    className="h-full bg-[#5A3418] transition-all duration-300"
                    style={{ width: `${freeProgressPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#F6EEDF] border border-[#5A3418]/15 flex items-center justify-center text-[#5A3418]">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <p className="mt-4 d text-3xl text-[#5A3418]">السلة فارغة حالياً</p>
                  <p className="mt-2 text-sm text-[#2A1C12]/75 max-w-xs">
                    تصفّح مخبوزات الصباح الدافئة بالزبدة الفرنسية والخميرة الطبيعية وأضف ما تشتهيه.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onBrowseShop();
                    }}
                    className="mt-6 pill"
                  >
                    تصفّح المتجر الآن
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-3.5 pb-4 border-b border-[#5A3418]/15"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-xl object-cover bg-[#E9DEC8] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="d text-xl text-[#5A3418] truncate">{item.name}</h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`حذف ${item.name}`}
                          className="text-[#5A3418]/50 hover:text-red-700 transition-colors cursor-pointer p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-[#2A1C12]/70">
                        {item.variantLabel}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 bg-[#F6EEDF] border border-[#5A3418]/20 rounded-full px-2 py-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label="تقليل الكمية"
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[#5A3418] hover:bg-[#F1D58A]/60 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold tabular-nums w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label="زيادة الكمية"
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[#5A3418] hover:bg-[#F1D58A]/60 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="font-extrabold text-sm sm:text-base text-[#5A3418] tabular-nums">
                          {formatEgp(item.unitPriceEgp * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary & Checkout Trigger */}
            {items.length > 0 && (
              <div className="p-5 bg-[#F6EEDF] border-t border-[#5A3418]/20 space-y-4">
                {/* Promo Code Input */}
                {appliedPromo ? (
                  <div className="flex items-center justify-between text-xs font-bold bg-[#F1D58A]/55 text-[#5A3418] px-3 py-2 rounded-lg">
                    <span className="flex items-center gap-1.5">
                      <Check className="w-4 h-4" />
                      تم تطبيق {appliedPromo} ({PROMO_CODES[appliedPromo]?.label})
                    </span>
                    <button
                      type="button"
                      onClick={() => onApplyPromo(null)}
                      className="underline cursor-pointer"
                    >
                      إزالة
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCode} className="space-y-1.5">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-4 h-4 text-[#5A3418]/50 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => {
                            setPromoInput(e.target.value);
                            setPromoError('');
                          }}
                          placeholder="كود الخصم (جرّب LEVAIN10)"
                          className="w-full pr-9 pl-3 py-2 rounded-lg bg-[#FBF4E2] border border-[#5A3418]/20 text-xs sm:text-sm focus:outline-none focus:border-[#5A3418]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-[#5A3418]/15 text-[#5A3418] hover:bg-[#5A3418] hover:text-[#FBF4E2] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        تطبيق
                      </button>
                    </div>
                    {promoError && (
                      <p className="text-xs text-red-700 font-semibold">{promoError}</p>
                    )}
                  </form>
                )}

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#2A1C12]/80">
                    <span>المجموع الفرعي</span>
                    <span className="font-bold tabular-nums">{formatEgp(subtotalEgp)}</span>
                  </div>
                  {discountEgp > 0 && (
                    <div className="flex justify-between text-[#8B4B1F] font-semibold">
                      <span>الخصم ({appliedPromo})</span>
                      <span className="tabular-nums">- {formatEgp(discountEgp)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#2A1C12]/80">
                    <span>التوصيل</span>
                    <span className="font-semibold">
                      {qualifiesFreeDelivery ? 'مجاني (القاهرة والجيزة)' : 'يُحسب عند اختيار المحافظة'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#5A3418]/20 flex justify-between items-baseline">
                    <span className="font-extrabold text-[#5A3418]">الإجمالي المبدئي</span>
                    <span className="text-xl font-extrabold text-[#5A3418] tabular-nums">
                      {formatEgp(afterDiscount)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onProceedToCheckout}
                  className="w-full py-3.5 px-6 rounded-full bg-[#5A3418] text-[#FBF4E2] hover:bg-[#2A1C12] transition-colors font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>إتمام الطلب واختيار الدفع</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          /* Past Orders Tab */
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {orders.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <Package className="w-10 h-10 text-[#5A3418]/50" />
                <p className="mt-3 d text-2xl text-[#5A3418]">لا توجد طلبات سابقة بعد</p>
                <p className="mt-1 text-xs sm:text-sm text-[#2A1C12]/70">
                  ستظهر هنا إيصالات طلباتك وحالة التجهيز فور إتمام أول طلب.
                </p>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.orderNumber}
                  className="p-4 rounded-xl bg-[#F6EEDF] border border-[#5A3418]/20 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-[#5A3418] tabular-nums">
                      طلب رقم {order.orderNumber}
                    </span>
                    <span className="text-xs font-bold text-[#8B4B1F]">
                      مؤكد · قيد التجهيز في الفرن
                    </span>
                  </div>
                  <div className="text-xs text-[#2A1C12]/75">
                    {order.paymentLabel}
                    {order.paymentReference ? ` · مرجع: ${order.paymentReference}` : ''}
                  </div>
                  <div className="pt-2 border-t border-[#5A3418]/15 space-y-1">
                    {order.items.map((it) => (
                      <div key={it.key} className="flex justify-between text-xs text-[#2A1C12]/85">
                        <span>
                          {it.quantity} × {it.name} ({it.variantLabel})
                        </span>
                        <span className="tabular-nums font-semibold">
                          {formatEgp(it.unitPriceEgp * it.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-[#5A3418]/15 flex justify-between items-center text-sm font-extrabold text-[#5A3418]">
                    <span>الإجمالي المدفوع</span>
                    <span className="tabular-nums">{formatEgp(order.totalEgp)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
