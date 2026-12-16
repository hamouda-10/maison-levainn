import React from 'react';
import { FILM_ASSETS } from '../data/bakeryData';

interface VisitSectionProps {
  onNavigate: (target: string) => void;
}

export const VisitSection: React.FC<VisitSectionProps> = ({ onNavigate }) => {
  return (
    <section
      id="visit"
      className="bg-[#CFE0F4] text-[#2A1C12] py-12 sm:py-16 px-5 sm:px-14 lg:px-16"
    >
      <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-stretch">
        {/* Right column in RTL: Info */}
        <div className="flex flex-col justify-between">
          <div>
            <h2 className="rv d text-4xl sm:text-6xl lg:text-[72px] text-[#5A3418] leading-[1.15]">
              تَعالَ جائعاً.
              <br />
              وغادِر دافئاً.
            </h2>

            <div className="rv mt-7 pt-6 border-t-[1.5px] border-[#5A3418]/35 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10">
              <div className="sm:border-l-[1.5px] sm:border-[#5A3418]/30 sm:pl-6">
                <h5 className="text-sm sm:text-base font-extrabold text-[#5A3418]">
                  فروع المخبز
                </h5>
                <p className="mt-2 text-base sm:text-lg leading-relaxed text-[#2A1C12]">
                  ١٤ شارع البرازيل، الزمالك، القاهرة
                  <br />
                  ممر الفورنيه ٩، باريس (المطبخ الأم)
                </p>
              </div>

              <div>
                <h5 className="text-sm sm:text-base font-extrabold text-[#5A3418]">
                  مواعيد العمل والتوصيل
                </h5>
                <p className="mt-2 text-base sm:text-lg leading-relaxed text-[#2A1C12]">
                  الثلاثاء – الأحد · ٧:٠٠ ص – ٨:٠٠ م
                  <br />
                  الإثنين إجازة لتجديد الخميرة
                </p>
              </div>
            </div>
          </div>

          <div className="rv mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('#shop')}
              className="pill"
            >
              اطلب توصيل ساخن الآن
            </button>
            <span className="text-xs sm:text-sm font-bold text-[#5A3418]">
              توصيل سريع للقاهرة والجيزة خلال ٤٥ دقيقة
            </span>
          </div>
        </div>

        {/* Left column in RTL: Interior room photo */}
        <div className="rv overflow-hidden rounded-xl min-h-[240px] lg:min-h-[375px]">
          <img
            src={FILM_ASSETS.roomStill}
            alt="داخل مخبز ميزون لوفان: مقعد النافذة، المنضدة الرخامية، ورفوف الخبز الطازج"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  );
};
