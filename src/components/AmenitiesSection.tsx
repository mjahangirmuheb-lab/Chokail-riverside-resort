import { AMENITIES, Language } from '../data/resortData';

interface AmenitiesSectionProps {
  lang: Language;
  onOpenBooking: () => void;
}

export function AmenitiesSection({ lang, onOpenBooking }: AmenitiesSectionProps) {
  const featured = AMENITIES[0];
  const secondary = AMENITIES.slice(1);

  return (
    <section id="amenities" className="py-16 sm:py-20 border-t border-stone-200/80 bg-[#EFECE6]/55">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#0D5C53] tracking-wide mb-2">
              {lang === 'ur' ? 'ریزورٹ سہولیات' : 'Resort Facilities & Care'}
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#17211F]"
            >
              {lang === 'ur'
                ? 'پُرسکون فیملی سفر کے لیے مکمل انتظامات'
                : 'Designed for Unhurried Family Stays in Swat'}
            </h2>
          </div>

          <p className="text-sm text-stone-600 max-w-md leading-relaxed">
            {lang === 'ur'
              ? 'بجلی، گرم پانی، محفوظ پارکنگ اور دریا کنارے کھانے کی تمام سہولیات ایک ہی چاردیواری کے اندر میسر ہیں۔'
              : 'Every essential from winter heating and silent generator backup to gated parking and riverfront dining is built around traveling families.'}
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Featured Dark Glacial Pine Card (2 columns on desktop) */}
          <div className="lg:col-span-2 bg-[#0F1E1C] text-stone-100 rounded-2xl p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div>
              <div className="text-xs font-medium text-emerald-300 tracking-wide mb-3 tabular-nums">
                {featured.number}. {lang === 'ur' ? 'نمایاں سہولت' : 'Signature Experience'}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mb-4">
                {lang === 'ur' ? featured.titleUr : featured.titleEn}
              </h3>
              <p className="text-stone-300 text-base leading-relaxed max-w-2xl">
                {lang === 'ur' ? featured.detailUr : featured.detailEn}
              </p>
            </div>

            <div className="pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs sm:text-sm text-stone-300">
                {lang === 'ur'
                  ? 'روزانہ ناشتہ، دوپہر اور رات کا تازہ مینو دستیاب'
                  : 'Breakfast 7:30 AM · Riverside Dinner until 10:30 PM'}
              </div>
              <button
                type="button"
                onClick={onOpenBooking}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-[#0F1E1C] bg-white hover:bg-stone-100 rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                {lang === 'ur' ? 'فیملی پلان بُک کریں' : 'Inquire Meal & Stay Plan'}
              </button>
            </div>
          </div>

          {/* Right Vertical Stack Card (Item 02) */}
          <div className="bg-white border border-stone-200 rounded-2xl p-7 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-stone-500 mb-3 tabular-nums">
                {secondary[0].number}
              </div>
              <h3 className="font-display text-xl font-semibold text-[#17211F] mb-3">
                {lang === 'ur' ? secondary[0].titleUr : secondary[0].titleEn}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {lang === 'ur' ? secondary[0].detailUr : secondary[0].detailEn}
              </p>
            </div>
            <p className="mt-6 pt-4 border-t border-stone-100 text-xs text-[#0D5C53] font-medium">
              {lang === 'ur'
                ? 'صرف رہائشی فیملیز کے لیے مختص'
                : 'Private access reserved for staying families'}
            </p>
          </div>

          {/* Bottom Row: Items 03, 04, 05 */}
          {secondary.slice(1).map((item) => (
            <div
              key={item.number}
              className="bg-white border border-stone-200 rounded-2xl p-7 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-medium text-stone-500 mb-3 tabular-nums">
                  {item.number}
                </div>
                <h3 className="font-display text-xl font-semibold text-[#17211F] mb-2.5">
                  {lang === 'ur' ? item.titleUr : item.titleEn}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {lang === 'ur' ? item.detailUr : item.detailEn}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
