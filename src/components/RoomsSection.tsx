import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  KeyRound,
  Lock,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import {
  formatBookedAtDisplay,
  formatPhoneForWhatsApp,
  formatTimeDisplay,
  INITIAL_ROOM_UNITS,
  Language,
  prepareRoomPhotoDataUrl,
  RoomBookingRecord,
  RoomUnit,
} from '../data/resortData';

import { BankAccountInfo } from '../App';

interface RoomsSectionProps {
  lang: Language;
  isOwner: boolean;
  availabilityMap: Record<string, boolean>;
  bookingsMap: Record<string, RoomBookingRecord>;
  roomPhotosMap: Record<string, string>;
  roomPricesMap: Record<string, number>;
  bankAccountInfo?: BankAccountInfo | null;
  ownerBookings: RoomBookingRecord[];
  ownerHistory: RoomBookingRecord[];
  onSelectRoom: (roomId: string, unitId?: string, unitLabel?: string) => void;
  onToggleUnitAvailability: (unitId: string) => void;
  onOwnerCheckout: (unitId: string) => void;
  onUploadRoomPhoto: (unitId: string, dataUrl: string) => Promise<void>;
  onRemoveRoomPhoto: (unitId: string) => Promise<void>;
  onUpdateRoomPrice: (unitId: string, price: number | null) => Promise<void>;
  onUpdateBankAccount: (info: Partial<BankAccountInfo>) => Promise<void>;
  onOpenOwnerLogin: () => void;
  onExitOwnerMode: () => void;
}

type SizeFilter = 'all' | '12×12' | '10×12';
type OwnerLedgerTab = 'active' | 'history';

export function RoomsSection({
  lang,
  isOwner,
  availabilityMap,
  bookingsMap,
  roomPhotosMap,
  roomPricesMap,
  bankAccountInfo,
  ownerBookings,
  ownerHistory,
  onSelectRoom,
  onToggleUnitAvailability: _onToggleUnitAvailability,
  onOwnerCheckout,
  onUploadRoomPhoto,
  onRemoveRoomPhoto,
  onUpdateRoomPrice,
  onUpdateBankAccount,
  onOpenOwnerLogin,
  onExitOwnerMode,
}: RoomsSectionProps) {
  const [filter, setFilter] = useState<SizeFilter>('all');
  const [manageMode, setManageMode] = useState(false);
  const [ledgerTab, setLedgerTab] = useState<OwnerLedgerTab>('active');
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [uploadingUnitId, setUploadingUnitId] = useState<string | null>(null);
  const [editingPriceUnitId, setEditingPriceUnitId] = useState<string | null>(null);
  const [priceInputVal, setPriceInputVal] = useState('');
  const [photoError, setPhotoError] = useState<string | null>(null);
  const activeManageMode = isOwner && manageMode;

  const handleFilePick = async (unitId: string, file?: File) => {
    if (!file) return;
    setPhotoError(null);
    setUploadingUnitId(unitId);
    try {
      const dataUrl = await prepareRoomPhotoDataUrl(file);
      await onUploadRoomPhoto(unitId, dataUrl);
    } catch (err) {
      setPhotoError(
        err instanceof Error
          ? err.message
          : lang === 'ur'
            ? 'تصویر اپلوڈ نہیں ہو سکی۔'
            : 'Failed to upload room photo.'
      );
    } finally {
      setUploadingUnitId(null);
    }
  };

  const ownerBookingsByUnit: Record<string, RoomBookingRecord> = {};
  for (const b of ownerBookings) {
    ownerBookingsByUnit[b.unitId] = b;
  }

  const totalRooms = INITIAL_ROOM_UNITS.length;
  const availableCount = INITIAL_ROOM_UNITS.filter((u) => availabilityMap[u.id]).length;
  const bookedCount = totalRooms - availableCount;

  const available12x12 = INITIAL_ROOM_UNITS.filter(
    (u) => u.sizeLabel === '12×12' && availabilityMap[u.id]
  ).length;
  const available10x12 = INITIAL_ROOM_UNITS.filter(
    (u) => u.sizeLabel === '10×12' && availabilityMap[u.id]
  ).length;

  const filteredUnits = INITIAL_ROOM_UNITS.filter((u) => {
    if (filter === 'all') return true;
    return u.sizeLabel === filter;
  });

  const filterOptions: { id: SizeFilter; labelEn: string; labelUr: string }[] = [
    { id: 'all', labelEn: 'All 6 Rooms', labelUr: 'تمام ۶ کمرے' },
    { id: '12×12', labelEn: '12×12 ft (4)', labelUr: '12×12 فٹ (۴)' },
    { id: '10×12', labelEn: '10×12 ft (2)', labelUr: '10×12 فٹ (۲)' },
  ];

  const rawRecords = ledgerTab === 'active' ? ownerBookings : ownerHistory;
  const query = ledgerSearch.trim().toLowerCase();
  const displayedRecords = query
    ? rawRecords.filter((rec) => {
        const name = (rec.guestName || '').toLowerCase();
        const phone = (rec.guestPhone || '').toLowerCase();
        const room = (rec.unitLabel || '').toLowerCase();
        const checkIn = (rec.checkInDate || '').toLowerCase();
        const checkOut = (rec.checkOutDate || '').toLowerCase();
        const notes = (rec.notes || '').toLowerCase();
        return (
          name.includes(query) ||
          phone.includes(query) ||
          room.includes(query) ||
          checkIn.includes(query) ||
          checkOut.includes(query) ||
          notes.includes(query)
        );
      })
    : rawRecords;

  return (
    <section id="rooms" className="py-14 sm:py-20 border-t border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#0D5C53] tracking-wide mb-2">
              {lang === 'ur'
                ? 'کمروں کی تفصیل اور دستیابی'
                : 'Room Inventory & Live Availability'}
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#17211F]"
            >
              {lang === 'ur'
                ? 'کل ۶ فیملی کمرے — ۴ (12×12) اور ۲ (10×12)'
                : '6 Family Rooms — 4 Rooms (12×12) & 2 Rooms (10×12)'}
            </h2>
          </div>

          {/* Interactive Size Filter Controls + Always-Visible Owner Status Button */}
          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <div
              role="group"
              aria-label={lang === 'ur' ? 'سائز کے حساب سے فلٹر' : 'Filter rooms by size'}
              className="inline-flex items-center gap-1 p-1 bg-stone-200/75 rounded-lg"
            >
              {filterOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5C53] ${
                    filter === opt.id
                      ? 'bg-white text-[#17211F] shadow-sm'
                      : 'text-stone-600 hover:text-[#17211F]'
                  }`}
                >
                  {lang === 'ur' ? opt.labelUr : opt.labelEn}
                </button>
              ))}
            </div>

            {/* Always visible: Disabled for visitors, Enabled only when Owner logs in */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!isOwner}
                onClick={() => {
                  if (isOwner) setManageMode((prev) => !prev);
                }}
                title={
                  !isOwner
                    ? lang === 'ur'
                      ? 'صرف مالک ترمیم کر سکتا ہے (عام صارفین کے لیے غیر فعال)'
                      : 'Disabled for visitors — Owner login required to edit'
                    : undefined
                }
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5C53] ${
                  !isOwner
                    ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed opacity-75'
                    : activeManageMode
                      ? 'bg-[#0F1E1C] text-white border-[#0F1E1C] cursor-pointer'
                      : 'bg-white text-[#17211F] border-stone-300 hover:bg-stone-100 cursor-pointer'
                }`}
              >
                {!isOwner ? (
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {activeManageMode
                    ? lang === 'ur'
                      ? 'تبدیلی مکمل'
                      : 'Done Updating'
                    : lang === 'ur'
                      ? 'اسٹیٹس اپ ڈیٹ (مالک)'
                      : 'Update Status (Owner)'}
                </span>
              </button>

              {isOwner ? (
                <>
                  <a
                    href="#owner-bookings"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0D5C53] hover:bg-[#094740] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <ClipboardList className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {lang === 'ur'
                        ? `بکنگ تفصیل (${ownerBookings.length})`
                        : `Guest Details (${ownerBookings.length})`}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setManageMode(false);
                      onExitOwnerMode();
                    }}
                    className="px-3 py-2 text-xs font-medium text-stone-700 hover:text-[#17211F] bg-stone-200/70 hover:bg-stone-200 border border-stone-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {lang === 'ur' ? 'لاگ آؤٹ' : 'Lock'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onOpenOwnerLogin}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0D5C53] bg-white hover:bg-emerald-50 border border-stone-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5C53]"
                >
                  <KeyRound className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{lang === 'ur' ? 'مالک لاگ اِن' : 'Owner Login'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live Availability Summary Strip */}
        <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-5 border-b border-stone-100">
            <div>
              <div className="text-xs text-stone-500 mb-1">
                {lang === 'ur' ? 'کل کمرے' : 'Total Rooms'}
              </div>
              <div className="text-2xl sm:text-3xl font-semibold text-[#17211F] tabular-nums">
                {totalRooms}
              </div>
              <div className="text-xs text-stone-500 mt-1 tabular-nums">
                {lang === 'ur'
                  ? '۴ کمرے (12×12) · ۲ کمرے (10×12)'
                  : '4 × (12×12 ft) · 2 × (10×12 ft)'}
              </div>
            </div>

            <div>
              <div className="text-xs text-[#15803D] font-medium mb-1">
                {lang === 'ur' ? 'موجود (خالی) کمرے' : 'Available Rooms'}
              </div>
              <div className="text-2xl sm:text-3xl font-semibold text-[#15803D] tabular-nums">
                {availableCount}
              </div>
              <div className="text-xs text-stone-600 mt-1 tabular-nums">
                {lang === 'ur'
                  ? `12×12: ${available12x12} موجود · 10×12: ${available10x12} موجود`
                  : `12×12: ${available12x12}/4 open · 10×12: ${available10x12}/2 open`}
              </div>
            </div>

            <div>
              <div className="text-xs text-stone-600 font-medium mb-1">
                {lang === 'ur' ? 'بُکڈ کمرے' : 'Booked Rooms'}
              </div>
              <div className="text-2xl sm:text-3xl font-semibold text-stone-700 tabular-nums">
                {bookedCount}
              </div>
              <div className="text-xs text-stone-500 mt-1">
                {activeManageMode
                  ? lang === 'ur'
                    ? 'دستیاب کمرے پر کلک کر کے بکنگ درج کریں یا بُکڈ کمرے کو چیک آؤٹ کریں'
                    : 'Click Available to add a guest booking, or Check Out a Booked room'
                  : lang === 'ur'
                    ? 'کسی بھی دستیاب کمرے پر کلک کر کے بکنگ فارم کھولیں'
                    : 'Click any available room below to open the booking form'}
              </div>
            </div>
          </div>

          {photoError && (
            <div
              role="alert"
              className="mt-4 px-3.5 py-2.5 text-xs sm:text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
            >
              {photoError}
            </div>
          )}

          {/* 6-Room Individual Status Board */}
          <div className="pt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredUnits.map((unit: RoomUnit) => {
              const isAvailable = Boolean(availabilityMap[unit.id]);
              const publicSchedule = bookingsMap[unit.id];
              const ownerDetail = isOwner ? ownerBookingsByUnit[unit.id] : undefined;
              const roomTitle = lang === 'ur' ? unit.numberUr : unit.numberEn;
              const unitBookingLabel = `${roomTitle} (${unit.sizeLabel})`;
              const photoUrl = roomPhotosMap[unit.id];
              const isUploadingThis = uploadingUnitId === unit.id;

              const activePrice = roomPricesMap[unit.id];
              const priceDisplay =
                typeof activePrice === 'number' && activePrice > 0
                  ? `Rs. ${activePrice.toLocaleString('en-PK')} / ${lang === 'ur' ? 'رات' : 'night'}`
                  : lang === 'ur'
                    ? 'قیمت کے لیے رابطہ کریں'
                    : 'Contact for Rate';

              const isEditingThisPrice = editingPriceUnitId === unit.id;

              const ownerPriceControls = isOwner ? (
                <div className="pt-2 border-t border-stone-200/80">
                  {isEditingThisPrice ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="1000000"
                        placeholder={lang === 'ur' ? 'قیمت PKR' : 'Price PKR'}
                        value={priceInputVal}
                        onChange={(e) => setPriceInputVal(e.target.value)}
                        className="w-full h-8 px-2.5 text-xs text-[#17211F] bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#0D5C53]"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const num = priceInputVal.trim() === '' ? null : Number(priceInputVal);
                            await onUpdateRoomPrice(unit.id, num);
                            setEditingPriceUnitId(null);
                          } catch (err) {
                            setPhotoError(
                              err instanceof Error ? err.message : lang === 'ur' ? 'قیمت محفوظ نہیں ہو سکی۔' : 'Failed to update price.'
                            );
                          }
                        }}
                        className="px-2.5 h-8 text-xs font-semibold text-white bg-[#0D5C53] hover:bg-[#094740] rounded-md transition-colors shrink-0 cursor-pointer"
                      >
                        {lang === 'ur' ? 'سیভ' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPriceUnitId(null)}
                        className="px-2 h-8 text-xs text-stone-600 hover:bg-stone-200 rounded-md transition-colors shrink-0 cursor-pointer"
                      >
                        {lang === 'ur' ? 'کینسل' : 'Cancel'}
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#15803D] tabular-nums">
                        {priceDisplay}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPriceUnitId(unit.id);
                          setPriceInputVal(activePrice ? String(activePrice) : '');
                        }}
                        className="text-[11px] font-medium text-[#0D5C53] hover:underline underline-offset-2 cursor-pointer"
                      >
                        {activePrice
                          ? lang === 'ur'
                            ? 'قیمت تبدیل کریں'
                            : 'Change Rate'
                          : lang === 'ur'
                            ? 'قیمت سیٹ کریں'
                            : 'Set Rate'}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="pt-1.5 text-xs font-semibold text-[#15803D] tabular-nums">
                  {priceDisplay}
                </div>
              );

              const ownerPhotoControls = isOwner ? (
                <div className="pt-2 border-t border-stone-200/80 flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-[#0D5C53] bg-white hover:bg-emerald-50 border border-stone-300 rounded-md transition-colors cursor-pointer">
                    <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {isUploadingThis
                        ? lang === 'ur'
                          ? 'اپلوڈ ہو رہی ہے...'
                          : 'Uploading...'
                        : photoUrl
                          ? lang === 'ur'
                            ? 'تصویر تبدیل کریں'
                            : 'Change Photo'
                          : lang === 'ur'
                            ? 'کمرے کی تصویر لگائیں'
                            : 'Add Room Photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/*"
                      disabled={isUploadingThis}
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.currentTarget.value = '';
                        void handleFilePick(unit.id, file);
                      }}
                    />
                  </label>

                  {photoUrl && (
                    <button
                      type="button"
                      disabled={isUploadingThis}
                      onClick={() => void onRemoveRoomPhoto(unit.id)}
                      className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{lang === 'ur' ? 'ہٹائیں' : 'Remove'}</span>
                    </button>
                  )}
                </div>
              ) : null;

              if (isAvailable) {
                if (isOwner) {
                  return (
                    <div
                      key={unit.id}
                      className={`p-4 rounded-xl border transition-colors duration-150 flex flex-col justify-between gap-3 bg-[#F7F6F2] border-emerald-200 ${
                        activeManageMode ? 'ring-1 ring-stone-300' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectRoom(unit.packageId, unit.id, unitBookingLabel)}
                        className="text-left w-full flex flex-col gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5C53] rounded-lg"
                      >
                        {photoUrl && (
                          <img
                            src={photoUrl}
                            alt={unitBookingLabel}
                            className="w-full h-36 object-cover rounded-lg border border-stone-200"
                          />
                        )}
                        <div className="flex items-center justify-between gap-3 w-full">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-sm font-semibold text-[#17211F]">
                              <span>{roomTitle}</span>
                              <span aria-hidden="true" className="text-stone-400">
                                ·
                              </span>
                              <span className="tabular-nums text-[#0D5C53]">
                                {unit.sizeLabel} {lang === 'ur' ? 'فٹ' : 'ft'}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col items-end shrink-0 gap-0.5">
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-[#15803D]">
                              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>{lang === 'ur' ? 'موجود' : 'Available'}</span>
                            </div>
                            <span className="text-[11px] font-medium text-[#0D5C53] underline underline-offset-2">
                              {activeManageMode
                                ? lang === 'ur'
                                  ? 'بکنگ درج کریں'
                                  : 'Add Booking'
                                : lang === 'ur'
                                  ? 'بُک کریں'
                                  : 'Book Room'}
                            </span>
                          </div>
                        </div>
                      </button>

                      {ownerPriceControls}
                      {ownerPhotoControls}
                    </div>
                  );
                }

                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => onSelectRoom(unit.packageId, unit.id, unitBookingLabel)}
                    className="text-left p-4 rounded-xl border transition-colors duration-150 flex flex-col justify-between gap-3 bg-[#F7F6F2] border-emerald-200 hover:border-[#15803D] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5C53]"
                  >
                    {photoUrl && (
                      <img
                        src={photoUrl}
                        alt={unitBookingLabel}
                        className="w-full h-36 object-cover rounded-lg border border-stone-200"
                      />
                    )}
                    <div className="flex items-center justify-between gap-3 w-full">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#17211F]">
                          <span>{roomTitle}</span>
                          <span aria-hidden="true" className="text-stone-400">
                            ·
                          </span>
                          <span className="tabular-nums text-[#0D5C53]">
                            {unit.sizeLabel} {lang === 'ur' ? 'فٹ' : 'ft'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end shrink-0 gap-0.5">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-[#15803D]">
                          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{lang === 'ur' ? 'موجود' : 'Available'}</span>
                        </div>
                        <span className="text-[11px] font-medium text-[#0D5C53] underline underline-offset-2">
                          {lang === 'ur' ? 'بُک کریں' : 'Book Room'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              }

              const guestWaHref = formatPhoneForWhatsApp(ownerDetail?.guestPhone);
              const guestTelHref = ownerDetail?.guestPhone
                ? `tel:${ownerDetail.guestPhone.replace(/[^0-9+]/g, '')}`
                : null;

              return (
                <div
                  key={unit.id}
                  className={`p-4 rounded-xl border bg-stone-100/90 border-stone-200 flex flex-col justify-between gap-2.5 ${
                    activeManageMode ? 'ring-1 ring-stone-300' : ''
                  }`}
                >
                  {photoUrl && (
                    <img
                      src={photoUrl}
                      alt={unitBookingLabel}
                      className="w-full h-36 object-cover rounded-lg border border-stone-200"
                    />
                  )}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#17211F]">
                        <span>{roomTitle}</span>
                        <span aria-hidden="true" className="text-stone-400">
                          ·
                        </span>
                        <span className="tabular-nums text-[#0D5C53]">
                          {unit.sizeLabel} {lang === 'ur' ? 'فٹ' : 'ft'}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0 gap-1">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-stone-700">
                        <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{lang === 'ur' ? 'بُکڈ' : 'Booked'}</span>
                      </div>
                      {activeManageMode && (
                        <button
                          type="button"
                          onClick={() => onOwnerCheckout(unit.id)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#0D5C53] hover:bg-[#094740] rounded-md transition-colors cursor-pointer"
                        >
                          {lang === 'ur' ? 'چیک آؤٹ کریں' : 'Check Out'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Full Guest Summary on Booked Card (Owner Only) */}
                  {isOwner && ownerDetail ? (
                    <div className="pt-2 border-t border-stone-200/80 text-xs text-stone-700 space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-[#17211F]">
                        <User className="w-3.5 h-3.5 text-[#0D5C53] shrink-0" aria-hidden="true" />
                        <span>
                          {lang === 'ur' ? 'مہمان: ' : 'Guest: '}
                          {ownerDetail.guestName || (lang === 'ur' ? 'نام درج نہیں' : 'Walk-in Guest')}
                        </span>
                      </div>

                      {ownerDetail.guestPhone && (
                        <div className="flex flex-wrap items-center gap-2 tabular-nums">
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-[#0D5C53] shrink-0" aria-hidden="true" />
                            <a
                              href={guestTelHref ?? '#'}
                              dir="ltr"
                              className="font-semibold text-[#0D5C53] underline underline-offset-2"
                            >
                              {ownerDetail.guestPhone}
                            </a>
                          </span>
                          {guestWaHref && (
                            <a
                              href={guestWaHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D] underline underline-offset-2"
                            >
                              <MessageCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>{lang === 'ur' ? 'واٹس ایپ' : 'WhatsApp'}</span>
                            </a>
                          )}
                        </div>
                      )}

                      <div className="inline-flex items-center gap-1.5 text-[11px] text-stone-600">
                        <Users className="w-3 h-3 text-stone-500 shrink-0" aria-hidden="true" />
                        <span>
                          {lang === 'ur'
                            ? `افراد: ${ownerDetail.adults} بڑے، ${ownerDetail.children} بچے`
                            : `Guests: ${ownerDetail.adults} Adults, ${ownerDetail.children} Children`}
                        </span>
                      </div>

                      <div className="text-[11px] text-stone-600 tabular-nums">
                        {lang === 'ur'
                          ? `انٹری: ${ownerDetail.checkInDate} · ${formatTimeDisplay(ownerDetail.checkInTime)}`
                          : `Check-in: ${ownerDetail.checkInDate} · ${formatTimeDisplay(ownerDetail.checkInTime)}`}
                      </div>
                      <div className="text-[11px] text-stone-600 tabular-nums">
                        {lang === 'ur'
                          ? `چیک آؤٹ: ${ownerDetail.checkOutDate} · ${formatTimeDisplay(ownerDetail.checkOutTime)}`
                          : `Check-out: ${ownerDetail.checkOutDate} · ${formatTimeDisplay(ownerDetail.checkOutTime)}`}
                      </div>

                      {ownerDetail.notes && (
                        <div className="text-[11px] text-stone-600 bg-white/80 border border-stone-200 rounded px-2 py-1">
                          {lang === 'ur' ? `نوٹ: ${ownerDetail.notes}` : `Notes: ${ownerDetail.notes}`}
                        </div>
                      )}
                    </div>
                  ) : (
                    publicSchedule && (
                      <div className="pt-1.5 border-t border-stone-200/70 inline-flex items-center gap-1.5 text-[11px] text-stone-600 tabular-nums">
                        <Clock className="w-3 h-3 text-stone-500 shrink-0" aria-hidden="true" />
                        <span>
                          {lang === 'ur'
                            ? `چیک آؤٹ: ${publicSchedule.checkOutDate} · ${formatTimeDisplay(publicSchedule.checkOutTime)}`
                            : `Check-out: ${publicSchedule.checkOutDate} · ${formatTimeDisplay(publicSchedule.checkOutTime)}`}
                        </span>
                      </div>
                    )
                  )}

                  {ownerPriceControls}
                  {ownerPhotoControls}
                </div>
              );
            })}
          </div>
        </div>

        {/* Owner-Only Bank Account Settings Panel */}
        {isOwner && (
          <div className="mt-6 bg-white border border-stone-200 rounded-2xl p-5 sm:p-6">
            <BankAccountSettingsForm
              lang={lang}
              bankAccountInfo={bankAccountInfo}
              onUpdateBankAccount={onUpdateBankAccount}
            />
          </div>
        )}

        {/* Owner-Only Guest Booking Details & History Panel */}
        {isOwner && (
          <div
            id="owner-bookings"
            className="mt-6 bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 scroll-mt-20"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="w-5 h-5 text-[#0D5C53] shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#17211F]">
                    {lang === 'ur'
                      ? 'مہمانوں کی مکمل بکنگ تفصیلات (صرف مالک کے لیے)'
                      : 'Complete Guest Booking Details (Owner Only)'}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {lang === 'ur'
                      ? 'بُک ہونے والے ہر کمرے کے مہمان کا نام، فون نمبر، افراد، انٹری و چیک آؤٹ تاریخ/وقت اور خصوصی درخواست یہاں محفوظ رہتی ہے۔'
                      : 'Private owner ledger with guest name, phone number, party size, check-in/check-out schedule, and notes.'}
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    setLedgerTab('active');
                    setLedgerSearch('');
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    ledgerTab === 'active'
                      ? 'bg-white text-[#17211F] shadow-sm'
                      : 'text-stone-600 hover:text-[#17211F]'
                  }`}
                >
                  {lang === 'ur'
                    ? `موجودہ بکنگز (${ownerBookings.length})`
                    : `Active Bookings (${ownerBookings.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLedgerTab('history');
                    setLedgerSearch('');
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    ledgerTab === 'history'
                      ? 'bg-white text-[#17211F] shadow-sm'
                      : 'text-stone-600 hover:text-[#17211F]'
                  }`}
                >
                  {lang === 'ur'
                    ? `چیک آؤٹ ریکارڈ (${ownerHistory.length})`
                    : `Checked-Out History (${ownerHistory.length})`}
                </button>
              </div>
            </div>

            {/* Permanent & Private Archive Notice */}
            <div className="mt-4 p-3.5 bg-emerald-50/80 border border-emerald-200/90 rounded-xl flex items-start gap-2.5 text-xs text-[#0D5C53]">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#15803D]" aria-hidden="true" />
              <div className="leading-relaxed">
                <span className="font-semibold">
                  {lang === 'ur'
                    ? 'محفوظ و مستقل ریکارڈ (صرف مالک کے لیے): '
                    : 'Permanent & Private Archive (Owner Only): '}
                </span>
                <span>
                  {lang === 'ur'
                    ? 'جب بھی کوئی کلائنٹ کمرہ بک کرے یا چیک آؤٹ ہو، اس کا نام، فون نمبر، انٹری و چیک آؤٹ کا مکمل ڈیٹا ہمیشہ سرور پر محفوظ رہتا ہے۔ یہ ریکارڈ صرف آپ (مالک) دیکھ سکتے ہیں اور عام پبلک سے مکمل پوشیدہ ہے۔'
                    : 'Whenever a client books or checks out, their complete record (name, phone, schedule, party size, notes) is permanently preserved on the server. Only the authenticated owner can access this data.'}
                </span>
              </div>
            </div>

            {/* Quick Search & Summary Row */}
            <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute top-3 right-3 text-stone-400 pointer-events-none" aria-hidden="true" />
                <input
                  type="text"
                  value={ledgerSearch}
                  onChange={(e) => setLedgerSearch(e.target.value)}
                  placeholder={
                    lang === 'ur'
                      ? 'مہمان کا نام، فون نمبر یا کمرہ تلاش کریں...'
                      : 'Search by guest name, phone, or room...'
                  }
                  className="w-full h-10 px-3.5 pr-9 text-xs text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
                />
              </div>

              <div className="text-xs text-stone-600 flex items-center gap-2">
                <span className="font-medium">
                  {ledgerTab === 'active'
                    ? lang === 'ur'
                      ? `فعال بکنگز: ${ownerBookings.length}`
                      : `Active Bookings: ${ownerBookings.length}`
                    : lang === 'ur'
                      ? `کل محفوظ چیک آؤٹ ریکارڈ: ${ownerHistory.length}`
                      : `Total Checked-Out Archive: ${ownerHistory.length}`}
                </span>
                {ledgerSearch.trim() && (
                  <span className="text-[#0D5C53] font-semibold">
                    ({lang === 'ur' ? `ملے: ${displayedRecords.length}` : `Found: ${displayedRecords.length}`})
                  </span>
                )}
              </div>
            </div>

            {displayedRecords.length === 0 ? (
              <p className="pt-5 text-sm text-stone-500">
                {ledgerSearch.trim()
                  ? lang === 'ur'
                    ? 'تلاش کے مطابق کوئی ریکارڈ نہیں ملا۔'
                    : 'No matching records found for this search.'
                  : ledgerTab === 'active'
                    ? lang === 'ur'
                      ? 'اس وقت کوئی فعال بکنگ موجود نہیں ہے۔ جب کوئی مہمان کمرہ بک کرے گا تو اس کا نام، فون نمبر اور مکمل تفصیل فوراً یہاں نظر آئے گی۔'
                      : 'No active room bookings right now. Whenever a guest submits a booking, their name, phone number, and full details appear here.'
                    : lang === 'ur'
                      ? 'ابھی تک کوئی چیک آؤٹ ریکارڈ محفوظ نہیں ہے۔'
                      : 'No checked-out booking history recorded yet.'}
              </p>
            ) : (
              <div className="pt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {displayedRecords.map((rec, idx) => {
                  const guestWaHref = formatPhoneForWhatsApp(rec.guestPhone);
                  const guestTelHref = rec.guestPhone
                    ? `tel:${rec.guestPhone.replace(/[^0-9+]/g, '')}`
                    : null;

                  return (
                    <div
                      key={`${rec.unitId}-${rec.bookedAt}-${idx}`}
                      className="p-4 rounded-xl border border-stone-200 bg-[#F7F6F2] flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-200/80">
                          <span className="text-sm font-semibold text-[#17211F]">
                            {rec.unitLabel}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                              ledgerTab === 'active'
                                ? 'bg-emerald-50 text-[#15803D]'
                                : 'bg-stone-200/70 text-stone-700'
                            }`}
                          >
                            {ledgerTab === 'active'
                              ? lang === 'ur'
                                ? 'بُکڈ (فعال)'
                                : 'Active Booking'
                              : rec.checkoutType === 'manual'
                                ? lang === 'ur'
                                  ? 'چیک آؤٹ: مالک کے ذریعے'
                                  : 'Checked Out: Manual (Owner)'
                                : lang === 'ur'
                                  ? 'چیک آؤٹ: خودکار شیڈول'
                                  : 'Checked Out: Auto (Schedule)'}
                          </span>
                        </div>

                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
                          <div>
                            <dt className="text-[11px] text-stone-500">
                              {lang === 'ur' ? 'مہمان کا نام' : 'Guest Name'}
                            </dt>
                            <dd className="font-semibold text-[#17211F] mt-0.5 flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-[#0D5C53] shrink-0" aria-hidden="true" />
                              <span>
                                {rec.guestName ||
                                  (lang === 'ur' ? 'نام درج نہیں' : 'Not provided')}
                              </span>
                            </dd>
                          </div>

                          <div>
                            <dt className="text-[11px] text-stone-500">
                              {lang === 'ur' ? 'فون نمبر' : 'Phone Number'}
                            </dt>
                            <dd className="mt-0.5 flex flex-wrap items-center gap-2 tabular-nums">
                              {rec.guestPhone ? (
                                <>
                                  <a
                                    href={guestTelHref ?? '#'}
                                    dir="ltr"
                                    className="inline-flex items-center gap-1 text-[#0D5C53] font-semibold underline underline-offset-2"
                                  >
                                    <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>{rec.guestPhone}</span>
                                  </a>
                                  {guestWaHref && (
                                    <a
                                      href={guestWaHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D] underline underline-offset-2"
                                    >
                                      <MessageCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                                      <span>{lang === 'ur' ? 'واٹس ایپ' : 'WhatsApp'}</span>
                                    </a>
                                  )}
                                </>
                              ) : (
                                <span className="text-stone-500">—</span>
                              )}
                            </dd>
                          </div>

                          <div className="tabular-nums">
                            <dt className="text-[11px] text-stone-500">
                              {lang === 'ur' ? 'انٹری تاریخ و وقت' : 'Check-in Date & Time'}
                            </dt>
                            <dd className="font-medium text-[#17211F] mt-0.5">
                              {rec.checkInDate} · {formatTimeDisplay(rec.checkInTime)}
                            </dd>
                          </div>

                          <div className="tabular-nums">
                            <dt className="text-[11px] text-stone-500">
                              {lang === 'ur' ? 'چیک آؤٹ تاریخ و وقت' : 'Check-out Date & Time'}
                            </dt>
                            <dd className="font-medium text-[#17211F] mt-0.5">
                              {rec.checkOutDate} · {formatTimeDisplay(rec.checkOutTime)}
                            </dd>
                          </div>

                          <div>
                            <dt className="text-[11px] text-stone-500">
                              {lang === 'ur' ? 'افراد کی تعداد' : 'Party Size'}
                            </dt>
                            <dd className="font-medium text-[#17211F] mt-0.5 inline-flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-stone-500 shrink-0" aria-hidden="true" />
                              <span>
                                {lang === 'ur'
                                  ? `${rec.adults} بڑے، ${rec.children} بچے`
                                  : `${rec.adults} Adults, ${rec.children} Children`}
                              </span>
                            </dd>
                          </div>

                          <div className="tabular-nums">
                            <dt className="text-[11px] text-stone-500">
                              {lang === 'ur' ? 'بکنگ کا وقت' : 'Booked At'}
                            </dt>
                            <dd className="text-stone-700 mt-0.5">
                              {formatBookedAtDisplay(rec.bookedAt, lang)}
                            </dd>
                          </div>

                          {ledgerTab === 'history' && (
                            <div className="tabular-nums sm:col-span-2 pt-1 border-t border-stone-200/70 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[11px] text-stone-500">
                                {lang === 'ur' ? 'اصل چیک آؤٹ کا وقت:' : 'Actual Checked Out At:'}
                              </span>
                              <span className="text-xs font-semibold text-[#0D5C53]">
                                {rec.checkedOutAt ? formatBookedAtDisplay(rec.checkedOutAt, lang) : rec.checkOutDate}
                              </span>
                            </div>
                          )}
                        </dl>

                        {rec.notes && (
                          <div className="text-xs text-stone-700 bg-white border border-stone-200 rounded-lg px-3 py-2">
                            <span className="font-semibold text-[#17211F]">
                              {lang === 'ur' ? 'خصوصی درخواست: ' : 'Special Request: '}
                            </span>
                            {rec.notes}
                          </div>
                        )}
                      </div>

                      {ledgerTab === 'active' && (
                        <div className="pt-2 border-t border-stone-200/80 flex justify-end">
                          <button
                            type="button"
                            onClick={() => onOwnerCheckout(rec.unitId)}
                            className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#0D5C53] hover:bg-[#094740] rounded-lg transition-colors cursor-pointer"
                          >
                            {lang === 'ur' ? 'چیک آؤٹ کر کے خالی کریں' : 'Check Out Room'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function BankAccountSettingsForm({
  lang,
  bankAccountInfo,
  onUpdateBankAccount,
}: {
  lang: Language;
  bankAccountInfo?: BankAccountInfo | null;
  onUpdateBankAccount: (info: Partial<BankAccountInfo>) => Promise<void>;
}) {
  const [bankName, setBankName] = useState(bankAccountInfo?.bankName ?? '');
  const [accountTitle, setAccountTitle] = useState(bankAccountInfo?.accountTitle ?? '');
  const [accountNumber, setAccountNumber] = useState(bankAccountInfo?.accountNumber ?? '');
  const [iban, setIban] = useState(bankAccountInfo?.iban ?? '');
  const [jazzcashOrEasypaisa, setJazzcashOrEasypaisa] = useState(bankAccountInfo?.jazzcashOrEasypaisa ?? '');
  const [notes, setNotes] = useState(bankAccountInfo?.notes ?? '');
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      await onUpdateBankAccount({
        bankName,
        accountTitle,
        accountNumber,
        iban,
        jazzcashOrEasypaisa,
        notes,
      });
      setSuccessMsg(lang === 'ur' ? 'اکاؤنٹ کی تفصیلات کامیابی سے محفوظ ہو گئیں!' : 'Account details saved successfully!');
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : lang === 'ur' ? 'محفوظ کرنے میں ناکامی۔' : 'Failed to save.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-stone-100">
        <div>
          <h3 className="font-display text-base font-semibold text-[#17211F]">
            {lang === 'ur' ? 'ادائیگی کے اکاؤنٹس کی ترتیبات (بینک / ایزی پیسا / جیز کیش)' : 'Payment Account Settings (Bank / JazzCash / EasyPaisa)'}
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            {lang === 'ur'
              ? 'یہاں درج کردہ اکاؤنٹ نمبرز اور ٹائٹل کلائنٹس کو بکنگ کے وقت ادائیگی کے لیے نظر آئیں گے۔'
              : 'Account numbers and titles configured here will be displayed to clients during room booking.'}
          </p>
        </div>
      </div>

      {successMsg && (
        <div role="alert" className="px-3 py-2 text-xs font-semibold text-[#15803D] bg-emerald-50 border border-emerald-200 rounded-lg">
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">
            {lang === 'ur' ? 'بینک یا والیٹ کا نام' : 'Bank or Wallet Name'}
          </label>
          <input
            type="text"
            placeholder="e.g. Meezan Bank / JazzCash"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            className="w-full h-10 px-3 text-xs text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0D5C53]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">
            {lang === 'ur' ? 'اکاؤنٹ ٹائٹل (نام)' : 'Account Title'}
          </label>
          <input
            type="text"
            placeholder="e.g. Chokail Riverside Resort"
            value={accountTitle}
            onChange={(e) => setAccountTitle(e.target.value)}
            className="w-full h-10 px-3 text-xs text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0D5C53]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">
            {lang === 'ur' ? 'اکاؤنٹ نمبر' : 'Account Number'}
          </label>
          <input
            type="text"
            placeholder="e.g. 0102030405060"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            className="w-full h-10 px-3 text-xs text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg tabular-nums focus:outline-none focus:ring-1 focus:ring-[#0D5C53]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">
            {lang === 'ur' ? 'IBAN نمبر (اختیاری)' : 'IBAN Number (Optional)'}
          </label>
          <input
            type="text"
            placeholder="e.g. PK00MEZN0000..."
            value={iban}
            onChange={(e) => setIban(e.target.value)}
            className="w-full h-10 px-3 text-xs text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg tabular-nums focus:outline-none focus:ring-1 focus:ring-[#0D5C53]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">
            {lang === 'ur' ? 'جیز کیش / ایزی پیسا (اختیاری)' : 'JazzCash / EasyPaisa (Optional)'}
          </label>
          <input
            type="text"
            placeholder="e.g. 0310-8752033"
            value={jazzcashOrEasypaisa}
            onChange={(e) => setJazzcashOrEasypaisa(e.target.value)}
            className="w-full h-10 px-3 text-xs text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg tabular-nums focus:outline-none focus:ring-1 focus:ring-[#0D5C53]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">
            {lang === 'ur' ? 'ہدایات یا نوٹ (اختیاری)' : 'Payment Instructions / Note'}
          </label>
          <input
            type="text"
            placeholder="e.g. پلیز پیمنٹ کا سکرین شاٹ واٹس ایپ پر بھیجیں"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full h-10 px-3 text-xs text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0D5C53]"
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#0D5C53] hover:bg-[#094740] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
        >
          {saving
            ? lang === 'ur'
              ? 'محفوظ ہو رہا ہے...'
              : 'Saving...'
            : lang === 'ur'
              ? 'اکاؤنٹ کی تفصیلات محفوظ کریں'
              : 'Save Account Details'}
        </button>
      </div>
    </form>
  );
}
