import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Info,
  Laptop,
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const AndroidLogo: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85-.29-.15-.65-.06-.83.22l-1.88 3.24a11.463 11.463 0 00-8.94 0L5.65 5.67c-.19-.28-.54-.37-.83-.22-.3.16-.42.54-.26.85l1.84 3.18C2.92 11.03 1 13.78 1 17h22c0-3.22-1.92-5.97-5.4-7.52zM7 14a1 1 0 110-2 1 1 0 010 2zm10 0a1 1 0 110-2 1 1 0 010 2z" />
  </svg>
);

const AppleLogo: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.08-.52 2.72-1.3z" />
  </svg>
);

export const DownloadCenterPage: React.FC = () => {
  const { releases, settings } = useStore();
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [pwaInstalled, setPwaInstalled] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useDocumentMeta(
    `Trung tâm tải ứng dụng | ${settings.fullName}`,
    'Tải ứng dụng BẾP NHÀ cho Android, iPhone/iPad (PWA & iOS) và macOS. Đồng bộ thực đơn và đơn hàng trực tiếp từ Firebase.'
  );

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => setPwaInstalled(true));
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setPwaInstalled(true);
      setInstallPrompt(null);
    }
  };

  const androidReady = releases.android.status === 'published' && Boolean(releases.android.downloadUrl);
  const macosReady = releases.macos.status === 'published' && Boolean(releases.macos.downloadUrl);
  const iosStoreReady = releases.ios.status === 'published' && Boolean(releases.ios.storeUrl);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#A96535] uppercase">
          Trung tâm tải ứng dụng
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#38251D] sm:text-4xl">
          Ứng dụng BẾP NHÀ trên mọi thiết bị
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6E5549] sm:text-base">
          Một thương hiệu — Một hệ thống — Nhiều nền tảng. Mọi ứng dụng BẾP NHÀ đều kết nối chung hệ thống Firebase với website, đảm bảo thực đơn và trạng thái đơn hàng luôn đồng nhất.
        </p>
      </div>

      {/* Instant PWA Banner */}
      <div className="keep-dark-cocoa mt-8 flex flex-col justify-between gap-4 rounded-3xl border border-[#F5DDAA] bg-[#38251D] p-6 text-[#FFF8EF] sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-start gap-4">
          <img
            src="/brand/logo-mark.svg"
            alt="BẾP NHÀ"
            className="h-14 w-14 shrink-0 rounded-2xl border border-[#F5DDAA]/30"
          />
          <div>
            <span className="inline-block rounded-full bg-[#F5DDAA]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#F5DDAA]">
              Sẵn sàng cài đặt ngay
            </span>
            <h2 className="mt-1 font-display text-xl font-bold">
              Cài đặt nhanh ứng dụng Web (PWA)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#FFF8EF]/80 sm:text-sm">
              Hoạt động mượt mà trên Android Chrome, iPhone/iPad Safari, Windows và macOS mà không cần chờ kho ứng dụng.
            </p>
          </div>
        </div>

        <div className="shrink-0">
          {pwaInstalled ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white">
              <CheckCircle2 className="h-4 w-4" />
              Đã cài đặt ứng dụng
            </span>
          ) : installPrompt ? (
            <button
              type="button"
              onClick={handleInstallPwa}
              className="inline-flex items-center gap-2 rounded-full bg-[#F5DDAA] px-6 py-3 text-sm font-semibold text-[#38251D] transition hover:bg-[#E99A69]"
            >
              <Download className="h-4 w-4" />
              <span>Cài đặt BẾP NHÀ ngay</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowIosGuide(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#F5DDAA]/40 px-5 py-2.5 text-xs font-semibold text-[#F5DDAA] hover:bg-[#F5DDAA]/10"
            >
              <Smartphone className="h-4 w-4" />
              <span>Xem hướng dẫn cài PWA</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Platforms Grid */}
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {/* ANDROID */}
        <article className="flex flex-col rounded-3xl border border-[#EAD8C0] bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF8EF] text-[#38251D] border border-[#EAD8C0]">
              <AndroidLogo className="h-7 w-7 text-emerald-700" />
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                androidReady
                  ? 'bg-emerald-100 text-emerald-900'
                  : 'bg-[#F5DDAA]/60 text-[#38251D]'
              }`}
            >
              {androidReady ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Đã phát hành
                </>
              ) : (
                <>
                  <Clock className="h-3.5 w-3.5" />
                  Đang chuẩn bị
                </>
              )}
            </span>
          </div>

          <h2 className="mt-5 font-display text-2xl font-bold text-[#38251D]">Android (APK)</h2>
          <p className="mt-1 text-xs text-[#6E5549]">
            BẾP NHÀ • Package: <code>vn.bepnha.app</code>
          </p>

          <dl className="mt-5 space-y-2 border-y border-[#EAD8C0] py-4 text-xs">
            <div className="flex justify-between">
              <dt className="text-[#6E5549]">Phiên bản</dt>
              <dd className="font-semibold text-[#38251D]">{releases.android.version}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E5549]">Dung lượng</dt>
              <dd className="font-semibold text-[#38251D]">{releases.android.fileSize || 'Chưa phát hành'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E5549]">Ngày cập nhật</dt>
              <dd className="font-semibold text-[#38251D]">{releases.android.releaseDate || 'Đang chuẩn bị'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E5549]">Chữ ký ứng dụng</dt>
              <dd className="text-right font-medium text-[#38251D]">{releases.android.signatureInfo || 'Chưa ký'}</dd>
            </div>
            {releases.android.sha256 && (
              <div className="pt-1">
                <dt className="text-[#6E5549]">SHA-256</dt>
                <dd className="mt-0.5 break-all font-mono text-[10px] text-[#38251D]">
                  {releases.android.sha256}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-4 text-xs leading-relaxed text-[#6E5549]">
            <p className="font-semibold text-[#38251D]">Hướng dẫn cài đặt:</p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>Tải tệp APK chính thức đã ký của BẾP NHÀ.</li>
              <li>Cho phép cài đặt ứng dụng từ nguồn tin cậy trên thiết bị Android.</li>
              <li>Mở tệp APK để hoàn tất cài đặt.</li>
            </ol>
          </div>

          <div className="mt-auto pt-6">
            {androidReady ? (
              <a
                href={releases.android.downloadUrl}
                download
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#38251D] px-5 py-3 text-sm font-semibold text-[#FFF8EF] transition hover:bg-[#A96535]"
              >
                <Download className="h-4 w-4" />
                <span>Tải APK v{releases.android.version}</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="w-full cursor-not-allowed rounded-full border border-[#EAD8C0] bg-[#FFF8EF] px-5 py-3 text-xs font-semibold text-[#6E5549]"
              >
                Đang chuẩn bị bản APK đã ký
              </button>
            )}
          </div>
        </article>

        {/* iOS & iPadOS */}
        <article className="flex flex-col rounded-3xl border border-[#EAD8C0] bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF8EF] text-[#38251D] border border-[#EAD8C0]">
              <AppleLogo className="h-7 w-7 text-[#38251D]" />
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Hỗ trợ PWA
            </span>
          </div>

          <h2 className="mt-5 font-display text-2xl font-bold text-[#38251D]">iPhone &amp; iPad</h2>
          <p className="mt-1 text-xs text-[#6E5549]">
            Cài trực tiếp từ Safari (PWA) hoặc App Store / TestFlight
          </p>

          <dl className="mt-5 space-y-2 border-y border-[#EAD8C0] py-4 text-xs">
            <div className="flex justify-between">
              <dt className="text-[#6E5549]">Phiên bản</dt>
              <dd className="font-semibold text-[#38251D]">{releases.ios.version}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E5549]">Yêu cầu</dt>
              <dd className="font-semibold text-[#38251D]">{releases.ios.minOsVersion || 'iOS 15+'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E5549]">App Store / TestFlight</dt>
              <dd className="font-semibold text-[#38251D]">
                {iosStoreReady ? 'Sẵn sàng' : 'Đang chuẩn bị'}
              </dd>
            </div>
          </dl>

          <div className="mt-4 text-xs leading-relaxed text-[#6E5549]">
            <p className="font-semibold text-[#38251D]">Thêm vào màn hình chính (Safari):</p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>Mở website BẾP NHÀ bằng trình duyệt <strong>Safari</strong>.</li>
              <li>Nhấn nút <strong>Chia sẻ (Share)</strong> ở thanh dưới cùng.</li>
              <li>Chọn <strong>Thêm vào MH chính (Add to Home Screen)</strong>.</li>
            </ol>
          </div>

          <div className="mt-auto space-y-2.5 pt-6">
            <button
              type="button"
              onClick={() => setShowIosGuide((v) => !v)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#38251D] px-5 py-3 text-sm font-semibold text-[#FFF8EF] transition hover:bg-[#A96535]"
            >
              <Smartphone className="h-4 w-4" />
              <span>Hướng dẫn cài PWA trên iOS</span>
            </button>
            <a
              href="/downloads/bep-nha-webclip.mobileconfig"
              download="BEP-NHA-WebClip.mobileconfig"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#EAD8C0] bg-[#FFF8EF] px-5 py-2.5 text-xs font-semibold text-[#38251D] transition hover:border-[#A96535]"
            >
              <Download className="h-3.5 w-3.5 text-[#A96535]" />
              <span>Tải lối tắt Web Clip (.mobileconfig)</span>
            </a>
            {iosStoreReady && releases.ios.storeUrl && (
              <a
                href={releases.ios.storeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#38251D] px-5 py-2.5 text-xs font-semibold text-[#38251D] hover:bg-[#FFF8EF]"
              >
                Mở App Store / TestFlight
              </a>
            )}
          </div>
        </article>

        {/* macOS */}
        <article className="flex flex-col rounded-3xl border border-[#EAD8C0] bg-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF8EF] text-[#38251D] border border-[#EAD8C0]">
              <Laptop className="h-7 w-7 text-[#A96535]" />
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                macosReady
                  ? 'bg-emerald-100 text-emerald-900'
                  : 'bg-[#F5DDAA]/60 text-[#38251D]'
              }`}
            >
              {macosReady ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Đã phát hành
                </>
              ) : (
                <>
                  <Clock className="h-3.5 w-3.5" />
                  Đang chuẩn bị
                </>
              )}
            </span>
          </div>

          <h2 className="mt-5 font-display text-2xl font-bold text-[#38251D]">macOS (DMG)</h2>
          <p className="mt-1 text-xs text-[#6E5549]">
            Ứng dụng desktop đóng gói bằng Tauri cho Mac
          </p>

          <dl className="mt-5 space-y-2 border-y border-[#EAD8C0] py-4 text-xs">
            <div className="flex justify-between">
              <dt className="text-[#6E5549]">Phiên bản</dt>
              <dd className="font-semibold text-[#38251D]">{releases.macos.version}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E5549]">Yêu cầu hệ điều hành</dt>
              <dd className="text-right font-semibold text-[#38251D]">
                {releases.macos.minOsVersion || 'macOS 12+'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E5549]">Dung lượng</dt>
              <dd className="font-semibold text-[#38251D]">{releases.macos.fileSize || 'Chưa phát hành'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6E5549]">Ngày phát hành</dt>
              <dd className="font-semibold text-[#38251D]">{releases.macos.releaseDate || 'Đang chuẩn bị'}</dd>
            </div>
            {releases.macos.sha256 && (
              <div className="pt-1">
                <dt className="text-[#6E5549]">SHA-256</dt>
                <dd className="mt-0.5 break-all font-mono text-[10px] text-[#38251D]">
                  {releases.macos.sha256}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-4 text-xs leading-relaxed text-[#6E5549]">
            <p className="font-semibold text-[#38251D]">Hướng dẫn cài đặt:</p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>Tải tệp <code>.dmg</code> đã ký &amp; notarize từ Apple.</li>
              <li>Mở tệp DMG và kéo biểu tượng <strong>BẾP NHÀ</strong> vào thư mục Applications.</li>
              <li>Khi chưa có bản DMG, bạn có thể cài PWA trực tiếp từ Safari/Chrome trên Mac.</li>
            </ol>
          </div>

          <div className="mt-auto pt-6">
            {macosReady ? (
              <a
                href={releases.macos.downloadUrl}
                download
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#38251D] px-5 py-3 text-sm font-semibold text-[#FFF8EF] transition hover:bg-[#A96535]"
              >
                <Download className="h-4 w-4" />
                <span>Tải DMG v{releases.macos.version}</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="w-full cursor-not-allowed rounded-full border border-[#EAD8C0] bg-[#FFF8EF] px-5 py-3 text-xs font-semibold text-[#6E5549]"
              >
                Đang chuẩn bị bản DMG đã ký
              </button>
            )}
          </div>
        </article>
      </div>

      {/* Expanded iOS / Desktop PWA Guide */}
      {showIosGuide && (
        <div className="mt-8 rounded-3xl border border-[#A96535]/40 bg-white p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Info className="h-5 w-5 text-[#A96535]" />
              <h3 className="font-display text-xl font-bold text-[#38251D]">
                Hướng dẫn cài đặt BẾP NHÀ (PWA) trên iPhone, iPad &amp; Mac
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="text-xs font-semibold text-[#A96535] hover:underline"
            >
              Đóng
            </button>
          </div>
          <div className="mt-4 grid gap-6 text-sm text-[#6E5549] sm:grid-cols-2">
            <div>
              <h4 className="font-semibold text-[#38251D]">Trên iPhone / iPad (Safari)</h4>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed">
                <li>Truy cập website BẾP NHÀ bằng trình duyệt Safari.</li>
                <li>Chạm biểu tượng <strong>Chia sẻ</strong> (ô vuông có mũi tên hướng lên).</li>
                <li>Cuộn xuống và chọn <strong>Thêm vào MH chính</strong> (Add to Home Screen).</li>
                <li>Nhấn <strong>Thêm</strong> — biểu tượng BẾP NHÀ sẽ xuất hiện như một ứng dụng độc lập.</li>
              </ol>
            </div>
            <div>
              <h4 className="font-semibold text-[#38251D]">Trên macOS (Safari 17+ / Chrome)</h4>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed">
                <li>Với Safari: chọn <strong>Tệp (File) → Thêm vào Dock (Add to Dock)</strong>.</li>
                <li>Với Chrome / Edge: nhấn biểu tượng <strong>Cài đặt</strong> ở góc phải thanh địa chỉ.</li>
                <li>Mở BẾP NHÀ ngay từ Dock hoặc Launchpad như ứng dụng desktop.</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Transparent iOS Web Clip Profile (.mobileconfig) — Separate from iOS App */}
      <div className="mt-10 rounded-3xl border border-[#EAD8C0] bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-[#F5DDAA]/60 px-3 py-1 text-[11px] font-semibold text-[#38251D]">
              Tùy chọn bổ sung cho iPhone / iPad
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-bold text-[#38251D]">
              Hồ sơ lối tắt nhanh iOS (Web Clip <code>.mobileconfig</code>)
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6E5549] sm:text-sm">
              Đây là hồ sơ lối tắt <strong>Web Clip độc lập</strong> (không phải tệp cài đặt ứng dụng IPA). Hồ sơ chỉ thêm biểu tượng mở nhanh website <strong>BẾP NHÀ</strong> vào màn hình chính iPhone/iPad, <strong>không cài chứng chỉ, không cài VPN và không thay đổi cài đặt bảo mật</strong>.
            </p>
            <ol className="mt-3 list-decimal space-y-1 pl-4 text-xs text-[#6E5549]">
              <li>Mở trang này bằng <strong>Safari</strong> trên iPhone/iPad và bấm nút tải hồ sơ bên cạnh → chọn <strong>Cho phép</strong>.</li>
              <li>Vào <strong>Cài đặt (Settings) → Đã tải về hồ sơ (Profile Downloaded)</strong> → bấm <strong>Cài đặt (Install)</strong>.</li>
            </ol>
          </div>
          <div className="shrink-0">
            <a
              href="/downloads/bep-nha-webclip.mobileconfig"
              download="BEP-NHA-WebClip.mobileconfig"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#38251D] bg-[#FFF8EF] px-6 py-3 text-xs font-semibold text-[#38251D] transition hover:bg-[#38251D] hover:text-[#FFF8EF] md:w-auto"
            >
              <Download className="h-4 w-4" />
              <span>Tải Web Clip (.mobileconfig)</span>
            </a>
          </div>
        </div>
      </div>

      {/* Printable QR Poster Card (HD-STUDIO Ecosystem) */}
      <div className="mt-10 grid items-center gap-6 rounded-3xl border border-[#EAD8C0] bg-white p-6 sm:p-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#EAD8C0] bg-[#FFF8EF] px-3 py-1 text-[11px] font-semibold text-[#A96535]">
            <img src="/brand/hd-studio-mark.png" alt="" className="h-4 w-4 rounded object-cover" />
            <span>Hệ sinh thái HD-STUDIO</span>
          </span>
          <h2 className="mt-3 font-display text-2xl font-bold text-[#38251D] sm:text-3xl">
            Mã QR đặt món tại quán &amp; chia sẻ
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#6E5549]">
            Tải ảnh poster QR độ phân giải cao (1080×1350px) để in đặt tại quầy BẾP NHÀ hoặc gửi qua Zalo/Facebook cho khách quét xem thực đơn và đặt món ngay.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="/brand/bepnha-qr-poster.png"
              download="BEP-NHA-QR-HD-STUDIO.png"
              className="inline-flex items-center gap-2 rounded-full bg-[#38251D] px-6 py-3 text-xs font-semibold text-[#FFF8EF] transition hover:bg-[#A96535]"
            >
              <Download className="h-4 w-4" />
              <span>Tải ảnh QR chất lượng cao (PNG)</span>
            </a>
          </div>
        </div>
        <div className="flex justify-center md:col-span-5">
          <img
            src="/brand/bepnha-qr-poster.png"
            alt="Mã QR BẾP NHÀ – Hệ sinh thái HD-STUDIO"
            className="w-56 rounded-2xl border border-[#EAD8C0] shadow-md sm:w-64"
          />
        </div>
      </div>

      {/* Transparency & Security Note */}
      <div className="mt-10 flex items-start gap-3 rounded-2xl border border-[#EAD8C0] bg-white p-5 text-xs text-[#6E5549]">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#A96535]" />
        <p className="leading-relaxed">
          <strong>Cam kết minh bạch phát hành:</strong> Trung tâm tải ứng dụng BẾP NHÀ chỉ kích hoạt nút tải khi tệp cài đặt thực tế đã được build, ký số hợp lệ và xác minh mã băm SHA-256 trên Firebase Storage. Không sử dụng tệp cấu hình <code>.mobileconfig</code> làm trình cài đặt ứng dụng iOS.
        </p>
      </div>
    </div>
  );
};
