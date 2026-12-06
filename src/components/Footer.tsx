import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { Language, RESORT_BRAND } from '../data/resortData';

interface FooterProps {
  lang: Language;
  onOpenBooking: () => void;
}

export function Footer({ lang, onOpenBooking }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0F1E1C] text-stone-300 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-white/10">
          <div>
            <div className="font-display text-xl font-semibold text-white mb-2">
              {lang === 'ur' ? RESORT_BRAND.nameUr : RESORT_BRAND.nameEn}
            </div>
            <p className="text-sm text-stone-400 leading-relaxed max-w-xs">
              {lang === 'ur'
                ? 'چوکیل سیرئی بحرین سوات میں دریائے چوکیل کے کنارے پُرسکون فیملی رہائش اور مہمان نوازی۔'
                : 'Family riverside accommodation in Chokail Serai, Bahrain, Swat Valley.'}
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="font-semibold text-white mb-3">
              {lang === 'ur' ? 'رابطہ اور مقام' : 'Contact & Location'}
            </div>
            <div className="flex items-start gap-2.5 text-stone-300">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {lang === 'ur' ? RESORT_BRAND.locationUr : RESORT_BRAND.locationEn}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-stone-300 tabular-nums">
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <a
                href={`tel:${RESORT_BRAND.whatsappDisplay.replace(/[^0-9]/g, '')}`}
                dir="ltr"
                className="hover:text-white transition-colors"
              >
                {RESORT_BRAND.whatsappDisplay}
              </a>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end justify-between gap-4">
            <div className="flex flex-wrap gap-5 text-sm text-stone-300">
              <a href="#home" className="hover:text-white transition-colors">
                {lang === 'ur' ? 'ہوم' : 'Home'}
              </a>
              <a href="#rooms" className="hover:text-white transition-colors">
                {lang === 'ur' ? 'کمروں کی تفصیل' : 'Rooms'}
              </a>
            </div>

            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'ur' ? 'واٹس ایپ بکنگ ڈیسک' : 'WhatsApp Reservations'}
              </span>
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-400">
          <p className="tabular-nums">
            © {year} {lang === 'ur' ? RESORT_BRAND.nameUr : RESORT_BRAND.nameEn}.{' '}
            {lang === 'ur' ? 'تمام حقوق محفوظ ہیں۔' : 'All rights reserved.'}
          </p>
          <p>
            {lang === 'ur'
              ? 'چوکیل سیرئی · بحرین · سوات'
              : 'Chokail Serai · Bahrain · Swat'}
          </p>
        </div>
      </div>
    </footer>
  );
}
