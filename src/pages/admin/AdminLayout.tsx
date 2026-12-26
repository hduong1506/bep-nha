import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import {
  Bell,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Moon,
  Package,
  Settings,
  Sun,
  Volume2,
  VolumeX
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { subscribeOrdersAdmin } from '@/services/adminService';
import type { Order } from '@/types';

function playNewOrderChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.001, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.12 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.36);
    });
  } catch {
    // ignore autoplay restrictions
  }
}

const ADMIN_NAV = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Đơn hàng', icon: ClipboardList, end: false },
  { to: '/admin/products', label: 'Sản phẩm', icon: Package, end: false },
  { to: '/admin/settings', label: 'Cài đặt cửa hàng', icon: Settings, end: false }
];

export const AdminLayout: React.FC = () => {
  const { user, isAdmin, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const prevPendingRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    const unsub = subscribeOrdersAdmin(
      (list) => {
        const nextPending = list.filter((o) => o.status === 'pending').length;
        if (prevPendingRef.current !== null && nextPending > prevPendingRef.current && soundEnabled) {
          playNewOrderChime();
        }
        prevPendingRef.current = nextPending;
        setOrders(list);
        setOrdersError(null);
      },
      (err) => setOrdersError(err.message)
    );
    return () => unsub();
  }, [isAdmin, soundEnabled]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF8EF] text-sm text-[#6E5549]">
        Đang xác thực phiên quản trị...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const pendingCount = orders.filter((o) => o.status === 'pending').length;

  return (
    <div className="flex min-h-screen bg-[#FFF8EF] text-[#38251D]">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#EAD8C0] bg-[#38251D] text-[#FFF8EF] md:flex">
        <div className="flex items-center gap-3 border-b border-[#FFF8EF]/10 px-5 py-5">
          <img src="/brand/logo-mark.png" alt="BẾP NHÀ" className="h-9 w-9 rounded-xl object-cover" />
          <div>
            <p className="font-display text-base font-bold text-[#FFF8EF]">BẾP NHÀ</p>
            <p className="text-[11px] text-[#F5DDAA]">Hệ thống Quản trị</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#F5DDAA] text-[#38251D]'
                    : 'text-[#FFF8EF]/80 hover:bg-[#FFF8EF]/10 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5">
                <item.icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.to === '/admin/orders' && pendingCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E99A69] px-1.5 text-[11px] font-bold text-[#38251D]">
                  {pendingCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-2 border-t border-[#FFF8EF]/10 p-4 text-xs">
          <p className="truncate text-[#FFF8EF]/70">{user.email}</p>
          <div className="flex gap-2">
            <Link
              to="/"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#FFF8EF]/20 px-3 py-2 text-[#FFF8EF] hover:bg-[#FFF8EF]/10"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Website</span>
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-900/60 px-3 py-2 text-rose-100 hover:bg-rose-800"
              aria-label="Đăng xuất"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar (respects iPhone Dynamic Island / safe-area-inset-top) */}
        <header className="sticky top-0 z-30 border-b border-[#EAD8C0] bg-white pt-safe dark:border-[#3E2D24] dark:bg-[#261B15]">
          <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-6">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#EAD8C0] bg-[#FFF8EF] px-3 py-1.5 text-xs font-semibold text-[#38251D] hover:border-[#A96535] md:hidden"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#A96535]" />
              <span>Xem cửa hàng</span>
            </Link>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSoundEnabled((v) => !v)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EAD8C0] bg-[#FFF8EF] text-[#38251D]"
                aria-label={soundEnabled ? 'Tắt chuông báo đơn mới' : 'Bật chuông báo đơn mới'}
                title={soundEnabled ? 'Đang bật chuông báo đơn mới' : 'Đã tắt chuông báo đơn mới'}
              >
                {soundEnabled ? <Volume2 className="h-4 w-4 text-[#A96535]" /> : <VolumeX className="h-4 w-4 text-[#6E5549]" />}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EAD8C0] bg-[#FFF8EF] text-[#38251D]"
                aria-label="Đổi chế độ sáng tối"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4 text-[#F5DDAA]" /> : <Moon className="h-4 w-4 text-[#A96535]" />}
              </button>
              {pendingCount > 0 && (
                <Link
                  to="/admin/orders"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F5DDAA] px-3 py-1.5 text-xs font-bold text-[#38251D]"
                >
                  <Bell className="h-3.5 w-3.5 text-[#A96535]" />
                  <span>{pendingCount} đơn mới</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/70 dark:text-rose-200 md:hidden"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Thoát</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 sm:p-6 md:pb-8 lg:p-8">
          <Outlet context={{ orders, ordersError }} />
        </main>

        {/* Fixed Mobile Bottom Navigation Bar for Admin (native iOS/Android feel) */}
        <nav
          aria-label="Điều hướng quản trị di động"
          className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#EAD8C0] bg-[#FFF8EF]/95 backdrop-blur-md pb-safe md:hidden"
        >
          <div className="mx-auto flex max-w-lg items-center justify-around px-1">
            {ADMIN_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition-colors ${
                    isActive ? 'text-[#A96535]' : 'text-[#6E5549]'
                  }`
                }
              >
                <span className="relative">
                  <item.icon className="h-5 w-5" />
                  {item.to === '/admin/orders' && pendingCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E99A69] px-1 text-[10px] font-bold text-[#38251D]">
                      {pendingCount}
                    </span>
                  )}
                </span>
                <span>{item.to === '/admin/settings' ? 'Cài đặt' : item.label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
};
