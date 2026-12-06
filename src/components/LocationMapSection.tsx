import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Clock, Compass, ExternalLink, MapPin, MessageCircle, Navigation } from 'lucide-react';
import { Language, RESORT_BRAND } from '../data/resortData';

interface LocationMapSectionProps {
  lang: Language;
  onOpenBooking: () => void;
}

interface ResolvedPlaceInfo {
  displayName: string;
  formattedAddress: string;
  position: { lat: number; lng: number };
}

// Generic country-level initial camera center before Places API resolves Bahrain, Swat
const INITIAL_MAP_CENTER = { lat: 33.7, lng: 72.5 };

function isQuotaError(err: unknown): boolean {
  const text = err instanceof Error ? err.message : String(err);
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('QuotaExceededError') ||
    text.includes('429')
  );
}

interface ResortMapCanvasProps {
  lang: Language;
  onPlaceResolved: (info: ResolvedPlaceInfo) => void;
}

function ResortMapCanvas({ lang, onPlaceResolved }: ResortMapCanvasProps) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const status = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedPlaceInfo | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const onPlaceResolvedRef = useRef(onPlaceResolved);

  useEffect(() => {
    onPlaceResolvedRef.current = onPlaceResolved;
  });

  const placesReady = Boolean(placesLib);
  const mapReady = Boolean(map);

  useEffect(() => {
    if (!placesLib || !map) return;

    const requestKey = `bahrain-swat-${lang}`;
    if (lastFetchedKeyRef.current === requestKey) return;
    if (inFlightRef.current?.key === requestKey) return;

    let cancelled = false;

    const runSearch = async () => {
      try {
        // Resolve the real Bahrain / Chokail Serai location from Places API (New)
        const primaryResponse = await placesLib.Place.searchByText({
          textQuery: 'Chokail Serai, Bahrain, Swat, Pakistan',
          fields: ['displayName', 'formattedAddress', 'location', 'viewport'],
          region: 'pk',
          language: lang === 'ur' ? 'ur' : 'en',
          maxResultCount: 1,
        });

        let matchedPlace = primaryResponse.places?.[0];

        if (!matchedPlace?.location) {
          const fallbackResponse = await placesLib.Place.searchByText({
            textQuery: 'Bahrain, Swat, Pakistan',
            fields: ['displayName', 'formattedAddress', 'location', 'viewport'],
            region: 'pk',
            language: lang === 'ur' ? 'ur' : 'en',
            maxResultCount: 1,
          });
          matchedPlace = fallbackResponse.places?.[0];
        }

        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;

        if (matchedPlace?.location) {
          const pos = {
            lat: matchedPlace.location.lat(),
            lng: matchedPlace.location.lng(),
          };
          const info: ResolvedPlaceInfo = {
            displayName:
              lang === 'ur'
                ? RESORT_BRAND.nameUr
                : `${RESORT_BRAND.nameEn}`,
            formattedAddress:
              matchedPlace.formattedAddress ?? RESORT_BRAND.locationEn,
            position: pos,
          };

          setResolvedPlace(info);
          onPlaceResolvedRef.current(info);

          if (matchedPlace.viewport) {
            map.fitBounds(matchedPlace.viewport);
            const currentZoom = map.getZoom();
            if (currentZoom && currentZoom > 14) {
              map.setZoom(14);
            }
          } else {
            map.setCenter(pos);
            map.setZoom(13);
          }
        }
      } catch (err: unknown) {
        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setLookupError(
          lang === 'ur'
            ? 'نقشے کی لوکیشن لوڈ کرنے میں دشواری ہوئی۔'
            : 'Unable to resolve exact map coordinates right now.'
        );
      } finally {
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
      }
    };

    const promise = runSearch();
    inFlightRef.current = { key: requestKey, promise };

    return () => {
      cancelled = true;
    };
  }, [placesReady, mapReady, placesLib, map, lang]);

  const handleCloseInfo = useCallback(() => {
    setInfoOpen(false);
  }, []);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#EFECE6] text-stone-700 p-8 text-center">
        <MapPin className="w-8 h-8 text-[#0D5C53] mb-3" aria-hidden="true" />
        <p className="font-display text-lg font-semibold text-[#17211F] mb-1">
          {lang === 'ur' ? RESORT_BRAND.nameUr : RESORT_BRAND.nameEn}
        </p>
        <p className="text-sm text-stone-600 mb-4">
          {lang === 'ur' ? RESORT_BRAND.locationUr : RESORT_BRAND.locationEn}
        </p>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Bahrain+Swat+Pakistan"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0D5C53] rounded-lg hover:bg-[#094740] transition-colors"
        >
          <span>{lang === 'ur' ? 'گوگل میپس میں کھولیں' : 'Open in Google Maps'}</span>
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <GoogleMap
        defaultCenter={INITIAL_MAP_CENTER}
        defaultZoom={7}
        mapId="DEMO_MAP_ID"
        gestureHandling="greedy"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        {resolvedPlace && (
          <>
            <AdvancedMarker
              ref={markerRef}
              position={resolvedPlace.position}
              onClick={() => setInfoOpen(true)}
              title={resolvedPlace.displayName}
            >
              <Pin
                background="#0D5C53"
                borderColor="#093F39"
                glyphColor="#FFFFFF"
                scale={1.25}
              />
            </AdvancedMarker>

            {infoOpen && marker && (
              <InfoWindow anchor={marker} maxWidth={260} onCloseClick={handleCloseInfo}>
                <div className="p-1 text-[#17211F]">
                  <p className="font-semibold text-sm mb-0.5">
                    {resolvedPlace.displayName}
                  </p>
                  <p className="text-xs text-stone-600 mb-2">
                    {lang === 'ur'
                      ? `${RESORT_BRAND.locationUr} · ${resolvedPlace.formattedAddress}`
                      : resolvedPlace.formattedAddress}
                  </p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${resolvedPlace.position.lat},${resolvedPlace.position.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0D5C53] underline"
                  >
                    <span>{lang === 'ur' ? 'راستہ دیکھیں' : 'Get Directions'}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </InfoWindow>
            )}
          </>
        )}
      </GoogleMap>

      {lookupError && (
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto bg-white/95 border border-stone-200 rounded-lg px-3 py-2 text-xs text-stone-700 shadow-sm">
          {lookupError}
        </div>
      )}
    </div>
  );
}

export function LocationMapSection({ lang, onOpenBooking }: LocationMapSectionProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';
  const [resolvedInfo, setResolvedInfo] = useState<ResolvedPlaceInfo | null>(null);

  const googleMapsSearchUrl = resolvedInfo
    ? `https://www.google.com/maps/search/?api=1&query=${resolvedInfo.position.lat},${resolvedInfo.position.lng}`
    : 'https://www.google.com/maps/search/?api=1&query=Chokail+Serai+Bahrain+Swat+Pakistan';

  return (
    <section
      id="location"
      className="py-16 sm:py-20 border-t border-stone-200/80 bg-[#EFECE6]/55"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium text-[#0D5C53] tracking-wide mb-2">
            {lang === 'ur' ? 'لوکیشن اور گوگل میپ' : 'Location & Directions'}
          </p>
          <h2
            style={{ textWrap: 'balance' }}
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#17211F]"
          >
            {lang === 'ur'
              ? 'چوکیل سیرئی، بحرین، وادیٔ سوات'
              : 'Find Us in Chokail Serai, Bahrain, Swat'}
          </h2>
        </div>

        {/* 2-Column Balanced Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Interactive Google Map Column */}
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl overflow-hidden h-[420px] lg:h-[500px]">
            {apiKey ? (
              <APIProvider
                apiKey={apiKey}
                libraries={['places', 'marker']}
                language={lang === 'ur' ? 'ur' : 'en'}
                region="PK"
              >
                <ResortMapCanvas lang={lang} onPlaceResolved={setResolvedInfo} />
              </APIProvider>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#EFECE6] text-stone-700 p-8 text-center">
                <MapPin className="w-8 h-8 text-[#0D5C53] mb-3" aria-hidden="true" />
                <p className="font-display text-lg font-semibold text-[#17211F] mb-1">
                  {lang === 'ur' ? RESORT_BRAND.nameUr : RESORT_BRAND.nameEn}
                </p>
                <p className="text-sm text-stone-600 mb-4">
                  {lang === 'ur' ? RESORT_BRAND.locationUr : RESORT_BRAND.locationEn}
                </p>
                <a
                  href={googleMapsSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0D5C53] rounded-lg hover:bg-[#094740] transition-colors"
                >
                  <span>{lang === 'ur' ? 'گوگل میپس میں کھولیں' : 'Open in Google Maps'}</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          {/* Location & Arrival Info Column */}
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#17211F] mb-2">
                  {lang === 'ur' ? RESORT_BRAND.nameUr : RESORT_BRAND.nameEn}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {lang === 'ur'
                    ? 'چوکیل سیرئی، مین بحرین-کلام روڈ (N-95)، تحصیل بحرین، ضلع سوات، خیبر پختونخوا۔'
                    : 'Chokail Serai along Main Bahrain–Kalam Road (N-95), Tehsil Bahrain, Swat District, Khyber Pakhtunkhwa.'}
                </p>
              </div>

              <div className="space-y-4 pt-4 border-t border-stone-200/80">
                <div className="flex items-start gap-3">
                  <Compass
                    className="w-5 h-5 text-[#0D5C53] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-sm font-semibold text-[#17211F]">
                      {lang === 'ur' ? 'سفر کا فاصلہ' : 'Valley Access & Road Times'}
                    </div>
                    <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                      {lang === 'ur'
                        ? 'منگورہ سے تقریباً ۱.۵ گھنٹہ · بحرین بازار سے ۱۰ منٹ · کالام سے ۱ گھنٹہ'
                        : 'Approx. 90 mins from Mingora · 10 mins from Bahrain Bazaar · 60 mins to Kalam'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock
                    className="w-5 h-5 text-[#0D5C53] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-sm font-semibold text-[#17211F]">
                      {lang === 'ur' ? 'چیک ان اور چیک آؤٹ' : 'Check-in & Check-out'}
                    </div>
                    <p className="text-xs sm:text-sm text-stone-600 mt-0.5 tabular-nums">
                      {lang === 'ur'
                        ? `چیک ان: ${RESORT_BRAND.checkInTime} · چیک آؤٹ: ${RESORT_BRAND.checkOutTime}`
                        : `Check-in: ${RESORT_BRAND.checkInTime} · Check-out: ${RESORT_BRAND.checkOutTime}`}
                    </p>
                  </div>
                </div>

                {resolvedInfo && (
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="w-5 h-5 text-[#0D5C53] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-sm font-semibold text-[#17211F]">
                        {lang === 'ur' ? 'تصدیق شدہ نقشہ مقام' : 'Resolved Map Area'}
                      </div>
                      <p className="text-xs sm:text-sm text-stone-600 mt-0.5 tabular-nums">
                        {resolvedInfo.formattedAddress} (
                        {resolvedInfo.position.lat.toFixed(4)},{' '}
                        {resolvedInfo.position.lng.toFixed(4)})
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-stone-200/80 flex flex-col sm:flex-row gap-3">
              <a
                href={googleMapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0D5C53] hover:bg-[#094740] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5C53]"
              >
                <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{lang === 'ur' ? 'گوگل میپس راستہ' : 'Open Directions'}</span>
              </a>

              <button
                type="button"
                onClick={onOpenBooking}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#15803D] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{lang === 'ur' ? 'واٹس ایپ پن منگوائیں' : 'Request Live Pin'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
