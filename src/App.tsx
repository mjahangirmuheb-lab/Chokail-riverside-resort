import { useCallback, useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { OwnerAuthModal } from './components/OwnerAuthModal';
import { ResortOverviewSection } from './components/ResortOverviewSection';
import { RoomsSection } from './components/RoomsSection';
import { WhatsAppBookingModal } from './components/WhatsAppBookingModal';
import {
  addDaysToDateStr,
  BookingDraft,
  formatDateLocal,
  INITIAL_ROOM_UNITS,
  Language,
  RESORT_BRAND,
  ROOM_PACKAGES,
  RoomBookingRecord,
} from './data/resortData';

export interface BankAccountInfo {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban?: string;
  jazzcashOrEasypaisa?: string;
  notes?: string;
}

interface RoomsApiResponse {
  availabilityMap: Record<string, boolean>;
  bookingsMap: Record<string, RoomBookingRecord>;
  roomPhotosMap?: Record<string, string>;
  roomPricesMap?: Record<string, number>;
  bankAccountInfo?: BankAccountInfo | null;
  heroPhotoUrl?: string | null;
  activeBookings?: RoomBookingRecord[];
  bookingHistory?: RoomBookingRecord[];
}

interface OwnerBookingsApiResponse {
  activeBookings: RoomBookingRecord[];
  bookingHistory: RoomBookingRecord[];
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [ownerAuthOpen, setOwnerAuthOpen] = useState(false);
  // Owner Bearer token stays strictly in JS memory (never stored in web storage)
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [ownerBookings, setOwnerBookings] = useState<RoomBookingRecord[]>([]);
  const [ownerHistory, setOwnerHistory] = useState<RoomBookingRecord[]>([]);
  const [roomPhotosMap, setRoomPhotosMap] = useState<Record<string, string>>({});
  const [roomPricesMap, setRoomPricesMap] = useState<Record<string, number>>({});
  const [bankAccountInfo, setBankAccountInfo] = useState<BankAccountInfo | null>(null);
  const [heroPhotoUrl, setHeroPhotoUrl] = useState<string | null>(null);

  const [bookingsMap, setBookingsMap] = useState<Record<string, RoomBookingRecord>>(() => {
    const todayStr = formatDateLocal(new Date());
    const tomorrowStr = addDaysToDateStr(todayStr, 1);
    const defaults: Record<string, RoomBookingRecord> = {};

    for (const unit of INITIAL_ROOM_UNITS) {
      if (!unit.defaultAvailable) {
        defaults[unit.id] = {
          unitId: unit.id,
          roomId: unit.packageId,
          unitLabel: `${unit.numberEn} (${unit.sizeLabel})`,
          checkInDate: todayStr,
          checkInTime: '14:00',
          checkOutDate: tomorrowStr,
          checkOutTime: '12:00',
          adults: 4,
          children: 0,
          bookedAt: new Date().toISOString(),
        };
      }
    }
    return defaults;
  });

  const [availabilityMap, setAvailabilityMap] = useState<Record<string, boolean>>(() => {
    const defaults: Record<string, boolean> = {};
    for (const unit of INITIAL_ROOM_UNITS) {
      defaults[unit.id] = unit.defaultAvailable;
    }
    return defaults;
  });

  const [draft, setDraft] = useState<BookingDraft>(() => {
    const checkIn = formatDateLocal(new Date());
    const checkOut = addDaysToDateStr(checkIn, 1);
    return {
      roomId: ROOM_PACKAGES[0].id,
      checkIn,
      checkInTime: '14:00',
      checkOut,
      checkOutTime: '12:00',
      adults: 4,
      children: 0,
      guestName: '',
      guestPhone: '',
      notes: '',
    };
  });

  const fetchOwnerBookings = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/owner/bookings', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401) {
        setOwnerToken(null);
        setOwnerBookings([]);
        setOwnerHistory([]);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as OwnerBookingsApiResponse;
      setOwnerBookings(data.activeBookings ?? []);
      setOwnerHistory(data.bookingHistory ?? []);
    } catch {
      // Ignore transient network errors
    }
  }, []);

  const syncRoomsFromServer = useCallback(async () => {
    try {
      const res = await fetch('/api/rooms');
      if (!res.ok) return;
      const data = (await res.json()) as RoomsApiResponse;
      if (data.availabilityMap) {
        setAvailabilityMap(data.availabilityMap);
      }
      if (data.bookingsMap) {
        setBookingsMap(data.bookingsMap);
      }
      if (data.roomPhotosMap) {
        setRoomPhotosMap(data.roomPhotosMap);
      }
      if (data.roomPricesMap) {
        setRoomPricesMap(data.roomPricesMap);
      }
      if (data.bankAccountInfo !== undefined) {
        setBankAccountInfo(data.bankAccountInfo ?? null);
      }
      if (data.heroPhotoUrl !== undefined) {
        setHeroPhotoUrl(data.heroPhotoUrl);
      }
    } catch {
      // Ignore transient network errors during background poll
    }
  }, []);

  useEffect(() => {
    void syncRoomsFromServer();
    if (ownerToken) {
      void fetchOwnerBookings(ownerToken);
    }

    const timer = window.setInterval(() => {
      void syncRoomsFromServer();
      if (ownerToken) {
        void fetchOwnerBookings(ownerToken);
      }
    }, 8000);

    const onFocus = () => {
      void syncRoomsFromServer();
      if (ownerToken) {
        void fetchOwnerBookings(ownerToken);
      }
    };
    window.addEventListener('focus', onFocus);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [fetchOwnerBookings, ownerToken, syncRoomsFromServer]);

  useEffect(() => {
    const onQuotaExceeded = () => {
      setQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
    };
  }, []);

  useEffect(() => {
    document.title =
      lang === 'ur'
        ? `${RESORT_BRAND.nameUr} — ${RESORT_BRAND.locationUr}`
        : `${RESORT_BRAND.nameEn} — ${RESORT_BRAND.locationEn}`;
  }, [lang]);

  const handleOpenGeneralBooking = useCallback(() => {
    const firstAvailable = INITIAL_ROOM_UNITS.find((u) => availabilityMap[u.id]);
    setDraft((prev) => ({
      ...prev,
      unitId: firstAvailable?.id,
      roomId: firstAvailable?.packageId ?? prev.roomId,
      unitLabel: firstAvailable
        ? `${lang === 'ur' ? firstAvailable.numberUr : firstAvailable.numberEn} (${firstAvailable.sizeLabel})`
        : undefined,
      pricePerNight: firstAvailable?.id ? roomPricesMap[firstAvailable.id] : undefined,
    }));
    setBookingOpen(true);
  }, [availabilityMap, lang, roomPricesMap]);

  const handleSelectRoom = useCallback(
    (roomId: string, unitId?: string, unitLabel?: string) => {
      setDraft((prev) => ({
        ...prev,
        roomId,
        unitId,
        unitLabel,
        pricePerNight: unitId ? roomPricesMap[unitId] : undefined,
      }));
      setBookingOpen(true);
    },
    [roomPricesMap]
  );

  const updateOwnerRoomStatus = useCallback(
    async (unitId: string, available: boolean) => {
      if (!ownerToken) {
        setOwnerAuthOpen(true);
        return;
      }
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(unitId)}/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${ownerToken}`,
          },
          body: JSON.stringify({ available }),
        });

        if (res.status === 401) {
          setOwnerToken(null);
          setOwnerBookings([]);
          setOwnerHistory([]);
          setOwnerAuthOpen(true);
          return;
        }

        if (!res.ok) return;
        const data = (await res.json()) as RoomsApiResponse;
        setAvailabilityMap(data.availabilityMap);
        setBookingsMap(data.bookingsMap);
        if (data.activeBookings) setOwnerBookings(data.activeBookings);
        if (data.bookingHistory) setOwnerHistory(data.bookingHistory);
      } catch {
        // Ignore transient network errors
      }
    },
    [ownerToken]
  );

  const handleToggleUnitAvailability = useCallback(
    (unitId: string) => {
      const nextAvailable = !availabilityMap[unitId];
      void updateOwnerRoomStatus(unitId, nextAvailable);
    },
    [availabilityMap, updateOwnerRoomStatus]
  );

  const handleOwnerCheckout = useCallback(
    (unitId: string) => {
      void updateOwnerRoomStatus(unitId, true);
    },
    [updateOwnerRoomStatus]
  );

  const handleConfirmBooking = useCallback(
    async (record: RoomBookingRecord) => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (ownerToken) {
        headers.Authorization = `Bearer ${ownerToken}`;
      }

      const res = await fetch(`/api/rooms/${encodeURIComponent(record.unitId)}/book`, {
        method: 'POST',
        headers,
        body: JSON.stringify(record),
      });

      const body = (await res.json()) as Partial<RoomsApiResponse> & { error?: string };
      if (!res.ok) {
        await syncRoomsFromServer();
        throw new Error(
          body.error ||
            (lang === 'ur'
              ? 'کمرہ بک نہیں ہو سکا۔'
              : 'Unable to complete booking.')
        );
      }

      if (body.availabilityMap) setAvailabilityMap(body.availabilityMap);
      if (body.bookingsMap) setBookingsMap(body.bookingsMap);
      if (body.roomPhotosMap) setRoomPhotosMap(body.roomPhotosMap);
      if (body.roomPricesMap) setRoomPricesMap(body.roomPricesMap);
      if (body.activeBookings) setOwnerBookings(body.activeBookings);
      if (body.bookingHistory) setOwnerHistory(body.bookingHistory);
      if (ownerToken && !body.activeBookings) {
        await fetchOwnerBookings(ownerToken);
      }
    },
    [fetchOwnerBookings, lang, ownerToken, syncRoomsFromServer]
  );

  const handleUpdateRoomPrice = useCallback(
    async (unitId: string, price: number | null) => {
      if (!ownerToken) {
        setOwnerAuthOpen(true);
        return;
      }
      const res = await fetch(`/api/rooms/${encodeURIComponent(unitId)}/price`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ price }),
      });

      if (res.status === 401) {
        setOwnerToken(null);
        setOwnerBookings([]);
        setOwnerHistory([]);
        setOwnerAuthOpen(true);
        throw new Error(lang === 'ur' ? 'براہِ کرم دوبارہ مالک لاگ اِن کریں۔' : 'Owner session expired.');
      }

      const body = (await res.json()) as { roomPricesMap?: Record<string, number>; error?: string };
      if (!res.ok) {
        throw new Error(
          body.error || (lang === 'ur' ? 'قیمت محفوظ نہیں ہو سکی۔' : 'Unable to update room price.')
        );
      }
      if (body.roomPricesMap) {
        setRoomPricesMap(body.roomPricesMap);
      }
    },
    [lang, ownerToken]
  );

  const handleUpdateBankAccount = useCallback(
    async (info: Partial<BankAccountInfo>) => {
      if (!ownerToken) {
        setOwnerAuthOpen(true);
        return;
      }
      const res = await fetch('/api/bank-account', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify(info),
      });

      if (res.status === 401) {
        setOwnerToken(null);
        setOwnerBookings([]);
        setOwnerHistory([]);
        setOwnerAuthOpen(true);
        throw new Error(lang === 'ur' ? 'براہِ کرم دوبارہ مالک لاگ اِن کریں۔' : 'Owner session expired.');
      }

      const body = (await res.json()) as { bankAccountInfo?: BankAccountInfo | null; error?: string };
      if (!res.ok) {
        throw new Error(
          body.error || (lang === 'ur' ? 'اکاؤنٹ تفصیلات محفوظ نہیں ہو سکیں۔' : 'Unable to update bank account info.')
        );
      }
      setBankAccountInfo(body.bankAccountInfo ?? null);
    },
    [lang, ownerToken]
  );

  const handleUploadRoomPhoto = useCallback(
    async (unitId: string, dataUrl: string) => {
      if (!ownerToken) {
        setOwnerAuthOpen(true);
        return;
      }
      const res = await fetch(`/api/rooms/${encodeURIComponent(unitId)}/photo`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });

      if (res.status === 401) {
        setOwnerToken(null);
        setOwnerBookings([]);
        setOwnerHistory([]);
        setOwnerAuthOpen(true);
        throw new Error(lang === 'ur' ? 'براہِ کرم دوبارہ مالک لاگ اِن کریں۔' : 'Owner session expired.');
      }

      const body = (await res.json()) as { roomPhotosMap?: Record<string, string>; error?: string };
      if (!res.ok) {
        throw new Error(
          body.error ||
            (lang === 'ur' ? 'تصویر محفوظ نہیں ہو سکی۔' : 'Unable to save room photo.')
        );
      }
      if (body.roomPhotosMap) {
        setRoomPhotosMap(body.roomPhotosMap);
      }
    },
    [lang, ownerToken]
  );

  const handleRemoveRoomPhoto = useCallback(
    async (unitId: string) => {
      if (!ownerToken) {
        setOwnerAuthOpen(true);
        return;
      }
      const res = await fetch(`/api/rooms/${encodeURIComponent(unitId)}/photo`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${ownerToken}`,
        },
      });

      if (res.status === 401) {
        setOwnerToken(null);
        setOwnerBookings([]);
        setOwnerHistory([]);
        setOwnerAuthOpen(true);
        return;
      }

      const body = (await res.json()) as { roomPhotosMap?: Record<string, string> };
      if (res.ok && body.roomPhotosMap) {
        setRoomPhotosMap(body.roomPhotosMap);
      }
    },
    [ownerToken]
  );

  const handleUploadHeroPhoto = useCallback(
    async (dataUrl: string) => {
      if (!ownerToken) {
        setOwnerAuthOpen(true);
        return;
      }
      const res = await fetch('/api/hero/photo', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });

      if (res.status === 401) {
        setOwnerToken(null);
        setOwnerBookings([]);
        setOwnerHistory([]);
        setOwnerAuthOpen(true);
        throw new Error(lang === 'ur' ? 'براہِ کرم دوبارہ مالک لاگ اِن کریں۔' : 'Owner session expired.');
      }

      const body = (await res.json()) as { heroPhotoUrl?: string | null; error?: string };
      if (!res.ok) {
        throw new Error(
          body.error ||
            (lang === 'ur' ? 'مین تصویر محفوظ نہیں ہو سکی۔' : 'Unable to save hero photo.')
        );
      }
      if (body.heroPhotoUrl !== undefined) {
        setHeroPhotoUrl(body.heroPhotoUrl);
      }
    },
    [lang, ownerToken]
  );

  const handleRemoveHeroPhoto = useCallback(async () => {
    if (!ownerToken) {
      setOwnerAuthOpen(true);
      return;
    }
    const res = await fetch('/api/hero/photo', {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${ownerToken}`,
      },
    });

    if (res.status === 401) {
      setOwnerToken(null);
      setOwnerBookings([]);
      setOwnerHistory([]);
      setOwnerAuthOpen(true);
      return;
    }

    const body = (await res.json()) as { heroPhotoUrl?: string | null };
    if (res.ok && body.heroPhotoUrl !== undefined) {
      setHeroPhotoUrl(body.heroPhotoUrl);
    }
  }, [ownerToken]);

  const handleExitOwnerMode = useCallback(() => {
    setOwnerToken(null);
    setOwnerBookings([]);
    setOwnerHistory([]);
  }, []);

  return (
    <div
      dir={lang === 'ur' ? 'rtl' : 'ltr'}
      lang={lang}
      className={`min-h-screen flex flex-col bg-[#F7F6F2] text-[#17211F] ${
        lang === 'ur' ? 'font-urdu' : ''
      }`}
    >
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar
        lang={lang}
        onChangeLang={setLang}
        onOpenBooking={handleOpenGeneralBooking}
      />

      <main className="flex-1">
        <HeroSection
          lang={lang}
          isOwner={Boolean(ownerToken)}
          heroPhotoUrl={heroPhotoUrl}
          onUploadHeroPhoto={handleUploadHeroPhoto}
          onRemoveHeroPhoto={handleRemoveHeroPhoto}
          onChangeLang={setLang}
        />

        <ResortOverviewSection lang={lang} />

        <RoomsSection
          lang={lang}
          isOwner={Boolean(ownerToken)}
          availabilityMap={availabilityMap}
          bookingsMap={bookingsMap}
          roomPhotosMap={roomPhotosMap}
          roomPricesMap={roomPricesMap}
          bankAccountInfo={bankAccountInfo}
          ownerBookings={ownerBookings}
          ownerHistory={ownerHistory}
          onSelectRoom={handleSelectRoom}
          onToggleUnitAvailability={handleToggleUnitAvailability}
          onOwnerCheckout={handleOwnerCheckout}
          onUploadRoomPhoto={handleUploadRoomPhoto}
          onRemoveRoomPhoto={handleRemoveRoomPhoto}
          onUpdateRoomPrice={handleUpdateRoomPrice}
          onUpdateBankAccount={handleUpdateBankAccount}
          onOpenOwnerLogin={() => setOwnerAuthOpen(true)}
          onExitOwnerMode={handleExitOwnerMode}
        />
      </main>

      <Footer lang={lang} onOpenBooking={handleOpenGeneralBooking} />

      {/* Compact Floating WhatsApp Action Button */}
      <button
        type="button"
        onClick={handleOpenGeneralBooking}
        aria-label={lang === 'ur' ? 'کمرہ بکنگ فارم' : 'Open Room Booking Form'}
        className={`fixed bottom-5 ${
          lang === 'ur' ? 'left-5' : 'right-5'
        } z-40 inline-flex items-center gap-2 h-11 px-4 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium shadow-lg transition-transform duration-150 hover:scale-[1.02] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#15803D]`}
      >
        <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline whitespace-nowrap">
          {lang === 'ur' ? 'کمرہ بکنگ' : 'Book Room'}
        </span>
      </button>

      <WhatsAppBookingModal
        isOpen={bookingOpen}
        lang={lang}
        draft={draft}
        availabilityMap={availabilityMap}
        roomPhotosMap={roomPhotosMap}
        roomPricesMap={roomPricesMap}
        bankAccountInfo={bankAccountInfo}
        onUpdateDraft={setDraft}
        onConfirmBooking={handleConfirmBooking}
        onClose={() => setBookingOpen(false)}
      />

      <OwnerAuthModal
        isOpen={ownerAuthOpen}
        lang={lang}
        onAuthenticated={(token) => setOwnerToken(token)}
        onClose={() => setOwnerAuthOpen(false)}
      />
    </div>
  );
}
