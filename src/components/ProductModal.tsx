import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { formatEgp } from '../data/bakeryData';
import { Product, ProductVariant } from '../types/bakery';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0]);
      setQuantity(1);
      setAddedFeedback(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product || !selectedVariant) return null;

  const totalEgp = selectedVariant.priceEgp * quantity;

  const handleConfirmAdd = () => {
    onAddToCart(product, selectedVariant, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => {
      onClose();
    }, 550);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2A1C12]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#FBF4E2] text-[#2A1C12] rounded-2xl overflow-hidden border border-[#5A3418]/25 shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق النافذة"
          className="absolute top-4 left-4 z-10 w-10 h-10 rounded-full bg-[#FBF4E2]/90 text-[#5A3418] hover:bg-[#5A3418] hover:text-[#FBF4E2] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 items-stretch">
          {/* Gallery side */}
          <div className="bg-[#E9DEC8] min-h-[260px] md:min-h-full">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Contiguous Purchase Module */}
          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#5A3418]/80">
                <span>{product.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{product.weight}</span>
                <span aria-hidden="true">·</span>
                <span>{product.bakeNote}</span>
              </div>

              <h3 id="pdp-modal-title" className="mt-2 d text-3xl sm:text-4xl text-[#5A3418]">
                {product.name}
              </h3>

              <p className="mt-3 text-sm sm:text-base text-[#2A1C12]/85 leading-relaxed">
                {product.description}
              </p>

              <div className="mt-4 pt-4 border-t border-[#5A3418]/15">
                <div className="text-xs font-bold text-[#5A3418] mb-1">المكوّنات الطبيعية</div>
                <p className="text-xs sm:text-sm text-[#2A1C12]/75 leading-relaxed">
                  {product.ingredients}
                </p>
              </div>

              {/* Pack Size / Variant Selector */}
              <div className="mt-5">
                <div className="text-xs font-bold text-[#5A3418] mb-2.5">اختر الحجم أو البوكس</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.variants.map((variant) => {
                    const active = variant.id === selectedVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`p-3 rounded-xl border text-right transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#5A3418] text-[#FBF4E2] border-[#5A3418]'
                            : 'bg-[#F6EEDF] text-[#2A1C12] border-[#5A3418]/20 hover:border-[#5A3418]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold">{variant.label}</span>
                          <span className="text-sm font-extrabold tabular-nums">
                            {formatEgp(variant.priceEgp)}
                          </span>
                        </div>
                        {variant.note && (
                          <div
                            className={`text-xs mt-0.5 ${
                              active ? 'text-[#F1D58A]' : 'text-[#8B4B1F] font-semibold'
                            }`}
                          >
                            {variant.note}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quantity & Confirm Buy CTA */}
            <div className="mt-6 pt-5 border-t border-[#5A3418]/20 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex items-center justify-between sm:justify-center gap-3 bg-[#F6EEDF] border border-[#5A3418]/20 rounded-full px-3 py-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="تقليل الكمية"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A3418] hover:bg-[#F1D58A]/60 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-7 text-center font-bold tabular-nums text-base">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="زيادة الكمية"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A3418] hover:bg-[#F1D58A]/60 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirmAdd}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#5A3418] text-[#FBF4E2] hover:bg-[#2A1C12] transition-colors font-bold text-sm sm:text-base cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-5 h-5 text-[#F1D58A]" />
                    <span>تمت الإضافة إلى السلة</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>أضف للسلة · {formatEgp(totalEgp)}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
