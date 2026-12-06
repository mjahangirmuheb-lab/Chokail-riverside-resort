import { ShieldCheck, Sparkles, Trees, Users, Waves } from 'lucide-react';
import { Language } from '../data/resortData';

interface ResortOverviewSectionProps {
  lang: Language;
}

export function ResortOverviewSection({ lang }: ResortOverviewSectionProps) {
  const isUrdu = lang === 'ur';

  const highlights = [
    {
      icon: Waves,
      titleUr: 'دلکش نظارے',
      titleEn: 'Breathtaking Views',
      descUr:
        'ہوٹل کے بالکل ساتھ بہتا ہوا شفاف دریا اور سرسبز و شاداب پارک جو آپ کی آنکھوں اور روح کو تازگی بخشتا ہے۔',
      descEn:
        'Crystal-clear waters of the Chokail River flowing right beside the resort, surrounded by lush green parkland that revives your eyes and soul.',
      tagUr: 'شفاف دریا و پارک',
      tagEn: 'River & Greenery',
    },
    {
      icon: Users,
      titleUr: 'فیملی کے لیے بہترین ماحول',
      titleEn: 'Family-First Ambience',
      descUr:
        'دریا کے کنارے فیملیز کے بیٹھنے اور قدرتی حسن سے لطف اندوز ہونے کے لیے مخصوص اور آرام دہ جگہیں۔',
      descEn:
        'Dedicated, comfortable riverside seating spots arranged specially for families to sit, relax, and absorb the serene natural beauty.',
      tagUr: 'محفوظ و مخصوص نشستیں',
      tagEn: 'Private Family Seating',
    },
    {
      icon: ShieldCheck,
      titleUr: 'مکمل تحفظ اور آرام',
      titleEn: 'Complete Peace & Security',
      descUr:
        'ایک پُرامن اور محفوظ ماحول جہاں آپ اپنے پیاروں کے ساتھ یادگار لمحات گزار سکتے ہیں۔',
      descEn:
        'A peaceful, secure, and gated setting where you can share unforgettable moments with your loved ones with complete peace of mind.',
      tagUr: 'پرسکون و محفوظ قیام',
      tagEn: 'Secure Haven',
    },
  ];

  return (
    <section id="about" className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Introduction Card */}
        <div className="relative overflow-hidden rounded-3xl bg-white border border-stone-200/90 shadow-sm p-6 sm:p-10 lg:p-12 mb-8 sm:mb-10">
          {/* Subtle Ambient Decorative Gradient Accent */}
          <div
            className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-emerald-100/40 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute bottom-0 left-0 -mb-12 -ml-12 w-80 h-80 bg-stone-200/50 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-4xl">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#0D5C53] text-xs sm:text-sm font-medium mb-4">
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
              <span>
                {isUrdu
                  ? 'قدرت کی آغوش میں ایک پُرسکون اور محفوظ قیام گاہ'
                  : "A Peaceful & Secure Sanctuary in Nature's Lap"}
              </span>
            </div>

            {/* Headline */}
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#17211F] mb-4 sm:mb-5 leading-[1.25]"
            >
              {isUrdu ? (
                <>
                  <span>چوکیل ریور سائیڈ فیملی ریزورٹ</span>
                  <span className="block text-lg sm:text-xl font-normal text-stone-600 mt-1">
                    قدرت کی آغوش میں ایک پُرسکون اور محفوظ قیام گاہ
                  </span>
                </>
              ) : (
                <>
                  <span>Chokail Riverside Family Resort</span>
                  <span className="block text-lg sm:text-xl font-normal text-stone-600 mt-1">
                    A Peaceful and Secure Sanctuary in Nature’s Lap
                  </span>
                </>
              )}
            </h2>

            {/* Narrative Body Text */}
            <p className="text-base sm:text-lg text-stone-700 leading-relaxed sm:leading-loose">
              {isUrdu
                ? 'دریائے چوکیل کے کنارے، انتہائی محفوظ ماحول اور پُرفضا مقام پر واقع چوکیل ریور سائیڈ فیملی ریزورٹ سیاحوں اور بالخصوص فیملیز کے لیے ایک مثالی انتخاب ہے۔ چوکیل کی خوبصورت وادیوں کی سیر کو نکلنے والوں کے لیے یہ ریزورٹ ایک بہترین بیس کیمپ کی حیثیت رکھتا ہے۔'
                : 'Situated along the banks of the Chokail River in a safe, pristine, and scenic environment, Chokail Riverside Family Resort is an ideal choice for travelers and families alike. For those exploring the mesmerizing valleys and trails of Chokail, Bahrain, this resort serves as the perfect base camp.'}
            </p>
          </div>
        </div>

        {/* Highlight Cards Header */}
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-2 h-6 bg-[#0D5C53] rounded-full" aria-hidden="true" />
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#17211F]">
            {isUrdu ? 'ہماری نمایاں خصوصیات' : 'Our Key Highlights'}
          </h3>
        </div>

        {/* 3 Prominent Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {highlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="group relative rounded-2xl bg-white border border-stone-200/90 p-6 sm:p-7 flex flex-col justify-between transition-all duration-200 hover:shadow-md hover:border-emerald-300/80"
              >
                <div>
                  {/* Icon & Badge Row */}
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#0D5C53] group-hover:bg-[#0D5C53] group-hover:text-white transition-colors duration-200">
                      <Icon className="w-6 h-6 shrink-0" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-medium text-[#0D5C53] bg-emerald-50/70 border border-emerald-100/80 px-2.5 py-1 rounded-full">
                      {isUrdu ? item.tagUr : item.tagEn}
                    </span>
                  </div>

                  {/* Title */}
                  <h4 className="font-display text-lg sm:text-xl font-semibold text-[#17211F] mb-2.5 group-hover:text-[#0D5C53] transition-colors">
                    {isUrdu ? item.titleUr : item.titleEn}
                  </h4>

                  {/* Description */}
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {isUrdu ? item.descUr : item.descEn}
                  </p>
                </div>

                {/* Subtle Bottom Accent Indicator */}
                <div className="mt-6 pt-4 border-t border-stone-100 flex items-center gap-1.5 text-xs text-[#0D5C53] font-medium">
                  <Trees className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                  <span>
                    {isUrdu
                      ? 'چوکیل سیرئی، بحرین سوات'
                      : 'Chokail Serai, Bahrain, Swat'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
