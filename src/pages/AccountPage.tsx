import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  KeyRound,
  Link2,
  LogOut,
  MailCheck,
  MapPin,
  Phone,
  Save,
  Shield,
  ShieldCheck,
  ShoppingBag,
  User
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { formatDateTime, formatVND } from '@/lib/format';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

type AccountTab = 'profile' | 'security' | 'orders';

interface SavedContactPrefs {
  phone: string;
  address: string;
}

const PREFS_KEY = 'bepnha_user_prefs_v1';

export const AccountPage: React.FC = () => {
  const {
    user,
    isAdmin,
    loading,
    logout,
    updateUserProfile,
    changeUserPassword,
    sendVerificationEmail,
    linkGoogleAccount
  } = useAuth();
  const { resolvedItems, itemCount, subtotal, openCart } = useCart();

  const [activeTab, setActiveTab] = useState<AccountTab>('profile');

  // Profile form
  const [displayName, setDisplayName] = useState('');
  const [defaultPhone, setDefaultPhone] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Security form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingSecurity, setSavingSecurity] = useState(false);

  // Feedback
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useDocumentMeta('Quản lý tài khoản | BẾP NHÀ');

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName || '');

    // Load local saved contact prefs
    try {
      const raw = localStorage.getItem(`${PREFS_KEY}_${user.uid}`);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedContactPrefs>;
        if (parsed.phone) setDefaultPhone(parsed.phone);
        if (parsed.address) setDefaultAddress(parsed.address);
      }
    } catch {
      // ignore
    }

    // Load Firestore user prefs if available
    if (isFirebaseConfigured && db) {
      void getDoc(doc(db, 'users', user.uid))
        .then((snap) => {
          if (!snap.exists()) return;
          const data = snap.data() as Partial<SavedContactPrefs>;
          if (data.phone) setDefaultPhone(data.phone);
          if (data.address) setDefaultAddress(data.address);
        })
        .catch(() => {
          // non-blocking
        });
    }
  }, [user]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#6E5549]">
        Đang tải thông tin tài khoản...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const providerIds = user.providerData.map((p) => p.providerId);
  const hasPasswordProvider = providerIds.includes('password');
  const hasGoogleProvider = providerIds.includes('google.com');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSavingProfile(true);
    try {
      if (displayName.trim() && displayName.trim() !== user.displayName) {
        await updateUserProfile(displayName.trim());
      }
      const prefs: SavedContactPrefs = {
        phone: defaultPhone.trim(),
        address: defaultAddress.trim()
      };
      try {
        localStorage.setItem(`${PREFS_KEY}_${user.uid}`, JSON.stringify(prefs));
      } catch {
        // ignore
      }
      if (isFirebaseConfigured && db) {
        await setDoc(
          doc(db, 'users', user.uid),
          {
            displayName: displayName.trim(),
            email: user.email || '',
            ...prefs,
            updatedAt: new Date().toISOString()
          },
          { merge: true }
        ).catch(() => {
          // still saved locally if Firestore rules aren't deployed yet
        });
      }
      setFeedback({ type: 'success', text: 'Đã cập nhật hồ sơ cá nhân và thông tin nhận hàng mặc định.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Không thể lưu thay đổi hồ sơ.'
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (newPassword.length < 6) {
      setFeedback({ type: 'error', text: 'Mật khẩu mới cần tối thiểu 6 ký tự.' });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setFeedback({ type: 'error', text: 'Mật khẩu mới nhập lại không khớp.' });
      return;
    }
    setSavingSecurity(true);
    try {
      await changeUserPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setFeedback({ type: 'success', text: 'Đổi mật khẩu thành công.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Đổi mật khẩu thất bại.'
      });
    } finally {
      setSavingSecurity(false);
    }
  };

  const handleVerifyEmail = async () => {
    setFeedback(null);
    try {
      await sendVerificationEmail();
      setFeedback({
        type: 'success',
        text: `Đã gửi email xác minh đến ${user.email}. Vui lòng kiểm tra hộp thư.`
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Không thể gửi email xác minh.'
      });
    }
  };

  const handleLinkGoogle = async () => {
    setFeedback(null);
    try {
      await linkGoogleAccount();
      setFeedback({ type: 'success', text: 'Đã liên kết tài khoản Google thành công.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Không thể liên kết tài khoản Google.'
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Top Profile Banner */}
      <div className="keep-dark-cocoa relative overflow-hidden rounded-2xl border border-[#EAD8C0] bg-[#38251D] p-6 text-[#FFF8EF] sm:p-8">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Avatar'}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-2xl border-2 border-[#F5DDAA]/60 object-cover shadow-md"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5DDAA] text-[#38251D] font-display text-2xl font-bold">
                {(user.displayName || user.email || 'B').charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[#FFF8EF] sm:text-3xl">
                  {user.displayName || user.phoneNumber || 'Khách hàng BẾP NHÀ'}
                </h1>
                {isAdmin && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F5DDAA] px-2.5 py-0.5 text-[11px] font-bold text-[#38251D]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#A96535]" />
                    Quản trị viên
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[#FFF8EF]/80 sm:text-sm">
                {user.email || user.phoneNumber}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-[#F5DDAA]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  {user.emailVerified ? 'Email đã xác minh' : 'Tài khoản đang hoạt động'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F5DDAA] px-4 py-2.5 text-xs font-bold text-[#38251D] hover:bg-[#E99A69]"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Vào trang Quản trị</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFF8EF]/25 bg-[#FFF8EF]/10 px-4 py-2.5 text-xs font-semibold text-[#FFF8EF] transition hover:bg-rose-900/70"
            >
              <LogOut className="h-4 w-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Management Layout */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left Navigation */}
        <aside className="space-y-2 lg:col-span-3">
          <div className="rounded-2xl border border-[#EAD8C0] bg-white p-2.5">
            {(
              [
                { id: 'profile', label: 'Hồ sơ & Địa chỉ', icon: User },
                { id: 'security', label: 'Bảo mật & Đăng nhập', icon: Shield },
                { id: 'orders', label: `Giỏ hàng & Đơn (${itemCount})`, icon: ShoppingBag }
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setFeedback(null);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                    active
                      ? 'bg-[#38251D] text-[#FFF8EF]'
                      : 'text-[#38251D] hover:bg-[#FFF8EF]'
                  }`}
                >
                  <tab.icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Security Meta Card */}
          <div className="rounded-2xl border border-[#EAD8C0] bg-white p-4 text-xs text-[#6E5549] space-y-2">
            <p className="font-semibold text-[#38251D] flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#A96535]" />
              Hoạt động phiên
            </p>
            <p>
              <strong>Tham gia:</strong> {formatDateTime(user.metadata.creationTime)}
            </p>
            <p>
              <strong>Đăng nhập gần nhất:</strong> {formatDateTime(user.metadata.lastSignInTime)}
            </p>
          </div>
        </aside>

        {/* Right Content Area */}
        <div className="lg:col-span-9">
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`mb-5 flex items-start gap-2.5 rounded-xl border p-4 text-xs font-medium ${
                feedback.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </motion.div>
          )}

          {/* TAB 1: PROFILE */}
          {activeTab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="space-y-6 rounded-2xl border border-[#EAD8C0] bg-white p-6 sm:p-8"
            >
              <div>
                <h2 className="font-display text-2xl font-bold text-[#38251D]">
                  Hồ sơ cá nhân &amp; Thông tin nhận hàng
                </h2>
                <p className="mt-1 text-xs text-[#6E5549]">
                  Thông tin số điện thoại và địa chỉ mặc định sẽ được tự động điền sẵn khi bạn đặt món tại BẾP NHÀ.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="profName" className="block text-xs font-semibold text-[#38251D]">
                    Tên hiển thị
                  </label>
                  <div className="relative mt-1.5">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E5549]" />
                    <input
                      id="profName"
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Họ và tên của bạn"
                      className="w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] py-2.5 pr-4 pl-10 text-sm text-[#38251D] focus:border-[#A96535] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="profPhone" className="block text-xs font-semibold text-[#38251D]">
                    Số điện thoại nhận hàng mặc định
                  </label>
                  <div className="relative mt-1.5">
                    <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E5549]" />
                    <input
                      id="profPhone"
                      type="tel"
                      value={defaultPhone}
                      onChange={(e) => setDefaultPhone(e.target.value)}
                      placeholder="09xxxxxxxx"
                      className="w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] py-2.5 pr-4 pl-10 text-sm text-[#38251D] focus:border-[#A96535] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="profAddress" className="block text-xs font-semibold text-[#38251D]">
                  Địa chỉ giao hàng mặc định
                </label>
                <div className="relative mt-1.5">
                  <MapPin className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#6E5549]" />
                  <input
                    id="profAddress"
                    type="text"
                    value={defaultAddress}
                    onChange={(e) => setDefaultAddress(e.target.value)}
                    placeholder="Thôn / xóm, xã, điểm mốc gần nhất..."
                    className="w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] py-2.5 pr-4 pl-10 text-sm text-[#38251D] focus:border-[#A96535] focus:outline-none"
                  />
                </div>
              </div>

              {user.email && !user.emailVerified && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
                  <div className="flex items-center gap-2">
                    <MailCheck className="h-4 w-4 shrink-0 text-amber-700" />
                    <span>Email <strong>{user.email}</strong> chưa được xác minh.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleVerifyEmail()}
                    className="rounded-lg bg-amber-900 px-3.5 py-1.5 font-semibold text-white hover:bg-amber-800"
                  >
                    Gửi email xác minh
                  </button>
                </div>
              )}

              <div className="flex justify-end border-t border-[#EAD8C0] pt-4">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#38251D] px-6 py-3 text-sm font-semibold text-[#FFF8EF] transition hover:bg-[#A96535] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>{savingProfile ? 'Đang lưu...' : 'Lưu thông tin hồ sơ'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: SECURITY */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              {/* Linked Providers */}
              <section className="rounded-2xl border border-[#EAD8C0] bg-white p-6 sm:p-8">
                <h2 className="font-display text-2xl font-bold text-[#38251D]">
                  Phương thức đăng nhập đã liên kết
                </h2>
                <p className="mt-1 text-xs text-[#6E5549]">
                  Tài khoản của bạn được bảo vệ trực tiếp bởi Firebase Authentication.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] p-4">
                    <div>
                      <p className="text-sm font-semibold text-[#38251D]">Tài khoản Google</p>
                      <p className="text-xs text-[#6E5549]">
                        {hasGoogleProvider ? 'Đã liên kết' : 'Chưa liên kết'}
                      </p>
                    </div>
                    {hasGoogleProvider ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Đang bật
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleLinkGoogle()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#38251D] px-3 py-1.5 text-xs font-semibold text-[#FFF8EF]"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        Liên kết
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] p-4">
                    <div>
                      <p className="text-sm font-semibold text-[#38251D]">Email &amp; Mật khẩu</p>
                      <p className="text-xs text-[#6E5549]">
                        {hasPasswordProvider ? 'Đã kích hoạt' : 'Đăng nhập qua Google'}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                        hasPasswordProvider
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-[#F5DDAA]/60 text-[#38251D]'
                      }`}
                    >
                      {hasPasswordProvider ? 'Đang bật' : 'Qua Google'}
                    </span>
                  </div>
                </div>
              </section>

              {/* Change Password */}
              {hasPasswordProvider && (
                <form
                  onSubmit={handleChangePassword}
                  className="space-y-4 rounded-2xl border border-[#EAD8C0] bg-white p-6 sm:p-8"
                >
                  <div className="flex items-center gap-2">
                    <KeyRound className="h-5 w-5 text-[#A96535]" />
                    <h3 className="font-display text-xl font-bold text-[#38251D]">
                      Đổi mật khẩu an toàn
                    </h3>
                  </div>
                  <p className="text-xs text-[#6E5549]">
                    Yêu cầu xác thực lại mật khẩu hiện tại trước khi thay đổi mật khẩu mới.
                  </p>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#38251D]">
                        Mật khẩu hiện tại
                      </label>
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#38251D]">
                        Mật khẩu mới
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#38251D]">
                        Nhập lại mật khẩu mới
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingSecurity}
                      className="rounded-xl bg-[#38251D] px-6 py-2.5 text-xs font-semibold text-[#FFF8EF] hover:bg-[#A96535] disabled:opacity-60"
                    >
                      {savingSecurity ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: CART & ORDERS */}
          {activeTab === 'orders' && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-[#EAD8C0] bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-[#38251D]">
                    Giỏ hàng đồng bộ
                  </h2>
                  <span className="rounded-full bg-[#F5DDAA]/60 px-3 py-1 text-xs font-bold text-[#38251D]">
                    {itemCount} món
                  </span>
                </div>

                {resolvedItems.length === 0 ? (
                  <p className="mt-4 text-xs text-[#6E5549]">
                    Giỏ hàng hiện đang trống. Khám phá thực đơn BẾP NHÀ để chọn món nhé.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-[#EAD8C0] text-xs">
                    {resolvedItems.map((item) => (
                      <li
                        key={`${item.productId}_${item.variantId ?? 'base'}`}
                        className="flex items-center justify-between py-2.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="h-10 w-10 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-semibold text-[#38251D]">{item.product.name}</p>
                            <p className="text-[#6E5549]">SL: {item.quantity}</p>
                          </div>
                        </div>
                        <span className="font-bold text-[#A96535]">{formatVND(item.lineTotal)}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-5 flex items-center justify-between border-t border-[#EAD8C0] pt-4">
                  <span className="text-xs font-semibold text-[#6E5549]">Tạm tính</span>
                  <span className="font-display text-xl font-bold text-[#38251D]">
                    {formatVND(subtotal)}
                  </span>
                </div>

                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    onClick={openCart}
                    className="flex-1 rounded-xl border border-[#EAD8C0] py-2.5 text-xs font-semibold text-[#38251D] hover:border-[#A96535]"
                  >
                    Xem giỏ hàng
                  </button>
                  {resolvedItems.length > 0 && (
                    <Link
                      to="/checkout"
                      className="flex-1 rounded-xl bg-[#38251D] py-2.5 text-center text-xs font-semibold text-[#FFF8EF] hover:bg-[#A96535]"
                    >
                      Đặt món ngay
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-[#EAD8C0] bg-white p-6">
                <div>
                  <div className="flex items-center gap-2 text-[#A96535]">
                    <ClipboardList className="h-5 w-5" />
                    <h2 className="font-display text-xl font-bold text-[#38251D]">
                      Tra cứu trạng thái đơn hàng
                    </h2>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#6E5549]">
                    Để đảm bảo quyền riêng tư tuyệt đối, hệ thống tra cứu yêu cầu khớp cả <strong>Mã đơn hàng</strong> (`BN-...`) và <strong>Số điện thoại đặt hàng</strong>.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <Link
                    to="/order-tracking"
                    className="inline-flex flex-1 items-center justify-center rounded-xl bg-[#38251D] px-4 py-3 text-xs font-semibold text-[#FFF8EF] hover:bg-[#A96535]"
                  >
                    Tra cứu đơn hàng
                  </Link>
                  <Link
                    to="/menu"
                    className="inline-flex flex-1 items-center justify-center rounded-xl border border-[#EAD8C0] px-4 py-3 text-xs font-semibold text-[#38251D] hover:border-[#A96535]"
                  >
                    Xem thực đơn
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
