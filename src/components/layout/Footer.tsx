import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Smartphone, ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { BrandLogo } from '@/components/brand/BrandLogo';

export const Footer: React.FC = () => {
  const { settings } = useStore();

  return (
    <footer className="mt-20 bg-[#38251D] text-[#FFF8EF] pb-safe">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <BrandLogo variant="light" size="lg" showSubtitle />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#FFF8EF]/80">
              “{settings.slogan}” — Tiệm bánh &amp; đồ ăn vặt địa phương, làm món nóng mỗi ngày bằng sự chăm chút và thân quen.
            </p>
            <div className="mt-6 space-y-2.5 text-sm text-[#FFF8EF]/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E99A69]" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#E99A69]" />
                <a href={`tel:${settings.phone}`} className="font-semibold text-[#F5DDAA] hover:underline">
                  {settings.phone}
                </a>
              </div>
              {settings.openingHours && (
                <p className="text-xs text-[#FFF8EF]/70">Giờ hoạt động: {settings.openingHours}</p>
              )}
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-[0.2em] text-[#F5DDAA] uppercase">
              Khám phá
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#FFF8EF]/80">
              <li>
                <Link to="/" className="hover:text-[#F5DDAA]">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-[#F5DDAA]">
                  Thực đơn đầy đủ
                </Link>
              </li>
              <li>
                <Link to="/order-tracking" className="hover:text-[#F5DDAA]">
                  Tra cứu đơn hàng
                </Link>
              </li>
              <li>
                <Link to="/download" className="inline-flex items-center gap-1.5 hover:text-[#F5DDAA]">
                  <Smartphone className="h-3.5 w-3.5 text-[#E99A69]" />
                  <span>Trung tâm tải ứng dụng</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Ecosystem & Admin Column */}
          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-semibold tracking-[0.2em] text-[#F5DDAA] uppercase">
              Hệ sinh thái BẾP NHÀ
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-[#FFF8EF]/75">
              Đặt món trực tuyến trên Web, cài đặt ứng dụng PWA trên điện thoại hoặc sử dụng bản đóng gói cho Android, iOS và macOS với dữ liệu đồng bộ thời gian thực.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/download"
                className="inline-flex items-center gap-2 rounded-full bg-[#F5DDAA] px-4 py-2 text-xs font-semibold text-[#38251D] transition hover:bg-[#E99A69]"
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Tải ứng dụng</span>
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF8EF]/25 px-4 py-2 text-xs font-medium text-[#FFF8EF]/85 transition hover:border-[#F5DDAA] hover:text-[#F5DDAA]"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Quản trị cửa hàng</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#FFF8EF]/15 pt-6 text-xs text-[#FFF8EF]/60 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.fullName}. Giữ nguyên bản quyền.</p>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FFF8EF]/15 bg-[#141A24] px-3 py-1 text-[#FFF8EF]/90">
            <img
              src="/brand/hd-studio-mark.png"
              alt="HD-STUDIO"
              className="h-4 w-4 rounded object-cover"
            />
            <span>Một sản phẩm thuộc hệ sinh thái <strong>HD-STUDIO</strong></span>
          </div>
        </div>
      </div>
    </footer>
  );
};
