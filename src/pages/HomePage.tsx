import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  MapPin,
  Phone,
  ShoppingBag,
  Sparkles
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from '@/components/products/ProductCard';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export const HomePage: React.FC = () => {
  const { products, categories, settings, loading } = useStore();

  useDocumentMeta(
    `${settings.fullName} | ${settings.slogan}`,
    `${settings.fullName} tại ${settings.address}. Hotline ${settings.phone}.`
  );

  const favoriteProducts = products.filter((p) => p.isVisible && p.isFeatured).slice(0, 4);
  const highlightProducts = products.filter((p) => p.isVisible).slice(0, 6);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#EAD8C0] bg-[#FFF8EF]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-12 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="md:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EAD8C0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#A96535]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Yên Nguyên, Tuyên Quang</span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.12] text-[#38251D] sm:text-5xl lg:text-6xl">
              BẾP NHÀ
              <span className="mt-2 block text-2xl font-medium text-[#A96535] sm:text-3xl">
                Tiệm bánh &amp; đồ ăn vặt
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#6E5549] sm:text-lg">
              “{settings.slogan}” — Những mẻ bánh nóng hổi, đồ nướng thơm lừng và các loại quẩy giòn làm mới mỗi ngày, gửi trọn hương vị ấm áp như căn bếp quen.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5">
              <Link
                to="/menu"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#38251D] px-4 py-3 text-xs font-semibold text-[#FFF8EF] transition hover:bg-[#A96535] active:scale-[0.98] sm:gap-2 sm:px-6 sm:py-3.5 sm:text-sm"
              >
                <span>Xem thực đơn</span>
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Link>
              <Link
                to="/checkout"
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#38251D] bg-white px-4 py-3 text-xs font-semibold text-[#38251D] transition hover:bg-[#F5DDAA]/50 sm:gap-2 sm:px-6 sm:py-3.5 sm:text-sm"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#A96535] sm:h-4 sm:w-4" />
                <span>Đặt món ngay</span>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-[#EAD8C0] pt-6 text-xs text-[#6E5549]">
              <a href={`tel:${settings.phone}`} className="inline-flex items-center gap-2 font-semibold text-[#38251D] hover:text-[#A96535]">
                <Phone className="h-4 w-4 text-[#A96535]" />
                <span>Hotline: {settings.phone}</span>
              </a>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#A96535]" />
                <span>Thôn Càng Nộc, Xã Yên Nguyên</span>
              </span>
            </div>
          </motion.div>

          {/* Hero Editorial Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: 'easeOut', delay: 0.1 }}
            className="relative md:col-span-6"
          >
            <div className="relative overflow-hidden rounded-[2rem] border border-[#EAD8C0] bg-white p-2.5 shadow-[0_24px_60px_rgba(56,37,29,0.12)]">
              <div className="aspect-[16/11] overflow-hidden rounded-[1.5rem] bg-[#F5DDAA]/30">
                <img
                  src={settings.bannerUrl || '/images/hero-bakery.jpg'}
                  alt="Bánh nóng và đồ ăn vặt tại BẾP NHÀ"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between px-3 pb-1.5 text-xs text-[#6E5549]">
                <span className="font-display text-sm font-semibold text-[#38251D]">
                  Bếp nóng mỗi ngày
                </span>
                <span>Bánh chuối • Bánh gối • Áp chao • Quẩy giòn</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. MÓN ĐƯỢC YÊU THÍCH */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#A96535] uppercase">
              Món được yêu thích
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#38251D] sm:text-4xl">
              Hương vị quen thuộc tại BẾP NHÀ
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A96535] hover:text-[#38251D]"
          >
            <span>Xem toàn bộ thực đơn</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-2xl border border-[#EAD8C0] bg-white"
                />
              ))
            : favoriteProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
      </section>

      {/* 3. THỰC ĐƠN NỔI BẬT */}
      <section className="border-y border-[#EAD8C0] bg-white/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#A96535] uppercase">
              Thực đơn nổi bật
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#38251D]">
              Từ mẻ bánh nóng đến món ăn vặt giòn tan
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6E5549]">
              Giá bán minh bạch, cập nhật trực tiếp từ cửa hàng. Riêng bánh sầu riêng vui lòng liên hệ quán để được báo giá theo mẻ.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-3">
            {highlightProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 rounded-full border border-[#38251D] px-7 py-3 text-sm font-semibold text-[#38251D] transition hover:bg-[#38251D] hover:text-[#FFF8EF]"
            >
              <span>Xem tất cả {products.length} món trong thực đơn</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. DANH MỤC SẢN PHẨM */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#A96535] uppercase">
            Danh mục sản phẩm
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#38251D]">
            Chọn nhanh theo nhóm món
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.id && p.isVisible).length;
            return (
              <Link
                key={cat.id}
                to={`/menu?category=${cat.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#EAD8C0] bg-white p-6 transition hover:-translate-y-1 hover:border-[#A96535] hover:shadow-md"
              >
                <div>
                  <span className="text-xs font-semibold tracking-wider text-[#A96535] uppercase">
                    {count} món
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#38251D] group-hover:text-[#A96535]">
                    {cat.name}
                  </h3>
                </div>
                <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#38251D]">
                  <span>Khám phá</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. GIỚI THIỆU BẾP NHÀ */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="keep-dark-cocoa grid items-center gap-10 overflow-hidden rounded-[2rem] border border-[#EAD8C0] bg-[#38251D] p-6 text-[#FFF8EF] sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#F5DDAA] uppercase">
              Câu chuyện BẾP NHÀ
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-snug sm:text-4xl">
              “Một chút ngọt ngào, một chút thân quen.”
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#FFF8EF]/80 sm:text-base">
              Nằm tại Thôn Càng Nộc, Xã Yên Nguyên, Tỉnh Tuyên Quang, BẾP NHÀ là tiệm bánh và đồ ăn vặt nhỏ gọn, gần gũi. Từ chiếc bánh chuối, bánh gối, bánh áp chao nóng giòn đến chân gà nướng, xiên thịt nướng, các loại quẩy và bánh sầu riêng — mỗi món ăn đều được chuẩn bị chỉn chu để mang lại cảm giác thân thuộc như ở nhà.
            </p>
          </div>
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#FFF8EF]/15 bg-[#FFF8EF]/5 p-6 text-center lg:col-span-5">
            <img
              src="/brand/logo-avatar.jpg"
              alt="Biểu trưng BẾP NHÀ"
              className="h-44 w-44 rounded-2xl border border-[#F5DDAA]/30 object-cover shadow-lg"
            />
            <p className="mt-4 font-display text-lg text-[#F5DDAA]">{settings.fullName}</p>
            <p className="mt-1 text-xs text-[#FFF8EF]/70">
              Hệ sinh thái đặt món thống nhất trên Web &amp; Ứng dụng
            </p>
          </div>
        </div>
      </section>

      {/* 6. QUY TRÌNH ĐẶT MÓN */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#A96535] uppercase">
            Quy trình đặt món
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#38251D]">
            Đặt món nhanh gọn trong 3 bước
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ShoppingBag,
              step: 'Bước 01',
              title: 'Chọn món yêu thích',
              desc: 'Xem thực đơn, chọn mức giá phù hợp (đối với các loại quẩy) và thêm vào giỏ hàng.'
            },
            {
              icon: ClipboardList,
              step: 'Bước 02',
              title: 'Điền thông tin nhận hàng',
              desc: 'Chọn đến quán lấy hoặc yêu cầu giao hàng, điền số điện thoại để quán liên hệ xác nhận.'
            },
            {
              icon: CheckCircle2,
              step: 'Bước 03',
              title: 'Xác nhận & theo dõi đơn',
              desc: 'Nhận mã đơn hàng riêng để tra cứu trạng thái chuẩn bị theo thời gian thực.'
            }
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-[#EAD8C0] bg-white p-6"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5DDAA]/60 text-[#38251D]">
                <item.icon className="h-5 w-5" />
              </div>
              <span className="mt-4 block text-xs font-semibold tracking-wider text-[#A96535] uppercase">
                {item.step}
              </span>
              <h3 className="mt-1 font-display text-xl font-semibold text-[#38251D]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6E5549]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. THÔNG TIN ĐỊA ĐIỂM */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <div className="grid gap-6 rounded-[2rem] border border-[#EAD8C0] bg-white p-8 sm:p-10 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#A96535] uppercase">
              Địa chỉ cửa hàng
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#38251D]">
              Ghé thăm BẾP NHÀ
            </h2>
            <div className="mt-5 space-y-3 text-sm text-[#38251D]">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#A96535]" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-[#A96535]" />
                <a href={`tel:${settings.phone}`} className="font-semibold text-[#A96535] hover:underline">
                  {settings.phone}
                </a>
              </p>
              {settings.openingHours && (
                <p className="text-sm text-[#6E5549]">
                  <strong>Giờ mở cửa:</strong> {settings.openingHours}
                </p>
              )}
              {settings.deliverySettings && (
                <p className="text-sm text-[#6E5549]">
                  <strong>Thông tin giao nhận:</strong> {settings.deliverySettings}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 md:col-span-5 md:items-end">
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#38251D] px-6 py-3.5 text-sm font-semibold text-[#FFF8EF] transition hover:bg-[#A96535] md:w-auto"
            >
              <Phone className="h-4 w-4" />
              <span>Gọi đặt món: {settings.phone}</span>
            </a>
            <Link
              to="/order-tracking"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#EAD8C0] bg-[#FFF8EF] px-6 py-3 text-sm font-semibold text-[#38251D] transition hover:border-[#A96535] md:w-auto"
            >
              <span>Tra cứu đơn hàng đã đặt</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
