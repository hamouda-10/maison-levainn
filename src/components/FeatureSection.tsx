import React from 'react';
import { FILM_ASSETS } from '../data/bakeryData';

export const FeatureSection: React.FC = () => {
  return (
    <section
      id="bakery"
      className="relative bg-[#451E0F] overflow-hidden py-0 lg:py-10"
    >
      <div className="max-w-[1440px] mx-auto relative flex flex-col lg:block lg:min-h-[474px]">
        {/* Macro Torn Croissant Photography (positioned left in RTL to mirror original right placement) */}
        <div className="w-full h-[250px] sm:h-[340px] lg:h-full lg:w-[58%] lg:absolute lg:top-0 lg:left-0">
          <img
            src={FILM_ASSETS.macroStill}
            alt="لقطة مقربة لكرواسون ذهبي مقرمش ومورّق من مخبز ميزون لوفان"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[62%_46%]"
          />
        </div>

        {/* Cream Editorial Card */}
        <div className="relative z-10 mx-4 -mt-8 mb-6 lg:m-0 lg:mr-10 lg:my-4 lg:w-[640px] bg-[#F6EEDF] text-[#2A1C12] p-6 sm:p-10 lg:px-12 lg:py-9 shadow-xl">
          <div className="rv text-xs sm:text-sm font-extrabold text-[#5A3418] tracking-wide">
            عجينتنا المميّزة بالخميرة الحية
          </div>

          <h2 className="rv d mt-3 text-4xl sm:text-6xl lg:text-[66px] text-[#5A3418] leading-[1.15]">
            عجينة بطيئة.
            <br />
            مدينة مبكرة.
          </h2>

          <p className="rv mt-5 text-sm sm:text-base lg:text-[17.5px] leading-[1.75] text-[#2A1C12]/90">
            تخمير طبيعي طويل يمنح نكهة أعمق، وقواماً أخفّ، وخبزاً أفضل للهضم. إنّه الوقت، ودرجة الحرارة الدقيقة، والأيادي التي تستيقظ قبل الفجر لصناعته بكل حب.
          </p>

          {/* 3 Craftsmanship Metrics */}
          <div className="rv mt-6 pt-5 border-t-[1.5px] border-[#5A3418]/30 grid grid-cols-3 gap-4 sm:gap-8">
            <div className="border-l-[1.5px] border-[#5A3418]/25 pl-3 sm:pl-5">
              <div className="d text-2xl sm:text-4xl text-[#5A3418] tabular-nums">٧٢ ساعة</div>
              <div className="mt-1.5 text-[11px] sm:text-xs font-extrabold text-[#2A1C12]/80">
                تخمير طبيعي بطيء
              </div>
            </div>

            <div className="border-l-[1.5px] border-[#5A3418]/25 pl-3 sm:pl-5">
              <div className="d text-2xl sm:text-4xl text-[#5A3418] tabular-nums">٢١٢° م</div>
              <div className="mt-1.5 text-[11px] sm:text-xs font-extrabold text-[#2A1C12]/80">
                حرارة الخبز الحجري
              </div>
            </div>

            <div>
              <div className="d text-2xl sm:text-4xl text-[#5A3418] tabular-nums">٥:٠٠ ص</div>
              <div className="mt-1.5 text-[11px] sm:text-xs font-extrabold text-[#2A1C12]/80">
                إشعال الأفران يومياً
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
