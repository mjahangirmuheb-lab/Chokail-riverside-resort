import { useEffect, useState } from 'react';
import { KeyRound, Lock, ShieldCheck, X } from 'lucide-react';
import { Language } from '../data/resortData';

interface OwnerAuthModalProps {
  isOpen: boolean;
  lang: Language;
  onAuthenticated: (token: string) => void;
  onClose: () => void;
}

interface OwnerStatusResponse {
  configured: boolean;
  needsSetup: boolean;
  envManaged: boolean;
  authenticated: boolean;
}

export function OwnerAuthModal({
  isOpen,
  lang,
  onAuthenticated,
  onClose,
}: OwnerAuthModalProps) {
  const [needsSetup, setNeedsSetup] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setPassword('');
      setConfirmPassword('');
      setError(null);
      return;
    }

    let cancelled = false;
    setLoadingStatus(true);

    fetch('/api/owner/status')
      .then((res) => res.json())
      .then((data: OwnerStatusResponse) => {
        if (!cancelled) {
          setNeedsSetup(Boolean(data.needsSetup));
          setLoadingStatus(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadingStatus(false);
          setError(
            lang === 'ur'
              ? 'سرور سے رابطہ نہیں ہو سکا۔'
              : 'Unable to reach server right now.'
          );
        }
      });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      cancelled = true;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, lang, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 4) {
      setError(
        lang === 'ur'
          ? 'پاسورڈ کم از کم ۴ حروف یا ہندسوں کا ہونا چاہیے۔'
          : 'Password must be at least 4 characters.'
      );
      return;
    }

    if (needsSetup && password !== confirmPassword) {
      setError(
        lang === 'ur'
          ? 'دونوں پاسورڈ آپس میں میل نہیں کھاتے۔'
          : 'Passwords do not match.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/owner/setup' : '/api/owner/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const body = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !body.token) {
        setError(
          res.status === 401
            ? lang === 'ur'
              ? 'غلط پاسورڈ۔ صرف مالک ہی رسائی حاصل کر سکتا ہے۔'
              : 'Incorrect password. Only the resort owner can unlock room editing.'
            : body.error ||
                (lang === 'ur'
                  ? 'تصدیق مکمل نہیں ہو سکی۔'
                  : 'Authentication failed.')
        );
        return;
      }

      onAuthenticated(body.token);
      onClose();
    } catch {
      setError(
        lang === 'ur'
          ? 'نیٹ ورک خرابی۔ براہِ کرم دوبارہ کوشش کریں۔'
          : 'Network error. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-auth-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#0F1E1C] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {needsSetup ? (
              <ShieldCheck className="w-5 h-5 text-emerald-300 shrink-0" aria-hidden="true" />
            ) : (
              <Lock className="w-5 h-5 text-emerald-300 shrink-0" aria-hidden="true" />
            )}
            <h2 id="owner-auth-title" className="font-display text-lg font-semibold">
              {needsSetup
                ? lang === 'ur'
                  ? 'مالک کا پاسورڈ سیٹ کریں'
                  : 'Set Owner Password'
                : lang === 'ur'
                  ? 'مالک لاگ اِن (تصدیق)'
                  : 'Owner Verification'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ur' ? 'بند کریں' : 'Close dialog'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-stone-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {loadingStatus ? (
            <p className="text-sm text-stone-600">
              {lang === 'ur' ? 'لوڈ ہو رہا ہے...' : 'Checking owner status...'}
            </p>
          ) : (
            <>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {needsSetup
                  ? lang === 'ur'
                    ? 'پہلی بار اپنا خفیہ مالک پاسورڈ بنائیں۔ اس کے بعد صرف آپ ہی کمروں کا اسٹیٹس تبدیل کر سکیں گے۔'
                    : 'Set your private owner password once. Only the owner with this password can enable the Update Status control.'
                  : lang === 'ur'
                    ? 'کمروں کا اسٹیٹس تبدیل کرنے والا بٹن عام مہمانوں کے لیے غیر فعال ہے۔ جاری رکھنے کے لیے مالک کا پاسورڈ درج کریں۔'
                    : 'Room status editing is disabled for visitors. Enter your owner password to unlock editing.'}
              </p>

              <div>
                <label
                  htmlFor="owner-password"
                  className="block text-xs font-medium text-stone-600 mb-1.5"
                >
                  {lang === 'ur' ? 'مالک پاسورڈ' : 'Owner Password'}
                </label>
                <div className="relative">
                  <input
                    id="owner-password"
                    type="password"
                    required
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={lang === 'ur' ? 'پاسورڈ درج کریں' : 'Enter owner password'}
                    className="w-full h-11 px-3.5 text-sm text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
                  />
                </div>
              </div>

              {needsSetup && (
                <div>
                  <label
                    htmlFor="owner-password-confirm"
                    className="block text-xs font-medium text-stone-600 mb-1.5"
                  >
                    {lang === 'ur' ? 'پاسورڈ کی تصدیق کریں' : 'Confirm Password'}
                  </label>
                  <input
                    id="owner-password-confirm"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={
                      lang === 'ur' ? 'پاسورڈ دوبارہ درج کریں' : 'Re-enter password'
                    }
                    className="w-full h-11 px-3.5 text-sm text-[#17211F] bg-[#F7F6F2] border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5C53]"
                  />
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 text-xs sm:text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
                >
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs sm:text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
                >
                  {lang === 'ur' ? 'منسوخ کریں' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0D5C53] hover:bg-[#094740] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  <KeyRound className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {submitting
                      ? lang === 'ur'
                        ? 'تصدیق ہو رہی ہے...'
                        : 'Verifying...'
                      : needsSetup
                        ? lang === 'ur'
                          ? 'پاسورڈ محفوظ کریں'
                          : 'Save & Unlock'
                        : lang === 'ur'
                          ? 'ان لاک کریں'
                          : 'Unlock Owner Mode'}
                  </span>
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
