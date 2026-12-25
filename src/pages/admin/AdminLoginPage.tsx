import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { isFirebaseConfigured } from '@/lib/firebase';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export const AdminLoginPage: React.FC = () => {
  const { loginAdmin, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useDocumentMeta('Đăng nhập Quản trị | BẾP NHÀ');

  if (isAdmin) {
    navigate('/admin', { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await loginAdmin(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Đăng nhập thất bại.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#FFF8EF] px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-[#EAD8C0] bg-white shadow-[0_24px_70px_rgba(56,37,29,0.12)] md:grid-cols-12"
      >
        <div className="keep-dark-cocoa relative flex flex-col justify-between overflow-hidden bg-[#38251D] p-8 text-[#FFF8EF] md:col-span-5">
          <img
            src="/images/hero-bakery.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E120D] via-[#38251D]/80 to-[#38251D]/65" />

          <div className="relative z-10">
            <BrandLogo variant="light" size="md" showSubtitle />
          </div>

          <div className="relative z-10 my-8 md:my-0">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F5DDAA]/20 px-2.5 py-1 text-[11px] font-semibold text-[#F5DDAA]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Cổng Quản trị nội bộ
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold leading-snug">
              Quản lý đơn hàng, thực đơn &amp; cửa hàng BẾP NHÀ
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#FFF8EF]/75">
              Chỉ tài khoản được cấp quyền trong hệ thống Firebase mới có thể truy cập bảng điều khiển quản trị.
            </p>
          </div>

          <p className="relative z-10 text-[11px] text-[#FFF8EF]/60">
            Hệ sinh thái số HD-STUDIO
          </p>
        </div>

        <div className="p-7 sm:p-10 md:col-span-7">
          <h1 className="font-display text-2xl font-bold text-[#38251D]">
            Đăng nhập Quản trị viên
          </h1>
          <p className="mt-1 text-xs text-[#6E5549]">
            Xác thực bảo mật hai lớp qua Firebase Auth &amp; Server Role Check.
          </p>

          {!isFirebaseConfigured && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>
                Chưa phát hiện cấu hình Firebase trong <code>.env.local</code>.
              </span>
            </div>
          )}

          {error && (
            <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="adminEmail" className="block text-xs font-semibold text-[#38251D]">
                Email quản trị
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E5549]" />
                <input
                  id="adminEmail"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@bepnha.vn"
                  className="w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] py-3 pr-4 pl-10 text-sm text-[#38251D] focus:border-[#A96535] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="adminPassword" className="block text-xs font-semibold text-[#38251D]">
                Mật khẩu
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E5549]" />
                <input
                  id="adminPassword"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] py-3 pr-4 pl-10 text-sm text-[#38251D] focus:border-[#A96535] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#38251D] py-3.5 text-sm font-semibold text-[#FFF8EF] transition hover:bg-[#A96535] active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? 'Đang xác thực...' : 'Đăng nhập quản trị'}
            </button>
          </form>

          <div className="mt-6 border-t border-[#EAD8C0] pt-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E5549] hover:text-[#38251D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Quay lại trang chủ BẾP NHÀ</span>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
