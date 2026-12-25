import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Database,
  DollarSign,
  Package,
  PackageX
} from 'lucide-react';
import { fetchAllProductsAdmin, seedInitialCatalogAdmin } from '@/services/adminService';
import { formatVND } from '@/lib/format';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import type { Order, Product } from '@/types';

interface AdminOutletCtx {
  orders: Order[];
  ordersError: string | null;
}

export const AdminDashboardPage: React.FC = () => {
  const { orders, ordersError } = useOutletContext<AdminOutletCtx>();
  const [products, setProducts] = useState<Product[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  useDocumentMeta('Tổng quan Quản trị | BẾP NHÀ');

  useEffect(() => {
    void fetchAllProductsAdmin()
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === 'pending').length;
    const completedOrders = orders.filter((o) => o.status === 'completed');
    const completedRevenue = completedOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const activeProducts = products.filter((p) => p.isVisible && p.isAvailable).length;
    const outOfStockProducts = products.filter((p) => !p.isAvailable).length;

    return {
      totalOrders,
      pendingOrders,
      completedCount: completedOrders.length,
      completedRevenue,
      activeProducts,
      outOfStockProducts
    };
  }, [orders, products]);

  // Real 7-day completed revenue chart
  const dailyRevenue = useMemo(() => {
    const days: Array<{ key: string; label: string; revenue: number; count: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      days.push({ key, label, revenue: 0, count: 0 });
    }
    for (const order of orders) {
      if (order.status !== 'completed' || !order.createdAt) continue;
      const dayKey = order.createdAt.slice(0, 10);
      const bucket = days.find((d) => d.key === dayKey);
      if (bucket) {
        bucket.revenue += order.total || 0;
        bucket.count += 1;
      }
    }
    return days;
  }, [orders]);

  const maxRev = Math.max(1, ...dailyRevenue.map((d) => d.revenue));

  const handleSeedCatalog = async () => {
    setSeeding(true);
    setSeedMessage(null);
    try {
      const res = await seedInitialCatalogAdmin();
      setSeedMessage(`Đã khởi tạo ${res.seededProducts} sản phẩm và ${res.seededCategories} danh mục chuẩn lên Firestore.`);
      const refreshed = await fetchAllProductsAdmin();
      setProducts(refreshed);
    } catch (err) {
      setSeedMessage(err instanceof Error ? err.message : 'Khởi tạo dữ liệu thất bại.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#38251D]">Tổng quan cửa hàng</h1>
          <p className="mt-1 text-xs text-[#6E5549]">
            Số liệu thống kê thực tế trực tiếp từ Cloud Firestore.
          </p>
        </div>

        {products.length === 0 && (
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedCatalog}
            className="inline-flex items-center gap-2 rounded-full bg-[#38251D] px-5 py-2.5 text-xs font-semibold text-[#FFF8EF] hover:bg-[#A96535] disabled:opacity-60"
          >
            <Database className="h-4 w-4" />
            <span>{seeding ? 'Đang khởi tạo...' : 'Khởi tạo thực đơn chuẩn BẾP NHÀ'}</span>
          </button>
        )}
      </div>

      {ordersError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
          Không thể tải đơn hàng từ Firestore: {ordersError}
        </div>
      )}

      {seedMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
          {seedMessage}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: 'Tổng đơn hàng', value: String(stats.totalOrders), icon: ClipboardList },
          { label: 'Đơn chờ xác nhận', value: String(stats.pendingOrders), icon: Clock },
          { label: 'Đơn hoàn thành', value: String(stats.completedCount), icon: CheckCircle2 },
          { label: 'Doanh thu đơn hoàn thành', value: formatVND(stats.completedRevenue), icon: DollarSign },
          { label: 'Sản phẩm đang kinh doanh', value: String(stats.activeProducts), icon: Package },
          { label: 'Sản phẩm hết hàng', value: String(stats.outOfStockProducts), icon: PackageX }
        ].map((card) => (
          <div
            key={card.label}
            className="flex items-center justify-between rounded-2xl border border-[#EAD8C0] bg-white p-5"
          >
            <div>
              <p className="text-xs font-medium text-[#6E5549]">{card.label}</p>
              <p className="mt-1.5 font-display text-2xl font-bold text-[#38251D]">{card.value}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF8EF] text-[#A96535] border border-[#EAD8C0]">
              <card.icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* 7-Day Real Revenue Chart */}
      <section className="rounded-2xl border border-[#EAD8C0] bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#38251D]">
              Doanh thu đơn hoàn thành (7 ngày gần nhất)
            </h2>
            <p className="text-xs text-[#6E5549]">Chỉ tính các đơn đã chuyển sang trạng thái Hoàn thành.</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-7 items-end gap-3 h-48">
          {dailyRevenue.map((day) => {
            const heightPct = day.revenue === 0 ? 4 : Math.max(10, Math.round((day.revenue / maxRev) * 100));
            return (
              <div key={day.key} className="flex h-full flex-col items-center justify-end gap-2">
                <span className="text-[10px] font-semibold text-[#A96535]">
                  {day.revenue > 0 ? formatVND(day.revenue) : '0đ'}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-10 rounded-t-lg transition-all ${
                      day.revenue > 0 ? 'bg-[#A96535]' : 'bg-[#EAD8C0]/50'
                    }`}
                    title={`${day.label}: ${formatVND(day.revenue)} (${day.count} đơn)`}
                  />
                </div>
                <span className="text-[11px] font-medium text-[#6E5549]">{day.label}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
