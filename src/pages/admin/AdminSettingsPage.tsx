import React, { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import {
  saveAppReleasesAdmin,
  saveShopSettingsAdmin,
  uploadProductImageAdmin
} from '@/services/adminService';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import type { AppReleasesConfig, ShopSettings } from '@/types';

export const AdminSettingsPage: React.FC = () => {
  const { settings, releases, refresh } = useStore();
  const [form, setForm] = useState<ShopSettings>(settings);
  const [releaseForm, setReleaseForm] = useState<AppReleasesConfig>(releases);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useDocumentMeta('Cài đặt cửa hàng | BẾP NHÀ Admin');

  useEffect(() => {
    setForm(settings);
    setReleaseForm(releases);
  }, [settings, releases]);

  const handleBrandUpload = async (file: File, field: 'logoUrl' | 'bannerUrl') => {
    try {
      const url = await uploadProductImageAdmin(file, 'branding');
      setForm((prev) => ({ ...prev, [field]: url }));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Tải ảnh thất bại.');
    }
  };

  const handleSaveShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await saveShopSettingsAdmin(form);
      await saveAppReleasesAdmin(releaseForm);
      await refresh();
      setMessage('Đã lưu cài đặt cửa hàng và thông tin phát hành ứng dụng lên Firestore.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Lưu cài đặt thất bại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveShop} className="max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#38251D]">Cài đặt cửa hàng</h1>
          <p className="mt-1 text-xs text-[#6E5549]">
            Mọi thay đổi được lưu trực tiếp lên Cloud Firestore và áp dụng đồng thời cho website và ứng dụng.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#38251D] px-6 py-2.5 text-xs font-semibold text-[#FFF8EF] hover:bg-[#A96535] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Đang lưu...' : 'Lưu tất cả thay đổi'}</span>
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-[#F5DDAA] bg-white px-4 py-3 text-xs font-medium text-[#38251D]">
          {message}
        </div>
      )}

      {/* Shop Identity */}
      <section className="space-y-4 rounded-2xl border border-[#EAD8C0] bg-white p-6">
        <h2 className="font-display text-xl font-bold text-[#38251D]">Thông tin thương hiệu &amp; liên hệ</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Tên quán</label>
            <input
              type="text"
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Hotline</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">Địa chỉ</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2 text-xs"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Giờ hoạt động (để trống nếu chưa xác nhận)</label>
            <input
              type="text"
              value={form.openingHours}
              onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
              placeholder="Ví dụ: 14:00 – 21:00 hàng ngày"
              className="mt-1 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Thông tin giao nhận (để trống nếu chưa áp dụng)</label>
            <input
              type="text"
              value={form.deliverySettings}
              onChange={(e) => setForm({ ...form, deliverySettings: e.target.value })}
              placeholder="Thông tin khu vực giao hàng / phí nếu có"
              className="mt-1 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">Thông báo đầu trang (tùy chọn)</label>
          <input
            type="text"
            value={form.announcement}
            onChange={(e) => setForm({ ...form, announcement: e.target.value })}
            placeholder="Để trống nếu không có thông báo"
            className="mt-1 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3.5 py-2 text-xs"
          />
        </div>

        <div className="grid gap-4 pt-2 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Logo</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="text"
                value={form.logoUrl || ''}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                className="flex-1 rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3 py-2 text-xs"
              />
              <label className="cursor-pointer rounded-xl border border-[#38251D] px-3 py-2 text-xs font-semibold">
                <Upload className="h-4 w-4" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleBrandUpload(f, 'logoUrl');
                  }}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold">Ảnh Banner Hero</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="text"
                value={form.bannerUrl || ''}
                onChange={(e) => setForm({ ...form, bannerUrl: e.target.value })}
                className="flex-1 rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3 py-2 text-xs"
              />
              <label className="cursor-pointer rounded-xl border border-[#38251D] px-3 py-2 text-xs font-semibold">
                <Upload className="h-4 w-4" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleBrandUpload(f, 'bannerUrl');
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Download Center Release Metadata */}
      <section className="space-y-4 rounded-2xl border border-[#EAD8C0] bg-white p-6">
        <h2 className="font-display text-xl font-bold text-[#38251D]">
          Quản lý phát hành ứng dụng (Download Center)
        </h2>
        <p className="text-xs text-[#6E5549]">
          Chỉ chuyển sang trạng thái “Đã phát hành” khi đã có URL tệp cài đặt thực tế và SHA-256 checksum hợp lệ.
        </p>

        {(['android', 'macos'] as const).map((plat) => (
          <div key={plat} className="rounded-2xl border border-[#EAD8C0] bg-[#FFF8EF]/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase text-[#38251D]">{plat}</h3>
              <select
                value={releaseForm[plat].status}
                onChange={(e) =>
                  setReleaseForm({
                    ...releaseForm,
                    [plat]: {
                      ...releaseForm[plat],
                      status: e.target.value as 'published' | 'preparing'
                    }
                  })
                }
                className="rounded-lg border border-[#EAD8C0] bg-white px-3 py-1 text-xs font-semibold"
              >
                <option value="preparing">Đang chuẩn bị</option>
                <option value="published">Đã phát hành</option>
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Phiên bản (vd: 1.0.0)"
                value={releaseForm[plat].version}
                onChange={(e) =>
                  setReleaseForm({
                    ...releaseForm,
                    [plat]: { ...releaseForm[plat], version: e.target.value }
                  })
                }
                className="rounded-lg border border-[#EAD8C0] bg-white px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="Dung lượng (vd: 18.4 MB)"
                value={releaseForm[plat].fileSize || ''}
                onChange={(e) =>
                  setReleaseForm({
                    ...releaseForm,
                    [plat]: { ...releaseForm[plat], fileSize: e.target.value }
                  })
                }
                className="rounded-lg border border-[#EAD8C0] bg-white px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="Ngày phát hành (YYYY-MM-DD)"
                value={releaseForm[plat].releaseDate || ''}
                onChange={(e) =>
                  setReleaseForm({
                    ...releaseForm,
                    [plat]: { ...releaseForm[plat], releaseDate: e.target.value }
                  })
                }
                className="rounded-lg border border-[#EAD8C0] bg-white px-3 py-1.5 text-xs"
              />
            </div>
            <input
              type="url"
              placeholder="URL tải trực tiếp từ Firebase Storage"
              value={releaseForm[plat].downloadUrl || ''}
              onChange={(e) =>
                setReleaseForm({
                  ...releaseForm,
                  [plat]: { ...releaseForm[plat], downloadUrl: e.target.value }
                })
              }
              className="w-full rounded-lg border border-[#EAD8C0] bg-white px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="SHA-256 Checksum"
              value={releaseForm[plat].sha256 || ''}
              onChange={(e) =>
                setReleaseForm({
                  ...releaseForm,
                  [plat]: { ...releaseForm[plat], sha256: e.target.value }
                })
              }
              className="w-full rounded-lg border border-[#EAD8C0] bg-white px-3 py-1.5 font-mono text-xs"
            />
          </div>
        ))}
      </section>
    </form>
  );
};
