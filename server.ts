import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

dotenv.config();

interface RoomUnitMeta {
  id: string;
  numberEn: string;
  sizeLabel: '12×12' | '10×12';
  packageId: 'room-12x12' | 'room-10x12';
  defaultAvailable: boolean;
}

interface RoomBookingRecord {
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

interface PublicBookingSchedule {
  unitId: string;
  roomId: string;
  unitLabel: string;
  checkOutDate: string;
  checkOutTime: string;
}

interface OwnerCredentialHash {
  salt: string;
  hash: string;
}

interface RoomPhotoMeta {
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  updatedAt: string;
}

interface HeroPhotoMeta {
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  updatedAt: string;
}

interface BankAccountInfo {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban?: string;
  jazzcashOrEasypaisa?: string;
  notes?: string;
}

interface PersistedStore {
  availabilityMap: Record<string, boolean>;
  bookingsMap: Record<string, RoomBookingRecord>;
  bookingHistory: RoomBookingRecord[];
  roomPhotosMap?: Record<string, RoomPhotoMeta>;
  roomPricesMap?: Record<string, number>;
  bankAccountInfo?: BankAccountInfo;
  heroPhotoMeta?: HeroPhotoMeta;
  ownerCredential?: OwnerCredentialHash;
}

const ROOM_UNITS: RoomUnitMeta[] = [
  { id: 'unit-01', numberEn: 'Room 01', sizeLabel: '12×12', packageId: 'room-12x12', defaultAvailable: true },
  { id: 'unit-02', numberEn: 'Room 02', sizeLabel: '10×12', packageId: 'room-10x12', defaultAvailable: true },
  { id: 'unit-03', numberEn: 'Room 03', sizeLabel: '12×12', packageId: 'room-12x12', defaultAvailable: true },
  { id: 'unit-04', numberEn: 'Room 04', sizeLabel: '12×12', packageId: 'room-12x12', defaultAvailable: true },
  { id: 'unit-05', numberEn: 'Room 05', sizeLabel: '10×12', packageId: 'room-10x12', defaultAvailable: true },
  { id: 'unit-06', numberEn: 'Room 06', sizeLabel: '12×12', packageId: 'room-12x12', defaultAvailable: true },
];

const VALID_UNIT_IDS = new Set(ROOM_UNITS.map((u) => u.id));
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
const MAX_HISTORY_RECORDS = 1000;

const DATA_DIR = path.resolve(process.cwd(), '.data');
const PHOTOS_DIR = path.resolve(DATA_DIR, 'room-photos');
const HERO_PHOTOS_DIR = path.resolve(DATA_DIR, 'hero-photo');
const STORE_PATH = path.resolve(DATA_DIR, 'resort-store.json');
const MAX_ROOM_PHOTO_BYTES = 4 * 1024 * 1024;

function formatDateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysToDateStr(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return formatDateLocal(dt);
}

function parseLocalDateTime(dateStr: string, timeStr: string): number {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  const timeMatch = /^(\d{2}):(\d{2})$/.exec(timeStr);
  if (!dateMatch || !timeMatch) return NaN;
  const y = Number(dateMatch[1]);
  const m = Number(dateMatch[2]);
  const d = Number(dateMatch[3]);
  const hh = Number(timeMatch[1]);
  const mm = Number(timeMatch[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return NaN;
  return new Date(y, m - 1, d, hh, mm, 0, 0).getTime();
}

function isCheckoutExpired(record: RoomBookingRecord, nowMs: number): boolean {
  const checkoutMs = parseLocalDateTime(record.checkOutDate, record.checkOutTime);
  if (!Number.isFinite(checkoutMs)) return false;
  return nowMs >= checkoutMs;
}

function buildDefaultStore(): PersistedStore {
  const todayStr = formatDateLocal(new Date());
  const tomorrowStr = addDaysToDateStr(todayStr, 1);

  const availabilityMap: Record<string, boolean> = {};
  const bookingsMap: Record<string, RoomBookingRecord> = {};

  for (const unit of ROOM_UNITS) {
    availabilityMap[unit.id] = unit.defaultAvailable;
    if (!unit.defaultAvailable) {
      bookingsMap[unit.id] = {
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

  return { availabilityMap, bookingsMap, bookingHistory: [] };
}

function loadStore(): PersistedStore {
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedStore>;
      const fallback = buildDefaultStore();
      return {
        availabilityMap: { ...fallback.availabilityMap, ...(parsed.availabilityMap ?? {}) },
        bookingsMap: parsed.bookingsMap ?? fallback.bookingsMap,
        bookingHistory: Array.isArray(parsed.bookingHistory) ? parsed.bookingHistory : [],
        roomPhotosMap:
          parsed.roomPhotosMap && typeof parsed.roomPhotosMap === 'object'
            ? parsed.roomPhotosMap
            : {},
        roomPricesMap:
          parsed.roomPricesMap && typeof parsed.roomPricesMap === 'object'
            ? parsed.roomPricesMap
            : {},
        bankAccountInfo:
          parsed.bankAccountInfo && typeof parsed.bankAccountInfo === 'object'
            ? parsed.bankAccountInfo
            : undefined,
        heroPhotoMeta: parsed.heroPhotoMeta,
        ownerCredential: parsed.ownerCredential,
      };
    }
  } catch {
    // Fall back to default store if corrupted
  }
  return buildDefaultStore();
}

function saveStore(nextStore: PersistedStore): void {
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(nextStore, null, 2), 'utf8');
}

const store: PersistedStore = loadStore();

function archiveBooking(record: RoomBookingRecord, checkoutType: 'auto' | 'manual'): void {
  const archived: RoomBookingRecord = {
    ...record,
    checkedOutAt: new Date().toISOString(),
    checkoutType,
  };
  store.bookingHistory = [archived, ...store.bookingHistory].slice(0, MAX_HISTORY_RECORDS);
}

function releaseExpiredRooms(): boolean {
  const now = Date.now();
  let changed = false;

  for (const [unitId, record] of Object.entries(store.bookingsMap)) {
    if (isCheckoutExpired(record, now)) {
      archiveBooking(record, 'auto');
      delete store.bookingsMap[unitId];
      store.availabilityMap[unitId] = true;
      changed = true;
    }
  }

  if (changed) {
    saveStore(store);
  }
  return changed;
}

// Strip personal guest details (name, phone, notes) from public room endpoint
function buildPublicBookingsMap(): Record<string, PublicBookingSchedule> {
  const publicMap: Record<string, PublicBookingSchedule> = {};
  for (const [unitId, record] of Object.entries(store.bookingsMap)) {
    publicMap[unitId] = {
      unitId: record.unitId,
      roomId: record.roomId,
      unitLabel: record.unitLabel,
      checkOutDate: record.checkOutDate,
      checkOutTime: record.checkOutTime,
    };
  }
  return publicMap;
}

function resolveConfinedPhotoPath(fileName: string): string {
  const safeBase = path.basename(fileName);
  const resolved = path.resolve(PHOTOS_DIR, safeBase);
  if (!resolved.startsWith(PHOTOS_DIR + path.sep)) {
    throw new Error('Invalid photo path');
  }
  return resolved;
}

function resolveConfinedHeroPhotoPath(fileName: string): string {
  const safeBase = path.basename(fileName);
  const resolved = path.resolve(HERO_PHOTOS_DIR, safeBase);
  if (!resolved.startsWith(HERO_PHOTOS_DIR + path.sep)) {
    throw new Error('Invalid hero photo path');
  }
  return resolved;
}

function getPublicHeroPhotoUrl(): string | null {
  const meta = store.heroPhotoMeta;
  if (!meta?.fileName) return null;
  try {
    const filePath = resolveConfinedHeroPhotoPath(meta.fileName);
    if (fs.existsSync(filePath)) {
      return `/api/hero/photo?v=${encodeURIComponent(meta.updatedAt)}`;
    }
  } catch {
    // Skip invalid paths
  }
  return null;
}

function buildPublicRoomPhotosMap(): Record<string, string> {
  const photosMap: Record<string, string> = {};
  const stored = store.roomPhotosMap ?? {};
  for (const [unitId, meta] of Object.entries(stored)) {
    if (!VALID_UNIT_IDS.has(unitId) || !meta?.fileName) continue;
    try {
      const filePath = resolveConfinedPhotoPath(meta.fileName);
      if (fs.existsSync(filePath)) {
        photosMap[unitId] = `/api/rooms/${unitId}/photo?v=${encodeURIComponent(meta.updatedAt)}`;
      }
    } catch {
      // Skip invalid paths
    }
  }
  return photosMap;
}

function detectImageTypeFromMagicBytes(
  buf: Buffer
): { mimeType: 'image/jpeg' | 'image/png' | 'image/webp'; ext: 'jpg' | 'png' | 'webp' } | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: 'jpg' };
  }
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { mimeType: 'image/png', ext: 'png' };
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mimeType: 'image/webp', ext: 'webp' };
  }
  return null;
}

function hashPassword(password: string): OwnerCredentialHash {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyScryptPassword(password: string, cred: OwnerCredentialHash): boolean {
  const derived = crypto.scryptSync(password, cred.salt, 64);
  const expected = Buffer.from(cred.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvPassword(submitted: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(submitted).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function issueOwnerToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ role: 'owner', exp: Date.now() + TOKEN_TTL_MS }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyOwnerToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function getBearerToken(req: Request): string | null {
  const auth = req.header('authorization') ?? '';
  if (!auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim() || null;
}

function requireOwnerAuth(req: Request, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!token || !verifyOwnerToken(token)) {
    res.status(401).json({ error: 'Owner authentication required' });
    return;
  }
  next();
}

const authAttempts = new Map<string, number[]>();
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const recent = (authAttempts.get(ip) ?? []).filter((ts) => now - ts < windowMs);
  if (recent.length >= 20) {
    authAttempts.set(ip, recent);
    return true;
  }
  recent.push(now);
  authAttempts.set(ip, recent);
  return false;
}

async function startServer() {
  const app = express();
  app.use('/api/hero/photo', express.json({ limit: '6mb' }));
  app.use('/api/rooms/:unitId/photo', express.json({ limit: '6mb' }));
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/owner/status', (req: Request, res: Response) => {
    const envPasscode = process.env.OWNER_PASSCODE?.trim();
    const envManaged = Boolean(envPasscode);
    const configured = envManaged || Boolean(store.ownerCredential);
    const token = getBearerToken(req);
    const authenticated = Boolean(token && verifyOwnerToken(token));

    res.json({
      configured,
      needsSetup: !configured,
      envManaged,
      authenticated,
    });
  });

  app.post('/api/owner/setup', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please try again later.' });
      return;
    }

    const envPasscode = process.env.OWNER_PASSCODE?.trim();
    if (envPasscode || store.ownerCredential) {
      res.status(409).json({ error: 'Owner password is already configured.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 4 and 128 characters.' });
      return;
    }

    store.ownerCredential = hashPassword(password);
    saveStore(store);

    const token = issueOwnerToken();
    res.status(201).json({ token });
  });

  app.post('/api/owner/login', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(ip)) {
      res.status(429).json({ error: 'Too many login attempts. Please try again later.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || password.length > 128) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    const envPasscode = process.env.OWNER_PASSCODE?.trim();
    let valid = false;

    if (envPasscode) {
      valid = verifyEnvPassword(password, envPasscode);
    } else if (store.ownerCredential) {
      valid = verifyScryptPassword(password, store.ownerCredential);
    } else {
      res.status(409).json({ error: 'Owner password has not been set up yet.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid owner password.' });
      return;
    }

    const token = issueOwnerToken();
    res.json({ token });
  });

  // Protected Owner-only full booking records (active + checked-out history)
  app.get('/api/owner/bookings', requireOwnerAuth, (_req: Request, res: Response) => {
    releaseExpiredRooms();
    const activeBookings = Object.values(store.bookingsMap).sort((a, b) =>
      b.bookedAt.localeCompare(a.bookedAt)
    );
    res.json({
      activeBookings,
      bookingHistory: store.bookingHistory,
    });
  });

  // Public room availability, checkout schedule, and owner-uploaded photos (no guest PII)
  app.get('/api/rooms', (_req: Request, res: Response) => {
    releaseExpiredRooms();
    res.json({
      availabilityMap: store.availabilityMap,
      bookingsMap: buildPublicBookingsMap(),
      roomPhotosMap: buildPublicRoomPhotosMap(),
      roomPricesMap: store.roomPricesMap ?? {},
      bankAccountInfo: store.bankAccountInfo ?? null,
      heroPhotoUrl: getPublicHeroPhotoUrl(),
    });
  });

  // Protected Owner-only bank account info update route
  app.put('/api/bank-account', requireOwnerAuth, (req: Request, res: Response) => {
    const bankName = typeof req.body?.bankName === 'string' ? req.body.bankName.trim().slice(0, 100) : '';
    const accountTitle = typeof req.body?.accountTitle === 'string' ? req.body.accountTitle.trim().slice(0, 100) : '';
    const accountNumber = typeof req.body?.accountNumber === 'string' ? req.body.accountNumber.trim().slice(0, 80) : '';
    const iban = typeof req.body?.iban === 'string' ? req.body.iban.trim().slice(0, 80) : '';
    const jazzcashOrEasypaisa = typeof req.body?.jazzcashOrEasypaisa === 'string' ? req.body.jazzcashOrEasypaisa.trim().slice(0, 80) : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 300) : '';

    if (!bankName && !accountNumber && !accountTitle) {
      store.bankAccountInfo = undefined;
      saveStore(store);
      res.json({ bankAccountInfo: null });
      return;
    }

    const info: BankAccountInfo = {
      bankName: bankName || 'Bank Account',
      accountTitle: accountTitle || 'Resort Management',
      accountNumber: accountNumber || '—',
      iban: iban || undefined,
      jazzcashOrEasypaisa: jazzcashOrEasypaisa || undefined,
      notes: notes || undefined,
    };

    store.bankAccountInfo = info;
    saveStore(store);

    res.json({ bankAccountInfo: info });
  });

  // Public hero photo binary endpoint
  app.get('/api/hero/photo', (_req: Request, res: Response) => {
    const meta = store.heroPhotoMeta;
    if (!meta?.fileName) {
      res.status(404).json({ error: 'No custom hero photo found.' });
      return;
    }

    try {
      const filePath = resolveConfinedHeroPhotoPath(meta.fileName);
      if (!fs.existsSync(filePath)) {
        res.status(404).json({ error: 'Hero photo file not found.' });
        return;
      }
      res.setHeader('Content-Type', meta.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.sendFile(filePath);
    } catch {
      res.status(404).json({ error: 'Hero photo file not found.' });
    }
  });

  // Protected Owner-only hero photo upload route
  app.put('/api/hero/photo', requireOwnerAuth, (req: Request, res: Response) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Please upload a valid JPG, PNG, or WebP image.' });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAX_ROOM_PHOTO_BYTES) {
      res.status(400).json({ error: 'Image size must be 4 MB or smaller.' });
      return;
    }

    const detected = detectImageTypeFromMagicBytes(buffer);
    if (!detected) {
      res.status(400).json({ error: 'Unsupported or invalid image file.' });
      return;
    }

    if (!fs.existsSync(HERO_PHOTOS_DIR)) {
      fs.mkdirSync(HERO_PHOTOS_DIR, { recursive: true });
    }

    const existing = store.heroPhotoMeta;
    if (existing?.fileName) {
      try {
        const oldPath = resolveConfinedHeroPhotoPath(existing.fileName);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      } catch {
        // Ignore cleanup errors
      }
    }

    const fileName = `hero-main.${detected.ext}`;
    const targetPath = resolveConfinedHeroPhotoPath(fileName);
    fs.writeFileSync(targetPath, buffer);

    store.heroPhotoMeta = {
      fileName,
      mimeType: detected.mimeType,
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);

    res.json({
      heroPhotoUrl: getPublicHeroPhotoUrl(),
    });
  });

  // Protected Owner-only hero photo removal (reset to default)
  app.delete('/api/hero/photo', requireOwnerAuth, (_req: Request, res: Response) => {
    const existing = store.heroPhotoMeta;
    if (existing?.fileName) {
      try {
        const oldPath = resolveConfinedHeroPhotoPath(existing.fileName);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      } catch {
        // Ignore cleanup errors
      }
    }

    delete store.heroPhotoMeta;
    saveStore(store);

    res.json({
      heroPhotoUrl: null,
    });
  });

  // Public room photo binary endpoint
  app.get('/api/rooms/:unitId/photo', (req: Request, res: Response) => {
    const { unitId } = req.params;
    if (typeof unitId !== 'string' || !VALID_UNIT_IDS.has(unitId)) {
      res.status(400).json({ error: 'Invalid room unit.' });
      return;
    }

    const meta = store.roomPhotosMap?.[unitId];
    if (!meta?.fileName) {
      res.status(404).json({ error: 'No photo found for this room.' });
      return;
    }

    try {
      const filePath = resolveConfinedPhotoPath(meta.fileName);
      if (!fs.existsSync(filePath)) {
        res.status(404).json({ error: 'Photo file not found.' });
        return;
      }
      res.setHeader('Content-Type', meta.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.sendFile(filePath);
    } catch {
      res.status(404).json({ error: 'Photo file not found.' });
    }
  });

  // Protected Owner-only room photo upload route
  app.put('/api/rooms/:unitId/photo', requireOwnerAuth, (req: Request, res: Response) => {
    const { unitId } = req.params;
    if (typeof unitId !== 'string' || !VALID_UNIT_IDS.has(unitId)) {
      res.status(400).json({ error: 'Invalid room unit.' });
      return;
    }

    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Please upload a valid JPG, PNG, or WebP image.' });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAX_ROOM_PHOTO_BYTES) {
      res.status(400).json({ error: 'Image size must be 4 MB or smaller.' });
      return;
    }

    const detected = detectImageTypeFromMagicBytes(buffer);
    if (!detected) {
      res.status(400).json({ error: 'Unsupported or invalid image file.' });
      return;
    }

    if (!fs.existsSync(PHOTOS_DIR)) {
      fs.mkdirSync(PHOTOS_DIR, { recursive: true });
    }

    const existing = store.roomPhotosMap?.[unitId];
    if (existing?.fileName) {
      try {
        const oldPath = resolveConfinedPhotoPath(existing.fileName);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      } catch {
        // Ignore cleanup errors
      }
    }

    const fileName = `${unitId}.${detected.ext}`;
    const targetPath = resolveConfinedPhotoPath(fileName);
    fs.writeFileSync(targetPath, buffer);

    if (!store.roomPhotosMap) store.roomPhotosMap = {};
    store.roomPhotosMap[unitId] = {
      fileName,
      mimeType: detected.mimeType,
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);

    res.json({
      roomPhotosMap: buildPublicRoomPhotosMap(),
    });
  });

  // Protected Owner-only room photo removal route
  app.delete('/api/rooms/:unitId/photo', requireOwnerAuth, (req: Request, res: Response) => {
    const { unitId } = req.params;
    if (typeof unitId !== 'string' || !VALID_UNIT_IDS.has(unitId)) {
      res.status(400).json({ error: 'Invalid room unit.' });
      return;
    }

    const existing = store.roomPhotosMap?.[unitId];
    if (existing?.fileName) {
      try {
        const oldPath = resolveConfinedPhotoPath(existing.fileName);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      } catch {
        // Ignore cleanup errors
      }
    }

    if (store.roomPhotosMap) {
      delete store.roomPhotosMap[unitId];
      saveStore(store);
    }

    res.json({
      roomPhotosMap: buildPublicRoomPhotosMap(),
    });
  });

  // Protected Owner-only room price update route
  app.put('/api/rooms/:unitId/price', requireOwnerAuth, (req: Request, res: Response) => {
    const { unitId } = req.params;
    if (typeof unitId !== 'string' || !VALID_UNIT_IDS.has(unitId)) {
      res.status(400).json({ error: 'Invalid room unit.' });
      return;
    }

    if (!store.roomPricesMap) {
      store.roomPricesMap = {};
    }

    const rawPrice = req.body?.price;
    // Null, empty, 0, or negative means clear custom price
    if (rawPrice === null || rawPrice === undefined || rawPrice === '' || rawPrice === 0) {
      delete store.roomPricesMap[unitId];
      saveStore(store);
      res.json({
        unitId,
        price: null,
        roomPricesMap: store.roomPricesMap,
      });
      return;
    }

    const numeric = Number(rawPrice);
    if (!Number.isFinite(numeric) || numeric < 0 || numeric > 1000000) {
      res.status(400).json({ error: 'Please enter a valid price between 0 and 1,000,000 PKR.' });
      return;
    }

    const finalPrice = Math.round(numeric);
    if (finalPrice > 0) {
      store.roomPricesMap[unitId] = finalPrice;
    } else {
      delete store.roomPricesMap[unitId];
    }
    saveStore(store);

    res.json({
      unitId,
      price: store.roomPricesMap[unitId] ?? null,
      roomPricesMap: store.roomPricesMap,
    });
  });

  // Public guest room booking endpoint
  app.post('/api/rooms/:unitId/book', (req: Request, res: Response) => {
    releaseExpiredRooms();
    const { unitId } = req.params;
    if (typeof unitId !== 'string' || !VALID_UNIT_IDS.has(unitId)) {
      res.status(400).json({ error: 'Invalid room unit.' });
      return;
    }

    if (!store.availabilityMap[unitId]) {
      res.status(409).json({ error: 'This room is already booked.' });
      return;
    }

    const unitMeta = ROOM_UNITS.find((u) => u.id === unitId)!;
    const checkInDate = typeof req.body?.checkInDate === 'string' ? req.body.checkInDate.trim() : '';
    const checkInTime = typeof req.body?.checkInTime === 'string' ? req.body.checkInTime.trim() : '';
    const checkOutDate = typeof req.body?.checkOutDate === 'string' ? req.body.checkOutDate.trim() : '';
    const checkOutTime = typeof req.body?.checkOutTime === 'string' ? req.body.checkOutTime.trim() : '';

    const checkInMs = parseLocalDateTime(checkInDate, checkInTime);
    const checkOutMs = parseLocalDateTime(checkOutDate, checkOutTime);

    if (!Number.isFinite(checkInMs) || !Number.isFinite(checkOutMs) || checkOutMs <= checkInMs) {
      res.status(400).json({ error: 'Check-out date and time must be after check-in date and time.' });
      return;
    }

    const guestName =
      typeof req.body?.guestName === 'string' ? req.body.guestName.trim().slice(0, 80) : '';
    const guestPhone =
      typeof req.body?.guestPhone === 'string' ? req.body.guestPhone.trim().slice(0, 30) : '';

    if (guestName.length < 2) {
      res.status(400).json({ error: 'Guest name is required.' });
      return;
    }
    const phoneDigitsCount = guestPhone.replace(/\D/g, '').length;
    if (phoneDigitsCount < 7) {
      res.status(400).json({ error: 'Valid phone number is required.' });
      return;
    }

    const adults = Number(req.body?.adults);
    const children = Number(req.body?.children);
    if (!Number.isInteger(adults) || adults < 1 || adults > 12) {
      res.status(400).json({ error: 'Invalid number of adults.' });
      return;
    }
    if (!Number.isInteger(children) || children < 0 || children > 10) {
      res.status(400).json({ error: 'Invalid number of children.' });
      return;
    }

    const notes =
      typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 400) : undefined;
    const unitLabel =
      typeof req.body?.unitLabel === 'string' && req.body.unitLabel.trim()
        ? req.body.unitLabel.trim().slice(0, 60)
        : `${unitMeta.numberEn} (${unitMeta.sizeLabel})`;

    const nights = Math.max(1, Math.round((checkOutMs - checkInMs) / 86400000));
    const activePrice = store.roomPricesMap?.[unitId];
    const pricePerNight = typeof activePrice === 'number' && activePrice > 0 ? activePrice : undefined;
    const totalPrice = pricePerNight ? pricePerNight * nights : undefined;

    const record: RoomBookingRecord = {
      unitId,
      roomId: unitMeta.packageId,
      unitLabel,
      checkInDate,
      checkInTime,
      checkOutDate,
      checkOutTime,
      guestName,
      guestPhone,
      adults,
      children,
      pricePerNight,
      totalPrice,
      notes: notes || undefined,
      bookedAt: new Date().toISOString(),
    };

    store.bookingsMap[unitId] = record;
    store.availabilityMap[unitId] = false;
    saveStore(store);

    const token = getBearerToken(req);
    const isAuthenticatedOwner = Boolean(token && verifyOwnerToken(token));

    res.status(201).json({
      booking: record,
      availabilityMap: store.availabilityMap,
      bookingsMap: buildPublicBookingsMap(),
      roomPhotosMap: buildPublicRoomPhotosMap(),
      roomPricesMap: store.roomPricesMap ?? {},
      ...(isAuthenticatedOwner
        ? {
            activeBookings: Object.values(store.bookingsMap).sort((a, b) =>
              b.bookedAt.localeCompare(a.bookedAt)
            ),
            bookingHistory: store.bookingHistory,
          }
        : {}),
    });
  });

  // Protected Owner-only room status update route
  app.put('/api/rooms/:unitId/status', requireOwnerAuth, (req: Request, res: Response) => {
    releaseExpiredRooms();
    const { unitId } = req.params;
    if (typeof unitId !== 'string' || !VALID_UNIT_IDS.has(unitId)) {
      res.status(400).json({ error: 'Invalid room unit.' });
      return;
    }

    const available = req.body?.available;
    if (typeof available !== 'boolean') {
      res.status(400).json({ error: 'Boolean available status is required.' });
      return;
    }

    store.availabilityMap[unitId] = available;
    if (available) {
      if (store.bookingsMap[unitId]) {
        archiveBooking(store.bookingsMap[unitId], 'manual');
        delete store.bookingsMap[unitId];
      }
    } else if (!store.bookingsMap[unitId]) {
      const unitMeta = ROOM_UNITS.find((u) => u.id === unitId)!;
      const todayStr = formatDateLocal(new Date());
      const tomorrowStr = addDaysToDateStr(todayStr, 1);
      store.bookingsMap[unitId] = {
        unitId,
        roomId: unitMeta.packageId,
        unitLabel: `${unitMeta.numberEn} (${unitMeta.sizeLabel})`,
        checkInDate: todayStr,
        checkInTime: '14:00',
        checkOutDate: tomorrowStr,
        checkOutTime: '12:00',
        adults: 4,
        children: 0,
        bookedAt: new Date().toISOString(),
      };
    }

    saveStore(store);
    res.json({
      availabilityMap: store.availabilityMap,
      bookingsMap: buildPublicBookingsMap(),
      roomPhotosMap: buildPublicRoomPhotosMap(),
      activeBookings: Object.values(store.bookingsMap).sort((a, b) =>
        b.bookedAt.localeCompare(a.bookedAt)
      ),
      bookingHistory: store.bookingHistory,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port =
    process.env.NODE_ENV === 'production' ? Number(process.env.PORT || 3000) : 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
