import React from 'react';

interface FooterSectionProps {
  onNavigate: (target: string) => void;
  onOpenCart: () => void;
}

export const FooterSection: React.FC<FooterSectionProps> = ({
  onNavigate,
  onOpenCart,
}) => {
  return (
    <footer className="bg-[#2A1C12] text-[#FBF4E2] pt-12 sm:pt-16 px-5 sm:px-14 lg:px-16 overflow-hidden">
      <div className="max-w-[1380px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10 pb-10 border-b border-[#FBF4E2]/15">
          <div>
            <p className="d text-3xl sm:text-4xl text-[#FBF4E2]">
              الأفران تشتعل في الخامسة فجراً.
            </p>
            <p className="mt-3 text-xs sm:text-sm text-[#FBF4E2]/70 max-w-md leading-relaxed">
              وسائل الدفع المحلية المدعومة بالجنيه المصري: فودافون كاش · إنستاباي · فوري باي · بطاقات ميزة وفيزا وماستركارد · الدفع عند الاستلام.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 sm:gap-14 lg:gap-16">
            <div>
              <h6 className="text-xs sm:text-sm font-extrabold text-[#F1D58A] mb-3">
                استكشف
              </h6>
              <ul className="space-y-2 text-sm text-[#FBF4E2]/90">
                <li>
                  <a
                    href="#menu"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('#menu');
                    }}
                    className="hover:opacity-65 transition-opacity"
                  >
                    قائمة الصباح
                  </a>
                </li>
                <li>
                  <a
                    href="#shop"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('#shop');
                    }}
                    className="hover:opacity-65 transition-opacity"
                  >
                    المتجر الإلكتروني
                  </a>
                </li>
                <li>
                  <a
                    href="#bakery"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('#bakery');
                    }}
                    className="hover:opacity-65 transition-opacity"
                  >
                    عجينتنا البطيئة
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h6 className="text-xs sm:text-sm font-extrabold text-[#F1D58A] mb-3">
                الزيارة والطلبات
              </h6>
              <ul className="space-y-2 text-sm text-[#FBF4E2]/90">
                <li>
                  <a
                    href="#visit"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('#visit');
                    }}
                    className="hover:opacity-65 transition-opacity"
                  >
                    الفروع والمواعيد
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="hover:opacity-65 transition-opacity cursor-pointer"
                  >
                    سلة المشتريات
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="hover:opacity-65 transition-opacity cursor-pointer"
                  >
                    متابعة طلباتي
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h6 className="text-xs sm:text-sm font-extrabold text-[#F1D58A] mb-3">
                تواصل معنا
              </h6>
              <ul className="space-y-2 text-sm text-[#FBF4E2]/90">
                <li>
                  <a
                    href="#visit"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('#visit');
                    }}
                    className="hover:opacity-65 transition-opacity"
                  >
                    الزمالك · القاهرة
                  </a>
                </li>
                <li className="tabular-nums text-[#FBF4E2]/80" dir="ltr">
                  +20 10 2845 9100
                </li>
                <li className="text-[#FBF4E2]/70 text-xs">
                  maisonlevain@instapay
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Giant Butter Ruq'ah Wordmark */}
        <div className="pt-6 pb-8 text-center lg:text-right select-none">
          <div
            className="d text-[#F1D58A] whitespace-nowrap leading-[1.02]"
            style={{ fontSize: 'clamp(56px, 14vw, 192px)' }}
          >
            ميزون لوفان
          </div>
        </div>
      </div>
    </footer>
  );
};
