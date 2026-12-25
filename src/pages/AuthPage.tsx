import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { ConfirmationResult } from 'firebase/auth';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  Wrench
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { isFirebaseConfigured } from '@/lib/firebase';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

type AuthMode = 'login' | 'phone' | 'register' | 'reset';

const SHOWCASE_THUMBS = [
  { src: '/images/banh-chuoi.jpg', alt: 'Bánh chuối' },
  { src: '/images/banh-goi.jpg', alt: 'Bánh gối' },
  { src: '/images/banh-khoai.jpg', alt: 'Bánh khoai' },
  { src: '/images/chan-ga-nuong.jpg', alt: 'Chân gà nướng' }
];

const GoogleIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const AuthPage: React.FC = () => {
  const {
    user,
    isAdmin,
    loginUser,
    loginWithGoogle,
    sendPhoneOtp,
    verifyPhoneOtp,
    registerCustomer,
    resetPassword
  } = useAuth();
  const { settings } = useStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone] = useState('');
  const [otpCode] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useDocumentMeta(
    mode === 'register'
      ? 'Đăng ký tài khoản | BẾP NHÀ'
      : mode === 'phone'
        ? 'Đăng nhập bằng SMS | BẾP NHÀ'
        : mode === 'reset'
          ? 'Khôi phục mật khẩu | BẾP NHÀ'
          : 'Đăng nhập | BẾP NHÀ'
  );

  if (user) {
    navigate(isAdmin ? '/admin' : '/account', { replace: true });
    return null;
  }

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setSuccess(null);
    if (next === 'phone') {
      setConfirmation(null);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const res = await loginWithGoogle();
      navigate(res.isAdmin ? '/admin' : '/account', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập Google thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Vui lòng nhập họ tên (tối thiểu 2 ký tự).');
        return;
      }
      if (password.length < 6) {
        setError('Mật khẩu cần tối thiểu 6 ký tự.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Mật khẩu nhập lại không khớp.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await loginUser(email, password);
        navigate(res.isAdmin ? '/admin' : '/account', { replace: true });
      } else if (mode === 'register') {
        await registerCustomer(name, email, password);
        navigate('/account', { replace: true });
      } else if (mode === 'phone') {
        if (!confirmation) {
          const conf = await sendPhoneOtp(phone, 'bepnha-recaptcha-container');
          setConfirmation(conf);
          setSuccess('Đã gửi mã OTP qua SMS. Vui lòng nhập mã 6 chữ số.');
        } else {
          const res = await verifyPhoneOtp(confirmation, otpCode);
          navigate(res.isAdmin ? '/admin' : '/account', { replace: true });
        }
      } else {
        await resetPassword(email);
        setSuccess('Đã gửi liên kết đặt lại mật khẩu đến email của bạn. Vui lòng kiểm tra hộp thư.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Thao tác thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-6xl items-center px-4 py-8 sm:px-6 lg:py-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="grid w-full overflow-hidden rounded-2xl border border-[#EAD8C0] bg-white shadow-[0_24px_70px_rgba(56,37,29,0.12)] lg:min-h-[620px] lg:grid-cols-12"
      >
        {/* LEFT EDITORIAL VISUAL SHOWCASE */}
        <div className="keep-dark-cocoa relative flex flex-col justify-between overflow-hidden bg-[#38251D] p-6 text-[#FFF8EF] sm:p-9 lg:col-span-6 lg:p-11">
          {/* Background Bakery Image with subtle zoom */}
          <motion.img
            src="/images/hero-bakery.jpg"
            alt="Bánh nóng tại BẾP NHÀ"
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#241610] via-[#38251D]/75 to-[#38251D]/55" />

          {/* Top Brand */}
          <div className="relative z-10 flex items-center justify-between gap-3">
            <BrandLogo variant="light" size="md" showSubtitle />
            <span className="hidden items-center gap-1 rounded-md border border-[#F5DDAA]/30 bg-[#FFF8EF]/10 px-2.5 py-1 text-[11px] font-medium text-[#F5DDAA] sm:inline-flex">
              <Sparkles className="h-3 w-3" />
              HD-STUDIO
            </span>
          </div>

          {/* Center Editorial Copy & Thumbnails */}
          <div className="relative z-10 my-8 lg:my-0">
            <p className="text-[11px] font-semibold tracking-[0.24em] text-[#F5DDAA] uppercase">
              Thành viên BẾP NHÀ
            </p>
            <h2 className="mt-2.5 font-display text-2xl font-bold leading-snug text-[#FFF8EF] sm:text-4xl">
              “{settings.slogan}”
            </h2>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#FFF8EF]/80 sm:text-sm">
              Đăng nhập một lần để đồng bộ giỏ hàng giữa điện thoại và máy tính, theo dõi đơn nhanh và trải nghiệm trọn vẹn thực đơn bánh nóng mỗi ngày.
            </p>

            {/* Real Product Thumbnails Strip */}
            <div className="mt-6 grid grid-cols-4 gap-2.5">
              {SHOWCASE_THUMBS.map((img, i) => (
                <motion.div
                  key={img.src}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.08, duration: 0.4 }}
                  className="group overflow-hidden rounded-lg border border-[#F5DDAA]/30 bg-[#241610]"
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    className="aspect-square h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Bottom Verified Info */}
          <div className="relative z-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#FFF8EF]/15 pt-4 text-xs text-[#FFF8EF]/80">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#E99A69]" />
              <span>Yên Nguyên, Tuyên Quang</span>
            </span>
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-1.5 font-semibold text-[#F5DDAA] hover:underline"
            >
              <Phone className="h-3.5 w-3.5 text-[#E99A69]" />
              <span>{settings.phone}</span>
            </a>
          </div>
        </div>

        {/* RIGHT RECTANGULAR AUTH FORM PANEL */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6 lg:p-12">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#38251D] sm:text-3xl">
              {mode === 'login'
                ? 'Chào mừng trở lại'
                : mode === 'phone'
                  ? 'Đăng nhập bằng SMS'
                  : mode === 'register'
                    ? 'Tạo tài khoản mới'
                    : 'Khôi phục mật khẩu'}
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6E5549] sm:text-sm">
              {mode === 'login'
                ? 'Đăng nhập bằng Email, Số điện thoại hoặc Google.'
                : mode === 'phone'
                  ? 'Nhập số điện thoại Việt Nam để nhận mã OTP xác thực.'
                  : mode === 'register'
                    ? 'Tạo tài khoản khách hàng BẾP NHÀ chỉ trong vài giây.'
                    : 'Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu.'}
            </p>
          </div>

          {/* Rectangular Segmented Tabs with Animated Indicator */}
          {mode !== 'reset' && (
            <div className="mt-6 grid grid-cols-3 gap-1 rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] p-1 text-xs font-semibold">
              {(
                [
                  { id: 'login', label: 'Email' },
                  { id: 'phone', label: 'SMS / SĐT' },
                  { id: 'register', label: 'Đăng ký' }
                ] as const
              ).map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchMode(tab.id)}
                    className={`relative rounded-lg py-2.5 transition-colors ${
                      active ? 'text-[#FFF8EF]' : 'text-[#6E5549] hover:text-[#38251D]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="auth-tab-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#38251D]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {!isFirebaseConfigured && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                Chưa có cấu hình Firebase trong <code>.env.local</code>.
              </span>
            </div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div id="bepnha-recaptcha-container" />

            <AnimatePresence mode="wait">
              <motion.div
                key={mode + (confirmation ? '-otp' : '')}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {mode === 'phone' ? (
                  <div className="rounded-xl border border-[#F5DDAA] bg-[#FFF8EF] p-5 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5DDAA]/60 text-[#A96535]">
                      <Wrench className="h-6 w-6" />
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-[#38251D]">
                      Đăng nhập SMS đang bảo trì
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6E5549]">
                      Cổng xác thực OTP qua tin nhắn SMS hiện đang trong quá trình nâng cấp. Bạn vui lòng đăng nhập nhanh bằng <strong>Google</strong> hoặc <strong>Email / Mật khẩu</strong> hoàn toàn miễn phí.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleGoogleLogin()}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#38251D] px-4 py-2.5 text-xs font-semibold text-[#FFF8EF] hover:bg-[#A96535]"
                      >
                        <GoogleIcon />
                        <span>Dùng Google ngay</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="rounded-xl border border-[#EAD8C0] bg-white px-4 py-2.5 text-xs font-semibold text-[#38251D] hover:border-[#A96535]"
                      >
                        Dùng Email
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {mode === 'register' && (
                      <div>
                        <label htmlFor="authName" className="block text-xs font-semibold text-[#38251D]">
                          Họ và tên
                        </label>
                        <div className="relative mt-1.5">
                          <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E5549]" />
                          <input
                            id="authName"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Nguyễn Văn A"
                            className="w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] py-3 pr-4 pl-10 text-sm text-[#38251D] transition focus:border-[#A96535] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label htmlFor="authEmail" className="block text-xs font-semibold text-[#38251D]">
                        Email
                      </label>
                      <div className="relative mt-1.5">
                        <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E5549]" />
                        <input
                          id="authEmail"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="email@example.com"
                          className="w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] py-3 pr-4 pl-10 text-sm text-[#38251D] transition focus:border-[#A96535] focus:outline-none"
                        />
                      </div>
                    </div>

                    {mode !== 'reset' && (
                      <div>
                        <div className="flex items-center justify-between">
                          <label htmlFor="authPassword" className="block text-xs font-semibold text-[#38251D]">
                            Mật khẩu
                          </label>
                          {mode === 'login' && (
                            <button
                              type="button"
                              onClick={() => switchMode('reset')}
                              className="text-xs font-medium text-[#A96535] hover:underline"
                            >
                              Quên mật khẩu?
                            </button>
                          )}
                        </div>
                        <div className="relative mt-1.5">
                          <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E5549]" />
                          <input
                            id="authPassword"
                            type="password"
                            required
                            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Tối thiểu 6 ký tự"
                            className="w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] py-3 pr-4 pl-10 text-sm text-[#38251D] transition focus:border-[#A96535] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {mode === 'register' && (
                      <div>
                        <label htmlFor="authConfirmPassword" className="block text-xs font-semibold text-[#38251D]">
                          Nhập lại mật khẩu
                        </label>
                        <div className="relative mt-1.5">
                          <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E5549]" />
                          <input
                            id="authConfirmPassword"
                            type="password"
                            required
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Nhập lại mật khẩu"
                            className="w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] py-3 pr-4 pl-10 text-sm text-[#38251D] transition focus:border-[#A96535] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {mode !== 'phone' && (
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#38251D] py-3.5 text-sm font-semibold text-[#FFF8EF] transition hover:bg-[#A96535] active:scale-[0.99] disabled:opacity-60"
              >
                {submitting
                  ? 'Đang xử lý...'
                  : mode === 'login'
                    ? 'Đăng nhập'
                    : mode === 'register'
                      ? 'Tạo tài khoản'
                      : 'Gửi email đặt lại mật khẩu'}
              </button>
            )}

            {mode !== 'reset' && (
              <>
                <div className="relative my-4 flex items-center justify-center">
                  <span className="w-full border-t border-[#EAD8C0]" />
                  <span className="shrink-0 bg-white px-3 text-[11px] font-medium text-[#6E5549]">
                    hoặc tiếp tục nhanh
                  </span>
                  <span className="w-full border-t border-[#EAD8C0]" />
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleGoogleLogin()}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] py-3 text-sm font-semibold text-[#38251D] transition hover:border-[#A96535] active:scale-[0.99] disabled:opacity-60"
                >
                  <GoogleIcon />
                  <span>Tiếp tục với Google</span>
                </button>
              </>
            )}

            {mode === 'reset' && (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="w-full text-center text-xs font-semibold text-[#6E5549] hover:text-[#38251D]"
              >
                Quay lại đăng nhập
              </button>
            )}
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-[#EAD8C0] pt-4 text-xs">
            <Link to="/" className="font-medium text-[#6E5549] hover:text-[#38251D]">
              ← Về trang chủ
            </Link>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 font-medium text-[#6E5549] hover:text-[#A96535]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Quản trị viên</span>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
