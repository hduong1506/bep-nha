import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  deleteProductAdmin,
  fetchAllProductsAdmin,
  saveProductAdmin,
  toggleProductFieldAdmin,
  uploadProductImageAdmin
} from '@/services/adminService';
import { useStore } from '@/context/StoreContext';
import { formatProductPrice } from '@/lib/format';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import type { Product, ProductVariant } from '@/types';

const EMPTY_PRODUCT: Omit<Product, 'id'> = {
  slug: '',
  name: '',
  description: '',
  category: 'banh-nong',
  price: 10000,
  isContactForPrice: false,
  variants: [],
  imageUrl: '/brand/logo-square.svg',
  isAvailable: true,
  isVisible: true,
  isFeatured: false,
  sortOrder: 10
};

export const AdminProductsPage: React.FC = () => {
  const { categories, refresh: refreshPublicStore } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<(Omit<Product, 'id'> & { id?: string }) | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useDocumentMeta('Quản lý sản phẩm | BẾP NHÀ Admin');

  const loadProducts = async () => {
    setLoading(true);
    try {
      const list = await fetchAllProductsAdmin();
      setProducts(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  const handleImageUpload = async (file: File) => {
    if (!editing) return;
    setUploading(true);
    try {
      const url = await uploadProductImageAdmin(file, 'products');
      setEditing({ ...editing, imageUrl: url });
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Tải ảnh thất bại.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setMessage(null);
    try {
      const slug =
        editing.slug.trim() ||
        editing.name
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

      await saveProductAdmin({
        ...editing,
        slug,
        price: editing.isContactForPrice ? null : Number(editing.price) || 0
      });
      setEditing(null);
      await loadProducts();
      await refreshPublicStore();
      setMessage('Đã lưu sản phẩm lên Firestore.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Lưu sản phẩm thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (product: Product, field: 'isAvailable' | 'isVisible' | 'isFeatured') => {
    await toggleProductFieldAdmin(product.id, field, !product[field]);
    await loadProducts();
    await refreshPublicStore();
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Bạn có chắc muốn xóa sản phẩm "${product.name}"?`)) return;
    await deleteProductAdmin(product.id);
    await loadProducts();
    await refreshPublicStore();
  };

  const addVariant = () => {
    if (!editing) return;
    const next: ProductVariant = {
      id: `var-${Date.now()}`,
      label: 'Mức mới',
      price: 30000
    };
    setEditing({ ...editing, variants: [...(editing.variants || []), next] });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#38251D]">Quản lý sản phẩm</h1>
          <p className="mt-1 text-xs text-[#6E5549]">
            Thêm, sửa, xóa, thay ảnh, cập nhật giá và đánh dấu hết hàng trực tiếp trên Firestore.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_PRODUCT, sortOrder: products.length + 1 })}
          className="inline-flex items-center gap-2 rounded-full bg-[#38251D] px-5 py-2.5 text-xs font-semibold text-[#FFF8EF] hover:bg-[#A96535]"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm sản phẩm mới</span>
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-[#F5DDAA] bg-white px-4 py-3 text-xs text-[#38251D]">
          {message}
        </div>
      )}

      {/* Products Table */}
      <div className="overflow-hidden rounded-2xl border border-[#EAD8C0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAD8C0] bg-[#FFF8EF] text-[#6E5549] uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Sản phẩm</th>
                <th className="px-4 py-3 font-semibold">Giá bán</th>
                <th className="px-4 py-3 font-semibold">Còn hàng</th>
                <th className="px-4 py-3 font-semibold">Hiển thị</th>
                <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAD8C0]/70">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#6E5549]">
                    Đang tải danh sách sản phẩm...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#6E5549]">
                    Chưa có sản phẩm nào trên Firestore. Bạn có thể bấm “Khởi tạo thực đơn chuẩn” ở trang Tổng quan hoặc thêm mới tại đây.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-[#FFF8EF]/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-12 w-12 rounded-xl object-cover bg-[#FFF8EF]"
                        />
                        <div>
                          <p className="font-semibold text-[#38251D]">{product.name}</p>
                          <p className="text-[11px] text-[#6E5549]">Thứ tự: {product.sortOrder}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#A96535]">
                      {formatProductPrice(product)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => void handleToggle(product, 'isAvailable')}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          product.isAvailable
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-rose-100 text-rose-900'
                        }`}
                      >
                        {product.isAvailable ? 'Còn hàng' : 'Hết hàng'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => void handleToggle(product, 'isVisible')}
                        className="inline-flex items-center gap-1 rounded-full border border-[#EAD8C0] px-3 py-1 text-[11px] font-semibold text-[#38251D]"
                      >
                        {product.isVisible ? (
                          <>
                            <Eye className="h-3.5 w-3.5 text-emerald-700" />
                            Đang hiện
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5 text-[#6E5549]" />
                            Đang ẩn
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditing(product)}
                          className="rounded-lg border border-[#EAD8C0] p-2 text-[#38251D] hover:bg-[#FFF8EF]"
                          aria-label={`Sửa ${product.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(product)}
                          className="rounded-lg border border-rose-200 p-2 text-rose-700 hover:bg-rose-50"
                          aria-label={`Xóa ${product.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#38251D]/50 p-4">
          <form
            onSubmit={handleSave}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#EAD8C0] bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#EAD8C0] pb-3">
              <h2 className="font-display text-xl font-bold text-[#38251D]">
                {editing.id ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-[#EAD8C0] p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold">Tên sản phẩm *</label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Danh mục</label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3 py-2 text-xs"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold">Mô tả</label>
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3 py-2 text-xs"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold">Giá cơ bản (VNĐ)</label>
                <input
                  type="number"
                  min={0}
                  disabled={editing.isContactForPrice}
                  value={editing.price ?? ''}
                  onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3 py-2 text-xs disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Thứ tự sắp xếp</label>
                <input
                  type="number"
                  value={editing.sortOrder}
                  onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3 py-2 text-xs"
                />
              </div>
              <div className="flex items-end gap-4 pb-2 text-xs">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.isContactForPrice)}
                    onChange={(e) =>
                      setEditing({ ...editing, isContactForPrice: e.target.checked })
                    }
                  />
                  <span>Liên hệ giá</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={editing.isFeatured}
                    onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  />
                  <span>Nổi bật</span>
                </label>
              </div>
            </div>

            {/* Variants */}
            <div className="rounded-2xl border border-[#EAD8C0] bg-[#FFF8EF]/60 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Tùy chọn mức giá (vd: 30.000đ / 50.000đ)</span>
                <button
                  type="button"
                  onClick={addVariant}
                  className="rounded-full bg-[#38251D] px-3 py-1 text-[11px] font-semibold text-[#FFF8EF]"
                >
                  + Thêm tùy chọn
                </button>
              </div>
              <div className="mt-3 space-y-2">
                {(editing.variants || []).map((v, idx) => (
                  <div key={v.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={v.label}
                      onChange={(e) => {
                        const next = [...editing.variants];
                        next[idx] = { ...v, label: e.target.value };
                        setEditing({ ...editing, variants: next });
                      }}
                      placeholder="Tên mức (vd: Mức 30.000đ)"
                      className="flex-1 rounded-lg border border-[#EAD8C0] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      value={v.price}
                      onChange={(e) => {
                        const next = [...editing.variants];
                        next[idx] = { ...v, price: Number(e.target.value) };
                        setEditing({ ...editing, variants: next });
                      }}
                      className="w-28 rounded-lg border border-[#EAD8C0] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          variants: editing.variants.filter((_, i) => i !== idx)
                        })
                      }
                      className="text-rose-700 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Image Upload */}
            <div className="flex flex-wrap items-center gap-4">
              <img
                src={editing.imageUrl}
                alt="Preview"
                className="h-20 w-20 rounded-xl border border-[#EAD8C0] object-cover"
              />
              <div className="flex-1 space-y-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#38251D] px-4 py-2 text-xs font-semibold text-[#38251D] hover:bg-[#FFF8EF]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? 'Đang tải lên Storage...' : 'Tải ảnh mới lên Firebase Storage'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleImageUpload(file);
                    }}
                  />
                </label>
                <input
                  type="text"
                  value={editing.imageUrl}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  placeholder="Hoặc dán URL ảnh"
                  className="w-full rounded-xl border border-[#EAD8C0] bg-[#FFF8EF] px-3 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#EAD8C0]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-[#EAD8C0] px-5 py-2 text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="rounded-full bg-[#38251D] px-6 py-2 text-xs font-semibold text-[#FFF8EF] hover:bg-[#A96535] disabled:opacity-60"
              >
                {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
