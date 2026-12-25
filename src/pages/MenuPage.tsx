import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from '@/components/products/ProductCard';
import { getProductMinPrice } from '@/lib/format';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

type SortMode = 'default' | 'price-asc' | 'price-desc' | 'name-asc';

export const MenuPage: React.FC = () => {
  const { products, categories, loading, settings } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortMode, setSortMode] = useState<SortMode>('default');

  useDocumentMeta(
    `Thực đơn | ${settings.fullName}`,
    'Xem toàn bộ thực đơn bánh chuối, bánh gối, bánh áp chao, chân gà nướng, xiên thịt nướng, quẩy và bánh sầu riêng tại BẾP NHÀ.'
  );

  const handleSelectCategory = (slug: string) => {
    setSelectedCategory(slug);
    if (slug === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: slug }, { replace: true });
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.isVisible) return false;
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (sortMode === 'price-asc') {
      return [...list].sort((a, b) => getProductMinPrice(a) - getProductMinPrice(b));
    }
    if (sortMode === 'price-desc') {
      return [...list].sort((a, b) => {
        const pa = a.isContactForPrice ? -1 : getProductMinPrice(a);
        const pb = b.isContactForPrice ? -1 : getProductMinPrice(b);
        return pb - pa;
      });
    }
    if (sortMode === 'name-asc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    }
    return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
  }, [products, selectedCategory, searchQuery, sortMode]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Header */}
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#A96535] uppercase">
          Thực đơn BẾP NHÀ
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#38251D] sm:text-4xl">
          Tất cả bánh &amp; đồ ăn vặt
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#6E5549]">
          Chọn món bạn yêu thích, tùy chọn mức giá đối với các loại quẩy và thêm vào giỏ hàng để đặt nhanh.
        </p>
      </div>

      {/* Controls */}
      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-[#EAD8C0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E5549]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm món ăn (vd: bánh chuối, quẩy, chân gà...)"
            aria-label="Tìm kiếm món ăn"
            className="w-full rounded-full border border-[#EAD8C0] bg-[#FFF8EF] py-2.5 pr-9 pl-10 text-sm text-[#38251D] placeholder:text-[#6E5549]/70 focus:border-[#A96535] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa từ khóa"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6E5549] hover:text-[#38251D]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="h-4 w-4 text-[#A96535]" />
          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label="Sắp xếp sản phẩm"
            className="rounded-full border border-[#EAD8C0] bg-[#FFF8EF] px-4 py-2.5 text-xs font-semibold text-[#38251D] focus:border-[#A96535] focus:outline-none"
          >
            <option value="default">Thứ tự mặc định</option>
            <option value="price-asc">Giá: Thấp đến cao</option>
            <option value="price-desc">Giá: Cao đến thấp</option>
            <option value="name-asc">Tên: A → Z</option>
          </select>
        </div>
      </div>

      {/* Category Pills (horizontally scrollable on mobile) */}
      <div
        className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap"
        role="tablist"
        aria-label="Lọc theo danh mục"
      >
        <span className="mr-1 hidden shrink-0 items-center gap-1 text-xs font-medium text-[#6E5549] sm:inline-flex">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Danh mục:
        </span>
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          onClick={() => handleSelectCategory('all')}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
            selectedCategory === 'all'
              ? 'bg-[#38251D] text-[#FFF8EF]'
              : 'border border-[#EAD8C0] bg-white text-[#38251D] hover:border-[#A96535]'
          }`}
        >
          Tất cả ({products.filter((p) => p.isVisible).length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat.slug}
            onClick={() => handleSelectCategory(cat.slug)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedCategory === cat.slug
                ? 'bg-[#38251D] text-[#FFF8EF]'
                : 'border border-[#EAD8C0] bg-white text-[#38251D] hover:border-[#A96535]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-96 animate-pulse rounded-2xl border border-[#EAD8C0] bg-white" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-[#EAD8C0] bg-white p-12 text-center">
          <h2 className="font-display text-xl font-semibold text-[#38251D]">
            Không tìm thấy món ăn phù hợp
          </h2>
          <p className="mt-2 text-sm text-[#6E5549]">
            Thử đổi từ khóa tìm kiếm hoặc chọn lại danh mục “Tất cả”.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              handleSelectCategory('all');
            }}
            className="mt-5 rounded-full bg-[#38251D] px-5 py-2.5 text-xs font-semibold text-[#FFF8EF]"
          >
            Xem toàn bộ thực đơn
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
