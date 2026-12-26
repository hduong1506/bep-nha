import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LogIn, Menu, Moon, Phone, ShieldCheck, ShoppingBag, Snowflake, Sun, User, WifiOff, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useStore } from '@/context/StoreContext';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ChristmasRibbon } from '@/components/seasonal/ChristmasDecor';

interface NavbarProps {
  snowEnabled: boolean;
  onToggleSnow: () => void;
}

const NAV_LINKS = [
  { to: '/', label: 'Trang chủ' },
  { to: '/menu', label: 'Thực đơn' },
  { to: '/order-tracking', label: 'Theo dõi đơn' },
  { to: '/download', label: 'Tải ứng dụng' }
];

export const Navbar: React.FC<NavbarProps> = ({ snowEnabled, onToggleSnow }) => {
  const { itemCount, openCart } = useCart();
  const { settings } = useStore();
  const { user, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isOnline = useOnlineStatus();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAD8C0]/80 bg-[#FFF8EF]/95 backdrop-blur-md pt-safe">
      <ChristmasRibbon />
      {!isOnline && (
        <div className="flex items-center justify-center gap-2 bg-[#38251D] px-4 py-1.5 text-center text-xs text-[#FFF8EF]">
          <WifiOff className="h-3.5 w-3.5 text-[#F5DDAA]" />
          <span>Bạn đang ngoại tuyến — một số tính năng đặt hàng cần kết nối Internet.</span>
        </div>
      )}

      {settings.announcement && (
        <div className="bg-[#F5DDAA]/60 px-4 py-1.5 text-center text-xs font-medium text-[#38251D]">
          {settings.announcement}
        </div>
      )}

      <div className="relative mx-auto flex h-15 max-w-7xl items-center justify-between gap-2 px-3 sm:h-18 sm:px-6">
        {/* Far Top-Left HD-STUDIO Ecosystem Badge (on wide screens) */}
        <a
          href="https://github.com/hduong1506"
          target="_blank"
          rel="noreferrer"
          title="Sản phẩm thuộc hệ sinh thái HD-STUDIO"
          className="fixed top-[42px] left-3 z-50 hidden items-center gap-2 rounded-xl border border-[#EAD8C0]/70 bg-[#141A24] py-1 pr-2.5 pl-1 text-[#FFF8EF] shadow-sm transition hover:scale-[1.03] hover:border-[#F5DDAA] 2xl:inline-flex"
        >
          <img
            src="/brand/hd-studio-mark.png"
            alt="HD-STUDIO"
            className="h-7 w-7 rounded-lg object-cover"
          />
          <span className="flex flex-col leading-none">
            <span className="font-sans text-[10px] font-bold tracking-[0.16em] text-white">
              HD-STUDIO
            </span>
            <span className="mt-0.5 text-[8px] font-medium tracking-wider text-sky-300/90 uppercase">
              Ecosystem
            </span>
          </span>
        </a>

        {/* Brand Logo (True Webfont Typography + SVG Emblem) */}
        <div className="flex items-center gap-3">
          <a
            href="https://github.com/hduong1506"
            target="_blank"
            rel="noreferrer"
            title="Hệ sinh thái HD-STUDIO"
            className="hidden items-center gap-1.5 rounded-lg border border-[#EAD8C0]/70 bg-[#141A24] px-2 py-1 text-white transition hover:border-[#A96535] lg:inline-flex 2xl:hidden"
          >
            <img
              src="/brand/hd-studio-mark.png"
              alt="HD-STUDIO"
              className="h-5 w-5 rounded object-cover"
            />
            <span className="text-[10px] font-bold tracking-wider">HD-STUDIO</span>
          </a>
          <Link to="/" className="focus-visible:rounded-lg" aria-label="BẾP NHÀ Trang chủ">
            <BrandLogo variant="dark" size="md" showSubtitle />
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Điều hướng chính">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium transition-colors ${
                  isActive ? 'text-[#A96535]' : 'text-[#38251D]/80 hover:text-[#38251D]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute right-0 -bottom-0.5 left-0 h-0.5 rounded-full bg-[#A96535]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleSnow}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition sm:h-9 sm:w-9 ${
              snowEnabled
                ? 'border-[#2E5D46]/50 bg-[#1D3E2E] text-[#F5DDAA]'
                : 'border-[#EAD8C0] bg-white text-[#6E5549] hover:border-[#A96535]'
            }`}
            aria-label={snowEnabled ? 'Tắt hiệu ứng tuyết rơi Giáng sinh' : 'Bật hiệu ứng tuyết rơi Giáng sinh'}
            title={snowEnabled ? 'Tắt tuyết rơi Noel' : 'Bật tuyết rơi Noel'}
          >
            <Snowflake className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EAD8C0] bg-white text-[#38251D] transition hover:border-[#A96535] hover:text-[#A96535] sm:h-9 sm:w-9"
            aria-label={theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
            title={theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối'}
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-[#F5DDAA] sm:h-4 sm:w-4" /> : <Moon className="h-3.5 w-3.5 text-[#A96535] sm:h-4 sm:w-4" />}
          </button>

          {user ? (
            <Link
              to={isAdmin ? '/admin' : '/account'}
              className="hidden items-center gap-2 rounded-full border border-[#EAD8C0] bg-white py-1.5 pr-3.5 pl-1.5 text-xs font-semibold text-[#38251D] transition hover:border-[#A96535] hover:text-[#A96535] sm:inline-flex"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-6 w-6 rounded-full object-cover"
                />
              ) : isAdmin ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F5DDAA]/60">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#A96535]" />
                </span>
              ) : (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F5DDAA]/60">
                  <User className="h-3.5 w-3.5 text-[#A96535]" />
                </span>
              )}
              <span className="max-w-28 truncate">
                {isAdmin ? 'Quản trị' : user.displayName || user.phoneNumber || 'Tài khoản'}
              </span>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="hidden items-center gap-1.5 rounded-full border border-[#EAD8C0] bg-white px-3.5 py-2 text-xs font-semibold text-[#38251D] transition hover:border-[#A96535] hover:text-[#A96535] sm:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5 text-[#A96535]" />
              <span>Đăng nhập</span>
            </Link>
          )}

          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex h-8 items-center gap-1.5 rounded-full bg-[#38251D] px-3 text-xs font-semibold text-[#FFF8EF] transition hover:bg-[#4D3429] active:scale-[0.98] sm:h-9 sm:gap-2 sm:px-4"
            aria-label={`Mở giỏ hàng (${itemCount} món)`}
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#F5DDAA] sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            <AnimatePresence mode="popLayout">
              {itemCount > 0 && (
                <motion.span
                  key={itemCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#E99A69] px-1 text-[10px] font-bold text-[#38251D] sm:h-5 sm:min-w-5 sm:px-1.5 sm:text-[11px]"
                >
                  {itemCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EAD8C0] bg-white text-[#38251D] md:hidden"
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[#EAD8C0] bg-[#FFF8EF] md:hidden"
            aria-label="Điều hướng di động"
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-[#F5DDAA]/60 text-[#38251D]'
                        : 'text-[#38251D]/80 hover:bg-white'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <Link
                to={user ? (isAdmin ? '/admin' : '/account') : '/auth'}
                onClick={() => setMobileOpen(false)}
                className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-[#38251D] px-3.5 py-2.5 text-sm font-semibold text-[#FFF8EF]"
              >
                {user ? <User className="h-4 w-4 text-[#F5DDAA]" /> : <LogIn className="h-4 w-4 text-[#F5DDAA]" />}
                <span>{user ? (isAdmin ? 'Trang Quản trị' : 'Tài khoản của tôi') : 'Đăng nhập / Đăng ký'}</span>
              </Link>
              <a
                href={`tel:${settings.phone}`}
                className="mt-1 flex items-center justify-center gap-2 rounded-xl border border-[#EAD8C0] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#38251D]"
              >
                <Phone className="h-4 w-4 text-[#A96535]" />
                <span>Gọi quán: {settings.phone}</span>
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
