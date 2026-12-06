import { useEffect, useState } from 'react';
import { Camera, Globe, MapPin, RotateCcw } from 'lucide-react';
import { Language, prepareRoomPhotoDataUrl, RESORT_BRAND } from '../data/resortData';

interface HeroSectionProps {
  lang: Language;
  isOwner: boolean;
  heroPhotoUrl: string | null;
  onUploadHeroPhoto: (dataUrl: string) => Promise<void>;
  onRemoveHeroPhoto: () => Promise<void>;
  onChangeLang: (lang: Language) => void;
}

const DEFAULT_HERO_IMAGE = '/src/assets/images/hero_swat_riverside_1796544715643.jpg';

export function HeroSection({
  lang,
  isOwner,
  heroPhotoUrl,
  onUploadHeroPhoto,
  onRemoveHeroPhoto,
  onChangeLang,
}: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const activeHeroSrc = heroPhotoUrl || DEFAULT_HERO_IMAGE;

  useEffect(() => {
    setImageError(false);
  }, [heroPhotoUrl]);

  const handleHeroFilePick = async (file?: File) => {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const dataUrl = await prepareRoomPhotoDataUrl(file);
      await onUploadHeroPhoto(dataUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : lang === 'ur'
            ? 'تصویر اپلوڈ نہیں ہو سکی۔'
            : 'Failed to upload hero photo.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    setUploadError(null);
    setUploading(true);
    try {
      await onRemoveHeroPhoto();
    } catch {
      setUploadError(
        lang === 'ur'
          ? 'تصویر بحال نہیں ہو سکی۔'
          : 'Failed to reset hero photo.'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <section id="home" className="pt-4 pb-10 sm:pt-6 sm:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Visual Carrier */}
        <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-[#0F1E1C] min-h-[500px] lg:min-h-[560px] flex flex-col justify-between">
          {!imageError ? (
            <img
              src={activeHeroSrc}
              alt={
                lang === 'ur'
                  ? 'چوکیل ریور سائیڈ فیملی ریزورٹ چوکیل سیرئی بحرین سوات کا خوبصورت منظر'
                  : 'Chokail Riverside Family Resort beside the Chokail River in Bahrain Swat Valley'
              }
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#0F1E1C] via-[#153933] to-[#0D5C53]" />
          )}

          {/* Measured Contrast Scrim */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0B1715]/90 via-[#0B1715]/50 to-[#0B1715]/35"
            aria-hidden="true"
          />

          {/* Top Hero Utility Strip (Location Metadata + Owner Photo Controls + Language Switcher) */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8 lg:px-12">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-stone-100 font-medium">
              <MapPin className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'ur'
                  ? `${RESORT_BRAND.locationUr} · دریائے چوکیل کے کنارے`
                  : RESORT_BRAND.locationEn}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Manual Hero Photo Control (Owner Only) */}
              {isOwner && (
                <div className="inline-flex items-center gap-1.5 p-1 bg-black/45 backdrop-blur-md border border-white/20 rounded-lg">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer whitespace-nowrap">
                    <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {uploading
                        ? lang === 'ur'
                          ? 'اپلوڈ ہو رہی ہے...'
                          : 'Uploading...'
                        : heroPhotoUrl
                          ? lang === 'ur'
                            ? 'مین تصویر تبدیل کریں'
                            : 'Change Main Photo'
                          : lang === 'ur'
                            ? 'مین تصویر تبدیل کریں'
                            : 'Change Main Photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/*"
                      disabled={uploading}
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.currentTarget.value = '';
                        void handleHeroFilePick(file);
                      }}
                    />
                  </label>

                  {heroPhotoUrl && (
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => void handleRemove()}
                      title={
                        lang === 'ur'
                          ? 'اصل تصویر پر بحال کریں'
                          : 'Reset to default resort photo'
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-200 hover:text-red-300 hover:bg-white/10 rounded-md transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                    >
                      <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{lang === 'ur' ? 'اصل تصویر' : 'Reset'}</span>
                    </button>
                  )}
                </div>
              )}

              {/* Interactive Language Switcher inside Hero (not Top Bar) */}
              <div
                role="group"
                aria-label="Language switch"
                className="inline-flex items-center gap-1 p-1 bg-black/35 backdrop-blur-md border border-white/20 rounded-lg"
              >
                <Globe className="w-3.5 h-3.5 text-stone-200 mx-1.5" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onChangeLang('en')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    lang === 'en'
                      ? 'bg-white text-[#17211F]'
                      : 'text-stone-200 hover:text-white'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang('ur')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    lang === 'ur'
                      ? 'bg-white text-[#17211F]'
                      : 'text-stone-200 hover:text-white'
                  }`}
                >
                  اردو
                </button>
              </div>
            </div>
          </div>

          {uploadError && (
            <div className="relative z-10 mx-6 sm:mx-8 lg:mx-12 p-3 bg-red-900/80 border border-red-500/50 text-white rounded-lg text-xs">
              {uploadError}
            </div>
          )}

          {/* Hero Primary Statement */}
          <div className="relative z-10 p-6 sm:p-8 lg:p-12 max-w-3xl">
            <p className="text-xs sm:text-sm text-stone-200 tracking-wide mb-3">
              {lang === 'ur'
                ? 'پُرسکون فیملی قیام · دریائے چوکیل کے کنارے'
                : 'Family Riverside Sanctuary · Bahrain, Swat Valley'}
            </p>

            <h1
              style={{ textWrap: 'balance' }}
              className="font-display text-white font-semibold tracking-tight leading-[1.15] text-[clamp(2.25rem,4.4vw,3.75rem)] mb-4"
            >
              {lang === 'ur' ? RESORT_BRAND.nameUr : RESORT_BRAND.nameEn}
            </h1>

            <p className="text-stone-100/95 text-base sm:text-lg leading-relaxed max-w-2xl">
              {lang === 'ur'
                ? 'چوکیل سیرئی بحرین سوات کے نیلگوں دریا اور سرسبز پہاڑوں کے دامن میں فیملیز کے لیے محفوظ، کشادہ اور پُرسکون قیام گاہ۔'
                : 'Wake up beside the crystal waters of the Chokail River in Chokail Serai, Bahrain. Handcrafted stone cottages, private river-view suites, and warm family hospitality.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
