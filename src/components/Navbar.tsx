import { Globe, MessageCircle } from 'lucide-react';
import { Language, RESORT_BRAND } from '../data/resortData';

interface NavbarProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onOpenBooking: () => void;
}

export function Navbar({ lang, onChangeLang, onOpenBooking }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#F7F6F2]/95 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a
          href="#home"
          className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#17211F] truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5C53] rounded-sm"
        >
          {lang === 'ur' ? RESORT_BRAND.nameUr : RESORT_BRAND.nameEn}
        </a>

        <nav
          aria-label={lang === 'ur' ? 'صفحہ نیویگیشن' : 'Primary navigation'}
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-stone-600"
        >
          <a href="#home" className="hover:text-[#17211F] transition-colors whitespace-nowrap">
            {lang === 'ur' ? 'ہوم' : 'Home'}
          </a>
          <a href="#about" className="hover:text-[#17211F] transition-colors whitespace-nowrap">
            {lang === 'ur' ? 'تعارف و خصوصیات' : 'About Resort'}
          </a>
          <a href="#rooms" className="hover:text-[#17211F] transition-colors whitespace-nowrap">
            {lang === 'ur' ? 'کمروں کی تفصیل' : 'Room Availability'}
          </a>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Language switch"
            className="inline-flex items-center gap-1 p-1 bg-stone-200/80 border border-stone-300/70 rounded-lg shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-stone-600 mx-1 hidden sm:block" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-white text-[#17211F] shadow-sm'
                  : 'text-stone-600 hover:text-[#17211F]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('ur')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'ur'
                  ? 'bg-white text-[#17211F] shadow-sm'
                  : 'text-stone-600 hover:text-[#17211F]'
              }`}
            >
              اردو
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenBooking}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{lang === 'ur' ? 'واٹس ایپ بکنگ' : 'Book Now'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
