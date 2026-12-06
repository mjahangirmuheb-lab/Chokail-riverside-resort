import { useEffect, useState } from 'react';
import { CalendarCheck2, Check, CheckCircle2, Copy, MessageCircle, X } from 'lucide-react';
import {
  addDaysToDateStr,
  BookingDraft,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  formatTimeDisplay,
  INITIAL_ROOM_UNITS,
  Language,
  parseLocalDateTime,
  RESORT_BRAND,
  RoomBookingRecord,
} from '../data/resortData';

import { BankAccountInfo } from '../App';

interface WhatsAppBookingModalProps {
  isOpen: boolean;
  lang: Language;
  draft: BookingDraft;
  availabilityMap: Record<string, boolean>;
  roomPhotosMap: Record<string, string>;
  roomPricesMap: Record<string, number>;
  bankAccountInfo?: BankAccountInfo | null;
  onUpdateDraft: (next: BookingDraft) => void;
  onConfirmBooking: (record: RoomBookingRecord) => Promise<void>;
  onClose: () => void;
}

export function WhatsAppBookingModal({
  isOpen,
  lang,
  draft,
  availabilityMap,
  roomPhotosMap,
  roomPricesMap,
  bankAccountInfo,
  onUpdateDraft,
  onConfirmBooking,
  onClose,
}: WhatsAppBookingModalProps) {
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [confirmedRecord, setConfirmedRecord] = useState<RoomBookingRecord | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmedRecord(null);
      setValidationError(null);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const availableUnits = INITIAL_ROOM_UNITS.filter((u) => availabilityMap[u.id]);
  const selectedUnit =
    availableUnits.find((u) => u.id === draft.unitId) ?? availableUnits[0];
  const selectedPhotoUrl = selectedUnit ? roomPhotosMap[selectedUnit.id] : undefined;


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!selectedUnit) {
      setValidationError(
        lang === 'ur'
          ? 'اس وقت تمام کمرے بُکڈ ہیں۔ براہِ کرم واٹس ایپ پر رابطہ کریں۔'
          : 'All rooms are currently booked. Please contact us on WhatsApp.'
      );
      return;
    }

    const checkInMs = parseLocalDateTime(draft.checkIn, draft.checkInTime);
    const checkOutMs = parseLocalDateTime(draft.checkOut, draft.checkOutTime);

    if (!Number.isFinite(checkInMs) || !Number.isFinite(checkOutMs)) {
      setValidationError(
        lang === 'ur'
          ? 'براہِ کرم انٹری اور چیک آؤٹ کی درست تاریخ اور وقت منتخب کریں۔'
          : 'Please enter valid check-in and check-out dates and times.'
      );
      return;
    }

    if (checkOutMs <= checkInMs) {
      setValidationError(
        lang === 'ur'
          ? 'چیک آؤٹ کی تاریخ اور وقت انٹری کے وقت سے بعد کا ہونا چاہیے۔'
          : 'Check-out date and time must be after check-in date and time.'
      );
      return;
    }

    const trimmedName = draft.guestName.trim();
    const trimmedPhone = draft.guestPhone.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setValidationError(
        lang === 'ur'
          ? 'براہِ کرم مہمان کا نام درج کریں۔'
          : 'Please enter your name.'
      );
      return;
    }

    if (phoneDigits.length < 7) {
      setValidationError(
        lang === 'ur'
          ? 'براہِ کرم درست فون نمبر درج کریں۔'
          : 'Please enter a valid phone number.'
      );
      return;
    }

    const unitLabel = `${lang === 'ur' ? selectedUnit.numberUr : selectedUnit.numberEn} (${selectedUnit.sizeLabel})`;
    const activeUnitPrice = roomPricesMap[selectedUnit.id];
    const nights = Math.max(1, Math.round((checkOutMs - checkInMs) / 86400000));
    const pricePerNight = typeof activeUnitPrice === 'number' && activeUnitPrice > 0 ? activeUnitPrice : undefined;
    const totalPrice = pricePerNight ? pricePerNight * nights : undefined;

    const record: RoomBookingRecord = {
      unitId: selectedUnit.id,
      roomId: selectedUnit.packageId,
      unitLabel,
      checkInDate: draft.checkIn,
      checkInTime: draft.checkInTime,
      checkOutDate: draft.checkOut,
      checkOutTime: draft.checkOutTime,
      guestName: trimmedName,
      guestPhone: trimmedPhone,
      adults: draft.adults,
      children: draft.children,
      pricePerNight,
      totalPrice,
      notes: draft.notes.trim() || undefined,
      bookedAt: new Date().toISOString(),
    };

    setSubmitting(true);
    try {
      await onConfirmBooking(record);
      setConfirmedRecord(record);
      onUpdateDraft({
        ...draft,
        guestName: '',
        guestPhone: '',
        notes: '',
      });
    } catch (err) {
      setValidationError(
        err instanceof Error
          ? err.message
          : lang === 'ur'
            ? 'کمرہ بک کرنے میں دشواری پیش آئی۔ دوبارہ کوشش کریں۔'
            : 'Unable to complete booking. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const confirmedMessageText = confirmedRecord
    ? buildWhatsAppMessage(
        {
          unitId: confirmedRecord.unitId,
          roomId: confirmedRecord.roomId,
          unitLabel: confirmedRecord.unitLabel,
          checkIn: confirmedRecord.checkInDate,
          checkInTime: confirmedRecord.checkInTime,
          checkOut: confirmedRecord.checkOutDate,
          checkOutTime: confirmedRecord.checkOutTime,
          adults: confirmedRecord.adults,
          children: confirmedRecord.children,
          guestName: confirmedRecord.guestName ?? '',
          guestPhone: confirmedRecord.guestPhone ?? '',
          notes: confirmedRecord.notes ?? '',
        },
        lang
      )
    : '';
  const confirmedWhatsAppHref = buildWhatsAppUrl(confirmedMessageText);

  const handleCopyConfirmed = async () => {
    try {
      await navigator.clipboard.writeText(confirmedMessageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#0F1E1C] text-white flex items-center justify-between gap-4">
          <div>
            <h2 id="booking-modal-title" className="font-display text-xl font-semibold">
              {lang === 'ur' ? 'کمرہ بکنگ فارم' : 'Room Booking Form'}
            </h2>
            <p className="text-xs text-stone-300 mt-0.5">
              {lang === 'ur' ? RESORT_BRAND.nameUr : RESORT_BRAND.nameEn} ·{' '}
              <span dir="ltr">{RESORT_BRAND.whatsappDisplay}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ur' ? 'بند کریں' : 'Close booking modal'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-stone-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedRecord ? (
          <div className="p-6 space-y-5">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-[#15803D] font-semibold text-base">
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'ur'
                    ? 'کمرہ بُک ہو گیا اور تفصیلات محفوظ ہو گئیں!'
                    : 'Room Booked & Details Saved!'}
                </span>
              </div>

              <div className="text-sm text-[#17211F] space-y-1.5">
                <p>
                  <span className="text-stone-600">
                    {lang === 'ur' ? 'کمرہ: ' : 'Room: '}
                  </span>
                  <span className="font-semibold">{confirmedRecord.unitLabel}</span>
                </p>
                <p>
                  <span className="text-stone-600">
                    {lang === 'ur' ? 'مہمان کا نام: ' : 'Guest Name: '}
                  </span>
                  <span className="font-semibold">{confirmedRecord.guestName}</span>
                </p>
                <p className="tabular-nums">
                  <span className="text-stone-600">
                    {lang === 'ur' ? 'فون نمبر: ' : 'Phone Number: '}
                  </span>
                  <span dir="ltr" className="font-semibold">
                    {confirmedRecord.guestPhone}
                  </span>
                </p>
                <p className="tabular-nums">
                  <span className="text-stone-600">
                    {lang === 'ur' ? 'افراد: ' : 'Guests: '}
                  </span>
                  {lang === 'ur'
                    ? `${confirmedRecord.adults} بڑے، ${confirmedRecord.children} بچے`
                    : `${confirmedRecord.adults} Adults, ${confirmedRecord.children} Children`}
                </p>
                <p className="tabular-nums">
                  <span className="text-stone-600">
                    {lang === 'ur' ? 'انٹری: ' : 'Check-in: '}
                  </span>
                  {confirmedRecord.checkInDate} ·{' '}
                  {formatTimeDisplay(confirmedRecord.checkInTime)}
                </p>
                <p className="tabular-nums">
                  <span className="text-stone-600">
                    {lang === 'ur' ? 'چیک آؤٹ: ' : 'Check-out: '}
                  </span>
                  {confirmedRecord.checkOutDate} ·{' '}
                  {formatTimeDisplay(confirmedRecord.checkOutTime)}
                </p>
                {confirmedRecord.notes && (
                  <p>
                    <span className="text-stone-600">
                      {lang === 'ur' ? 'خصوصی درخواست: ' : 'Notes: '}
                    </span>
                    {confirmedRecord.notes}
                  </p>
                )}
              </div>

              {bankAccountInfo && (
                <div className="pt-3 border-t border-emerald-200/80 bg-white/70 rounded-xl p-3.5 space-y-1.5 text-xs">
                  <div className="font-semibold text-[#0D5C53]">
                    {lang === 'ur' ? 'آن لائن ادائیگی کا اکاؤنٹ (بینک / ایزی پیسا / جیز کیش):' : 'Payment Account Details:'}
                  </div>
                  <div className="space-y-1 text-[#17211F]">
                    <p><span className="text-stone-500">{lang === 'ur' ? 'بینک/والیٹ: ' : 'Bank/Wallet: '}</span><span className="font-semibold">{bankAccountInfo.bankName}</span></p>
                    <p><span className="text-stone-500">{lang === 'ur' ? 'اکاؤنٹ ٹائٹل: ' : 'Account Title: '}</span><span className="font-semibold">{bankAccountInfo.accountTitle}</span></p>
                    <p className="tabular-nums"><span className="text-stone-500">{lang === 'ur' ? 'اکاؤنٹ نمبر: ' : 'Account Number: '}</span><span dir="ltr" className="font-semibold select-all">{bankAccountInfo.accountNumber}</span></p>
                    {bankAccountInfo.iban && (
                      <p className="tabular-nums"><span className="text-stone-500">IBAN: </span><span dir="ltr" className="font-semibold select-all">{bankAccountInfo.iban}</span></p>
                    )}
                    {bankAccountInfo.jazzcashOrEasypaisa && (
                      <p className="tabular-nums"><span className="text-stone-500">{lang === 'ur' ? 'متبادل (جیز کیش/ایزی پیسا): ' : 'JazzCash/EasyPaisa: '}</span><span dir="ltr" className="font-semibold select-all">{bankAccountInfo.jazzcashOrEasypaisa}</span></p>
                    )}
                    {bankAccountInfo.notes && (
                      <p className="text-stone-600 italic mt-1">{bankAccountInfo.notes}</p>
                    )}
                  </div>
                </div>
              )}

              <p className="text-xs text-[#0D5C53] pt-2 border-t border-emerald-200/80">
                {lang === 'ur'
                  ? `آپ کی تمام تفصیلات (نام اور نمبر سمیت) مالک کے پاس محفوظ ہو گئی ہیں۔ چیک آؤٹ (${confirmedRecord.checkOutDate} · ${formatTimeDisplay(confirmedRecord.checkOutTime)}) کے بعد کمرہ خودکار طور پر موجود ہو جائے گا۔`
                  : `All guest details (name & phone) are saved for the resort owner. This room will automatically become Available after check-out (${confirmedRecord.checkOutDate} at ${formatTimeDisplay(confirmedRecord.checkOutTime)}).`}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={confirmedWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'ur'
                    ? 'واٹس ایپ پر بکنگ بھیجیں'
                    : 'Send Booking on WhatsApp'}
                </span>
              </a>

              <button
                type="button"
                onClick={handleCopyConfirmed}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-[#17211F] bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                    <span>{lang === 'ur' ? 'کاپی' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-stone-600" aria-hidden="true" />
                    <span>{lang === 'ur' ? 'کاپی' : 'Copy'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 text-sm font-medium text-[#17211F] bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-xl transition-colors cursor-pointer"
              >
                {lang === 'ur' ? 'مکمل' : 'Done'}
              </button>
            </div>
          </div>
        ) : (
          /* Form Body */
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
            <div>
              <label
                htmlFor="booking-unit"
                className="block text-xs font-medium text-stone-600 mb-1.5"
              >
                {lang === 'ur' ? 'موجود کمرہ منتخب کریں' : 'Select Available Room'}
              </label>
              {availableUnits.length > 0 ? (
                <select
                  id="booking-unit"
                  value={selectedUnit?.id ?? ''}
                  onChange={(e) => {
                    const chosen = availableUnits.find((u) => u.id === e.target.value);
                    if (!chosen) return;
                    const label = `${lang === 'ur' ? chosen.numberUr : chosen.numberEn} (${chosen.sizeLabel})`;
                    const unitPrice = roomPricesMap[chosen.id];
                    onUpdateDraft({
                      ...draft,
                      unitId: chosen.id,
                      roomId: chosen.packageId,
                      unitLabel: label,
                      pricePerNight: typeof unitPrice === 'number' && unitPrice > 0 ? unitPrice : undefined,
                    });
                  }}
                  className="w-full h-11 px-3.5 text-sm text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
                >
                  {availableUnits.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {lang === 'ur' ? unit.numberUr : unit.numberEn} ({unit.sizeLabel}{' '}
                      {lang === 'ur' ? 'فٹ' : 'ft'})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="px-3.5 py-2.5 text-sm text-stone-600 bg-stone-100 border border-stone-200 rounded-lg">
                  {lang === 'ur'
                    ? 'اس وقت تمام ۶ کمرے بُکڈ ہیں۔'
                    : 'All 6 rooms are currently booked.'}
                </div>
              )}
            </div>

            {selectedUnit && selectedPhotoUrl && (
              <div className="rounded-xl overflow-hidden border border-stone-200 bg-[#F7F6F2]">
                <img
                  src={selectedPhotoUrl}
                  alt={`${lang === 'ur' ? selectedUnit.numberUr : selectedUnit.numberEn} (${selectedUnit.sizeLabel})`}
                  className="w-full h-52 sm:h-60 object-cover"
                />
                <div className="px-3.5 py-2 border-t border-stone-200 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#17211F]">
                    {lang === 'ur' ? selectedUnit.numberUr : selectedUnit.numberEn} (
                    {selectedUnit.sizeLabel} {lang === 'ur' ? 'فٹ' : 'ft'})
                  </span>
                  <span className="text-[#0D5C53] font-medium">
                    {lang === 'ur' ? 'کمرے کی تصویر' : 'Room Photo'}
                  </span>
                </div>
              </div>
            )}

            {/* Entry (Check-in) Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="booking-checkin"
                  className="block text-xs font-medium text-stone-600 mb-1.5"
                >
                  {lang === 'ur' ? 'انٹری تاریخ (چیک ان)' : 'Check-in Date'}
                </label>
                <input
                  id="booking-checkin"
                  type="date"
                  required
                  value={draft.checkIn}
                  onChange={(e) => {
                    const nextCheckIn = e.target.value;
                    const nextCheckOut =
                      nextCheckIn >= draft.checkOut
                        ? addDaysToDateStr(nextCheckIn, 1)
                        : draft.checkOut;
                    onUpdateDraft({
                      ...draft,
                      checkIn: nextCheckIn,
                      checkOut: nextCheckOut,
                    });
                    setValidationError(null);
                  }}
                  className="w-full h-11 px-3.5 text-sm text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-checkin-time"
                  className="block text-xs font-medium text-stone-600 mb-1.5"
                >
                  {lang === 'ur' ? 'انٹری وقت (چیک ان)' : 'Check-in Time'}
                </label>
                <input
                  id="booking-checkin-time"
                  type="time"
                  required
                  value={draft.checkInTime}
                  onChange={(e) => {
                    onUpdateDraft({ ...draft, checkInTime: e.target.value });
                    setValidationError(null);
                  }}
                  className="w-full h-11 px-3.5 text-sm text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
                />
              </div>
            </div>

            {/* Check-out Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="booking-checkout"
                  className="block text-xs font-medium text-stone-600 mb-1.5"
                >
                  {lang === 'ur' ? 'چیک آؤٹ تاریخ' : 'Check-out Date'}
                </label>
                <input
                  id="booking-checkout"
                  type="date"
                  required
                  min={draft.checkIn}
                  value={draft.checkOut}
                  onChange={(e) => {
                    onUpdateDraft({ ...draft, checkOut: e.target.value });
                    setValidationError(null);
                  }}
                  className="w-full h-11 px-3.5 text-sm text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-checkout-time"
                  className="block text-xs font-medium text-stone-600 mb-1.5"
                >
                  {lang === 'ur' ? 'چیک آؤٹ وقت' : 'Check-out Time'}
                </label>
                <input
                  id="booking-checkout-time"
                  type="time"
                  required
                  value={draft.checkOutTime}
                  onChange={(e) => {
                    onUpdateDraft({ ...draft, checkOutTime: e.target.value });
                    setValidationError(null);
                  }}
                  className="w-full h-11 px-3.5 text-sm text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="booking-adults"
                  className="block text-xs font-medium text-stone-600 mb-1.5"
                >
                  {lang === 'ur' ? 'بڑے افراد' : 'Adults'}
                </label>
                <select
                  id="booking-adults"
                  value={draft.adults}
                  onChange={(e) =>
                    onUpdateDraft({ ...draft, adults: Number(e.target.value) })
                  }
                  className="w-full h-11 px-3.5 text-sm text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10].map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-children"
                  className="block text-xs font-medium text-stone-600 mb-1.5"
                >
                  {lang === 'ur' ? 'بچے' : 'Children'}
                </label>
                <select
                  id="booking-children"
                  value={draft.children}
                  onChange={(e) =>
                    onUpdateDraft({ ...draft, children: Number(e.target.value) })
                  }
                  className="w-full h-11 px-3.5 text-sm text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
                >
                  {[0, 1, 2, 3, 4, 5].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-xs font-medium text-stone-600 mb-1.5"
                >
                  {lang === 'ur' ? 'مہمان کا نام *' : 'Guest Name *'}
                </label>
                <input
                  id="booking-name"
                  type="text"
                  required
                  value={draft.guestName}
                  onChange={(e) => {
                    onUpdateDraft({ ...draft, guestName: e.target.value });
                    setValidationError(null);
                  }}
                  placeholder={lang === 'ur' ? 'مثال: احمد خان' : 'e.g. Tariq Mahmood'}
                  className="w-full h-11 px-3.5 text-sm text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-xs font-medium text-stone-600 mb-1.5"
                >
                  {lang === 'ur' ? 'فون نمبر *' : 'Phone Number *'}
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  required
                  value={draft.guestPhone}
                  onChange={(e) => {
                    onUpdateDraft({ ...draft, guestPhone: e.target.value });
                    setValidationError(null);
                  }}
                  placeholder="03XX-XXXXXXX"
                  className="w-full h-11 px-3.5 text-sm text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-notes"
                className="block text-xs font-medium text-stone-600 mb-1.5"
              >
                {lang === 'ur' ? 'خصوصی درخواست (اختیاری)' : 'Special Requests (Optional)'}
              </label>
              <textarea
                id="booking-notes"
                rows={2}
                value={draft.notes}
                onChange={(e) =>
                  onUpdateDraft({ ...draft, notes: e.target.value })
                }
                placeholder={
                  lang === 'ur'
                    ? 'اضافی گدا، گراؤنڈ فلور کمرہ، یا کھانے کی درخواست...'
                    : 'Extra mattress, ground-floor room for elders, trout dinner...'
                }
                className="w-full px-3.5 py-2.5 text-sm text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
              />
            </div>

            {validationError && (
              <div
                role="alert"
                className="px-3.5 py-2.5 text-xs sm:text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
              >
                {validationError}
              </div>
            )}

            {/* Available Rooms List Box */}
            <div className="bg-[#F7F6F2] border border-stone-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#17211F]">
                  {lang === 'ur'
                    ? `موجود کمروں کی فہرست (${availableUnits.length})`
                    : `Available Rooms List (${availableUnits.length})`}
                </span>
                <span className="text-[11px] text-[#15803D] font-medium tabular-nums">
                  {lang === 'ur'
                    ? `کل ۶ میں سے ${availableUnits.length} موجود`
                    : `${availableUnits.length} of 6 available`}
                </span>
              </div>

              {availableUnits.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {availableUnits.map((unit) => {
                    const isSelected = selectedUnit?.id === unit.id;
                    const unitTitle = lang === 'ur' ? unit.numberUr : unit.numberEn;
                    const unitLabel = `${unitTitle} (${unit.sizeLabel})`;

                    return (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() =>
                          onUpdateDraft({
                            ...draft,
                            unitId: unit.id,
                            roomId: unit.packageId,
                            unitLabel,
                          })
                        }
                        className={`text-left px-3 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5C53] ${
                          isSelected
                            ? 'bg-emerald-50 border-[#15803D] text-[#17211F]'
                            : 'bg-white border-stone-200 hover:border-[#0D5C53] text-[#17211F]'
                        }`}
                      >
                        <div className="min-w-0 flex items-center gap-2.5">
                          {roomPhotosMap[unit.id] && (
                            <img
                              src={roomPhotosMap[unit.id]}
                              alt={unitLabel}
                              className="w-10 h-10 rounded-md object-cover border border-stone-200 shrink-0"
                            />
                          )}
                          <div className="text-xs font-semibold truncate">
                            {unitTitle}{' '}
                            <span className="text-[#0D5C53] tabular-nums">
                              ({unit.sizeLabel} {lang === 'ur' ? 'فٹ' : 'ft'})
                            </span>
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold shrink-0 ${
                            isSelected ? 'text-[#15803D]' : 'text-stone-500'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {isSelected
                              ? lang === 'ur'
                                ? 'منتخب'
                                : 'Selected'
                              : lang === 'ur'
                                ? 'موجود'
                                : 'Available'}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-stone-600">
                  {lang === 'ur'
                    ? 'اس وقت تمام ۶ کمرے بُکڈ ہیں۔'
                    : 'All 6 rooms are currently booked.'}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="submit"
                disabled={availableUnits.length === 0 || submitting}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D5C53] ${
                  availableUnits.length > 0 && !submitting
                    ? 'text-white bg-[#0D5C53] hover:bg-[#094740] cursor-pointer'
                    : 'text-stone-500 bg-stone-200 cursor-not-allowed'
                }`}
              >
                <CalendarCheck2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {submitting
                    ? lang === 'ur'
                      ? 'بکنگ محفوظ ہو رہی ہے...'
                      : 'Saving Booking...'
                    : lang === 'ur'
                      ? 'کمرہ بُک کریں (تفصیل محفوظ کریں)'
                      : 'Confirm Booking'}
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 text-sm font-medium text-[#17211F] bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5C53]"
              >
                {lang === 'ur' ? 'منسوخ کریں' : 'Cancel'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
