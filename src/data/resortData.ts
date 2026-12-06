export type Language = 'en' | 'ur';

export interface RoomUnit {
  id: string;
  numberEn: string;
  numberUr: string;
  sizeLabel: '12×12' | '10×12';
  packageId: 'room-12x12' | 'room-10x12';
  viewEn: string;
  viewUr: string;
  defaultAvailable: boolean;
}

export interface RoomPackage {
  id: 'room-12x12' | 'room-10x12';
  totalUnits: number;
  nameEn: string;
  nameUr: string;
  specsEn: string;
  specsUr: string;
  descriptionEn: string;
  descriptionUr: string;
  highlightsEn: string[];
  highlightsUr: string[];
}

export interface AmenityItem {
  number: string;
  titleEn: string;
  titleUr: string;
  detailEn: string;
  detailUr: string;
}

export interface GalleryItem {
  id: string;
  category: 'grounds' | 'dining';
  titleEn: string;
  titleUr: string;
  captionEn: string;
  captionUr: string;
  imageUrl: string;
}

export interface BookingDraft {
  unitId?: string;
  roomId: string;
  unitLabel?: string;
  checkIn: string;
  checkInTime: string;
  checkOut: string;
  checkOutTime: string;
  adults: number;
  children: number;
  pricePerNight?: number;
  totalPrice?: number;
  guestName: string;
  guestPhone: string;
  notes: string;
}

export interface RoomBookingRecord {
  unitId: string;
  roomId: string;
  unitLabel: string;
  checkInDate: string;
  checkInTime: string;
  checkOutDate: string;
  checkOutTime: string;
  guestName?: string;
  guestPhone?: string;
  adults: number;
  children: number;
  pricePerNight?: number;
  totalPrice?: number;
  notes?: string;
  bookedAt: string;
  checkedOutAt?: string;
  checkoutType?: 'auto' | 'manual';
}

export const RESORT_BRAND = {
  nameUr: 'چوکیل ریور سائیڈ فیملی ریزورٹ',
  nameEn: 'Chokail Riverside Family Resort',
  locationUr: 'چوکیل سیرئی، بحرین، سوات',
  locationEn: 'Chokail Serai, Bahrain, Swat Valley',
  riverUr: 'دریائے چوکیل کے کنارے',
  riverEn: 'Along the Chokail River',
  whatsappDigits: '923108752033',
  whatsappDisplay: '0310-8752033',
  checkInTime: '2:00 PM',
  checkOutTime: '12:00 PM',
};

export const INITIAL_ROOM_UNITS: RoomUnit[] = [
  {
    id: 'unit-01',
    numberEn: 'Room 01',
    numberUr: 'کمرہ 01',
    sizeLabel: '12×12',
    packageId: 'room-12x12',
    viewEn: 'Chokail River View · Ground Level',
    viewUr: 'دریائے چوکیل ویو · گراؤنڈ فلور',
    defaultAvailable: true,
  },
  {
    id: 'unit-02',
    numberEn: 'Room 02',
    numberUr: 'کمرہ 02',
    sizeLabel: '10×12',
    packageId: 'room-10x12',
    viewEn: 'Chokail River View · Terrace Access',
    viewUr: 'دریائے چوکیل ویو · ٹیرس کے ساتھ',
    defaultAvailable: true,
  },
  {
    id: 'unit-03',
    numberEn: 'Room 03',
    numberUr: 'کمرہ 03',
    sizeLabel: '12×12',
    packageId: 'room-12x12',
    viewEn: 'Garden & River Lawn Facing',
    viewUr: 'باغ اور دریا کنارے لان ویو',
    defaultAvailable: true,
  },
  {
    id: 'unit-04',
    numberEn: 'Room 04',
    numberUr: 'کمرہ 04',
    sizeLabel: '12×12',
    packageId: 'room-12x12',
    viewEn: 'Quiet Family Wing · Mountain View',
    viewUr: 'پُرسکون فیملی ونگ · پہاڑی منظر',
    defaultAvailable: true,
  },
  {
    id: 'unit-05',
    numberEn: 'Room 05',
    numberUr: 'کمرہ 05',
    sizeLabel: '10×12',
    packageId: 'room-10x12',
    viewEn: 'Pine Ridge & Courtyard Facing',
    viewUr: 'صنوبر پہاڑ اور صحن ویو',
    defaultAvailable: true,
  },
  {
    id: 'unit-06',
    numberEn: 'Room 06',
    numberUr: 'کمرہ 06',
    sizeLabel: '12×12',
    packageId: 'room-12x12',
    viewEn: 'Courtyard & Family Lawn Access',
    viewUr: 'صحن اور فیملی لان کے قریب',
    defaultAvailable: true,
  },
];

export const ROOM_PACKAGES: RoomPackage[] = [
  {
    id: 'room-12x12',
    totalUnits: 4,
    nameEn: '12×12 Family Room (4 Rooms)',
    nameUr: '12×12 فیملی کمرہ (۴ کمرے)',
    specsEn: '12×12 ft · Up to 4 Guests · Attached Bath',
    specsUr: '12×12 فٹ · ۴ افراد کی گنجائش · اٹیچڈ باتھ',
    descriptionEn:
      'Spacious 12×12 rooms built for families seeking extra comfort along the Chokail River, with warm bedding, clean attached baths, and quiet surroundings.',
    descriptionUr:
      'دریائے چوکیل کے کنارے فیملیز کے لیے کشادہ 12×12 کمرے، جن میں آرام دہ بستر، صاف اٹیچڈ باتھ اور پُرسکون ماحول میسر ہے۔',
    highlightsEn: [
      '4 dedicated 12×12 rooms (Room 01, 03, 04 & 06)',
      '24/7 hot water geyser & silent generator backup',
      'Extra mattress available on request for children',
      'Direct access to riverside family lawn',
    ],
    highlightsUr: [
      '۴ کشادہ 12×12 کمرے (کمرہ 01، 03، 04 اور 06)',
      '۲۴ گھنٹے گرم پانی اور بیک اپ بجلی کی سہولت',
      'بچوں کے لیے اضافی گدے کی سہولت موجود',
      'دریا کنارے فیملی لان تک براہِ راست رسائی',
    ],
  },
  {
    id: 'room-10x12',
    totalUnits: 2,
    nameEn: '10×12 Cozy Room (2 Rooms)',
    nameUr: '10×12 فیملی کمرہ (۲ کمرے)',
    specsEn: '10×12 ft · 2–3 Guests · Attached Bath',
    specsUr: '10×12 فٹ · ۲ تا ۳ افراد · اٹیچڈ باتھ',
    descriptionEn:
      'Warm, well-insulated 10×12 rooms ideal for couples or small families visiting Chokail Serai, Bahrain, offering peaceful mountain air and courtyard access.',
    descriptionUr:
      'چوکیل سیرئی بحرین میں جوڑوں اور چھوٹی فیملیز کے لیے آرام دہ 10×12 کمرے، پہاڑی تازہ ہوا اور صحن کی سہولت کے ساتھ۔',
    highlightsEn: [
      '2 cozy 10×12 rooms (Room 02 & Room 05)',
      'Attached bath with instant hot water & heater',
      'Complimentary morning valley tea service',
      'Safe gated courtyard & free inside parking',
    ],
    highlightsUr: [
      '۲ آرام دہ 10×12 کمرے (کمرہ 02 اور کمرہ 05)',
      'اٹیچڈ باتھ، فوری گرم پانی اور ہیٹر کی سہولت',
      'صبح کی چائے اور کمرے میں سروس دستیاب',
      'محفوظ چاردیواری اور مفت اندرونی پارکنگ',
    ],
  },
];

export const AMENITIES: AmenityItem[] = [
  {
    number: '01',
    titleEn: 'Chokail River Dining & Fresh Trout Kitchen',
    titleUr: 'دریائے چوکیل کے کنارے کھانا اور تازہ ٹراؤٹ',
    detailEn:
      'Enjoy freshly grilled Swat trout, traditional karahi, and homemade parathas served beside the Chokail River in a quiet, family-only dining area.',
    detailUr:
      'دریائے چوکیل کے کنارے فیملیز کے لیے مخصوص پُرسکون ماحول میں تازہ گرلڈ ٹراؤٹ مچھلی، دیسی کڑاہی اور ناشتہ پیش کیا جاتا ہے۔',
  },
  {
    number: '02',
    titleEn: 'Private Gated Lawn & Family Privacy',
    titleUr: 'محفوظ چاردیواری اور فیملی لان',
    detailEn:
      'Dedicated boundary walls, calm walking paths, and shaded outdoor seating strictly reserved for staying families and children.',
    detailUr:
      'بچوں کے کھیلنے اور فیملیز کے بیٹھنے کے لیے محفوظ چاردیواری کے اندر سبزہ زار اور سایہ دار نشست گاہیں موجود ہیں۔',
  },
  {
    number: '03',
    titleEn: '24/7 Power Backup & Hot Water',
    titleUr: '۲۴ گھنٹے بجلی اور گرم پانی',
    detailEn:
      'Silent backup generator support and reliable room geysers ensure uninterrupted comfort throughout every season in Bahrain, Swat.',
    detailUr:
      'سائلنٹ جنریٹر اور ہر موسم کے لیے گرم پانی کے گیزر کی سہولت بلا تعطل دستیاب رہتی ہے۔',
  },
  {
    number: '04',
    titleEn: 'Secure Inside Parking',
    titleUr: 'اندرونِ ریزورٹ محفوظ پارکنگ',
    detailEn:
      'Spacious, paved on-site vehicle parking right inside the resort gates with night watchman care.',
    detailUr:
      'ریزورٹ کے گیٹ کے اندر تمام مہمانوں کی گاڑیوں کے لیے کشادہ اور چوکیدار کے زیرِ نگرانی محفوظ پارکنگ۔',
  },
  {
    number: '05',
    titleEn: 'Evening Bonfire & Kashmiri Tea',
    titleUr: 'شام کا الاؤ اور کشمیری چائے',
    detailEn:
      'Gather with family around a warm cedar bonfire beside the Chokail River with freshly brewed Sabz Chai and dry fruits.',
    detailUr:
      'دریائے چوکیل کی ٹھنڈی ہوا میں فیملی کے ساتھ الاؤ اور تازہ سبز یا کشمیری چائے کا پُرسکون انتظام۔',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-river-front',
    category: 'grounds',
    titleEn: 'Chokail Riverfront Panorama',
    titleUr: 'دریائے چوکیل کا دلکش کنارہ',
    captionEn:
      'Clear mountain waters of the Chokail River flowing right past our Chokail Serai family resort grounds.',
    captionUr:
      'چوکیل سیرئی ریزورٹ کے بالکل ساتھ بہتا ہوا دریائے چوکیل کا شفاف اور ٹھنڈا پانی۔',
    imageUrl: '/src/assets/images/hero_swat_riverside_1796544715643.jpg',
  },
  {
    id: 'gal-dining',
    category: 'dining',
    titleEn: 'Riverside Family Dining Terrace',
    titleUr: 'دریا کنارے فیملی ڈائننگ ٹیرس',
    captionEn:
      'Open-air seating beside the Chokail River serving freshly caught local trout and warm family meals.',
    captionUr:
      'دریائے چوکیل کے کنارے کھلی فضا میں فیملیز کے لیے تازہ ٹراؤٹ اور کھانے کا انتظام۔',
    imageUrl: '/src/assets/images/gallery_riverside_dining_1796544717434.jpg',
  },
  {
    id: 'gal-bonfire',
    category: 'dining',
    titleEn: 'Evening Bonfire Lawn',
    titleUr: 'شام کا الاؤ اور فیملی لان',
    captionEn:
      'Cool mountain evenings around a quiet family bonfire under the stars in Chokail Serai, Bahrain.',
    captionUr:
      'چوکیل سیرئی بحرین کی ٹھنڈی شاموں میں فیملیز کے لیے محفوظ لان اور الاؤ۔',
    imageUrl: '/src/assets/images/gallery_bonfire_lawn_1796544718332.jpg',
  },
];

export function formatDateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToDateStr(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return formatDateLocal(dt);
}

export function parseLocalDateTime(dateStr: string, timeStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = (timeStr || '12:00').split(':').map(Number);
  if (!y || !m || !d) return NaN;
  return new Date(
    y,
    m - 1,
    d,
    Number.isFinite(hh) ? hh : 12,
    Number.isFinite(mm) ? mm : 0,
    0,
    0
  ).getTime();
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = parseLocalDateTime(checkIn, '00:00');
  const end = parseLocalDateTime(checkOut, '00:00');
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return 1;
  }
  return Math.max(1, Math.round((end - start) / 86400000));
}

export function formatTimeDisplay(timeStr: string): string {
  const [hhStr, mmStr] = (timeStr || '12:00').split(':');
  const hh = Number(hhStr);
  const mm = Number(mmStr);
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return timeStr;
  const period = hh >= 12 ? 'PM' : 'AM';
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${hour12}:${String(mm).padStart(2, '0')} ${period}`;
}

export function isCheckoutExpired(
  record: RoomBookingRecord,
  nowMs: number = Date.now()
): boolean {
  const checkoutMs = parseLocalDateTime(record.checkOutDate, record.checkOutTime);
  if (!Number.isFinite(checkoutMs)) return false;
  return nowMs >= checkoutMs;
}

export function buildWhatsAppMessage(draft: BookingDraft, lang: Language): string {
  const pkg = ROOM_PACKAGES.find((r) => r.id === draft.roomId) ?? ROOM_PACKAGES[0];
  const nights = calculateNights(draft.checkIn, draft.checkOut);
  const price = draft.pricePerNight && draft.pricePerNight > 0 ? draft.pricePerNight : undefined;
  const total = price ? price * nights : undefined;

  if (lang === 'ur') {
    const roomSelection = draft.unitLabel
      ? `${draft.unitLabel} — ${pkg.nameUr}`
      : pkg.nameUr;

    return [
      `السلام علیکم، میں ${RESORT_BRAND.nameUr} (${RESORT_BRAND.locationUr}) میں کمرہ بک کروانا چاہتا ہوں:`,
      `کمرہ: ${roomSelection}`,
      price ? `کرایہ فی رات: Rs. ${price.toLocaleString('en-PK')}` : '',
      `انٹری تاریخ و وقت: ${draft.checkIn} · ${formatTimeDisplay(draft.checkInTime)}`,
      `چیک آؤٹ تاریخ و وقت: ${draft.checkOut} · ${formatTimeDisplay(draft.checkOutTime)}`,
      `مدت: ${nights} راتیں`,
      total ? `کل تخمینہ کرایہ (${nights} راتیں): Rs. ${total.toLocaleString('en-PK')}` : '',
      `افراد: ${draft.adults} بڑے، ${draft.children} بچے`,
      draft.guestName.trim() ? `نام: ${draft.guestName.trim()}` : '',
      draft.guestPhone.trim() ? `فون: ${draft.guestPhone.trim()}` : '',
      draft.notes.trim() ? `خصوصی درخواست: ${draft.notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  const roomSelection = draft.unitLabel
    ? `${draft.unitLabel} — ${pkg.nameEn}`
    : pkg.nameEn;

  return [
    `Assalam-o-Alaikum, I would like to book a room at ${RESORT_BRAND.nameEn} (${RESORT_BRAND.locationEn}):`,
    `Room: ${roomSelection}`,
    price ? `Rate per night: Rs. ${price.toLocaleString('en-PK')}` : '',
    `Check-in: ${draft.checkIn} at ${formatTimeDisplay(draft.checkInTime)}`,
    `Check-out: ${draft.checkOut} at ${formatTimeDisplay(draft.checkOutTime)}`,
    `Duration: ${nights} ${nights === 1 ? 'Night' : 'Nights'}`,
    total ? `Total Estimated (${nights} ${nights === 1 ? 'night' : 'nights'}): Rs. ${total.toLocaleString('en-PK')}` : '',
    `Guests: ${draft.adults} Adults, ${draft.children} Children`,
    draft.guestName.trim() ? `Name: ${draft.guestName.trim()}` : '',
    draft.guestPhone.trim() ? `Phone: ${draft.guestPhone.trim()}` : '',
    draft.notes.trim() ? `Notes: ${draft.notes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${RESORT_BRAND.whatsappDigits}?text=${encodeURIComponent(
    message
  )}`;
}

export function formatPhoneForWhatsApp(phone?: string): string | null {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return null;
  if (digits.startsWith('0') && digits.length === 11) {
    digits = `92${digits.slice(1)}`;
  }
  return `https://wa.me/${digits}`;
}

export function formatBookedAtDisplay(isoStr?: string, lang: Language = 'en'): string {
  if (!isoStr) return '—';
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return isoStr;
  return dt.toLocaleString(lang === 'ur' ? 'en-PK' : 'en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export async function prepareRoomPhotoDataUrl(file: File): Promise<string> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files are allowed.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  // Resize large camera photos cleanly on canvas so uploads stay fast and lightweight
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Invalid image file.'));
      el.src = rawDataUrl;
    });

    const maxDim = 1920;
    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;
    if (width > maxDim || height > maxDim) {
      const ratio = Math.min(maxDim / width, maxDim / height);
      width = Math.max(1, Math.round(width * ratio));
      height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, width, height);
      const outputMime =
        file.type === 'image/png' && file.size < 900 * 1024 ? 'image/png' : 'image/jpeg';
      return canvas.toDataURL(outputMime, 0.85);
    }
  } catch {
    // Fallback to raw data URL if already a valid JPEG/PNG/WebP under 3.5 MB
  }

  if (allowedTypes.includes(file.type) && file.size <= 3.5 * 1024 * 1024) {
    return rawDataUrl;
  }
  throw new Error('Please choose a JPG, PNG, or WebP image.');
}


