import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showSubtitle = true
}) => {
  const iconSize =
    size === 'sm'
      ? 'h-8 w-8 sm:h-9 sm:w-9'
      : size === 'lg'
        ? 'h-10 w-10 sm:h-12 sm:w-12'
        : 'h-8 w-8 sm:h-10 sm:w-10';
  const titleSize =
    size === 'sm'
      ? 'text-lg sm:text-xl'
      : size === 'lg'
        ? 'text-xl sm:text-2xl'
        : 'text-lg sm:text-[22px]';
  const titleColor = variant === 'light' ? 'text-[#FFF8EF]' : 'text-[#38251D]';
  const subColor = variant === 'light' ? 'text-[#F5DDAA]' : 'text-[#A96535]';

  return (
    <span className="inline-flex shrink-0 items-center gap-2 select-none sm:gap-2.5">
      <img
        src="/brand/logo-mark.png"
        alt=""
        aria-hidden="true"
        className={`${iconSize} shrink-0 rounded-xl object-cover shadow-xs`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display ${titleSize} whitespace-nowrap font-bold tracking-normal ${titleColor}`}
          style={{ fontFeatureSettings: '"kern" 1, "liga" 1' }}
        >
          BẾP NHÀ
        </span>
        {showSubtitle && (
          <span
            className={`mt-0.5 whitespace-nowrap font-sans text-[8.5px] font-semibold tracking-[0.09em] uppercase sm:mt-1 sm:text-[10px] sm:tracking-[0.16em] ${subColor}`}
          >
            Tiệm bánh &amp; đồ ăn vặt
          </span>
        )}
      </span>
    </span>
  );
};
