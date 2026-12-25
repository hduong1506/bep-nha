import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, ShoppingBag, User, UtensilsCrossed } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export const MobileBottomNav: React.FC = () => {
  const { itemCount, openCart } = useCart();
  const { user, isAdmin } = useAuth();

  const itemClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition-colors ${
      isActive ? 'text-[#A96535]' : 'text-[#6E5549]'
    }`;

  return (
    <nav
      aria-label="Điều hướng nhanh di động"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#EAD8C0] bg-[#FFF8EF]/95 backdrop-blur-md pb-safe md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around px-1">
        <NavLink to="/" end className={itemClass}>
          <Home className="h-5 w-5" />
          <span>Trang chủ</span>
        </NavLink>

        <NavLink to="/menu" className={itemClass}>
          <UtensilsCrossed className="h-5 w-5" />
          <span>Thực đơn</span>
        </NavLink>

        <button
          type="button"
          onClick={openCart}
          className="relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold text-[#6E5549] active:scale-95"
          aria-label={`Giỏ hàng (${itemCount} món)`}
        >
          <span className="relative">
            <ShoppingBag className="h-5 w-5 text-[#A96535]" />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E99A69] px-1 text-[10px] font-bold text-[#38251D]">
                {itemCount}
              </span>
            )}
          </span>
          <span>Giỏ hàng</span>
        </button>

        <NavLink to="/order-tracking" className={itemClass}>
          <Search className="h-5 w-5" />
          <span>Tra cứu</span>
        </NavLink>

        <NavLink to={user ? (isAdmin ? '/admin' : '/account') : '/auth'} className={itemClass}>
          <User className="h-5 w-5" />
          <span>{user ? (isAdmin ? 'Quản trị' : 'Tài khoản') : 'Đăng nhập'}</span>
        </NavLink>
      </div>
    </nav>
  );
};
