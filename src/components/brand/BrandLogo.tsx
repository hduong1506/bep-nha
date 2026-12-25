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
  const iconSize = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const titleSize = size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-2xl' : 'text-[22px]';
  const titleColor = variant === 'light' ? 'text-[#FFF8EF]' : 'text-[#38251D]';
  const subColor = variant === 'light' ? 'text-[#F5DDAA]' : 'text-[#A96535]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/brand/logo-mark.svg"
        alt=""
        aria-hidden="true"
        className={`${iconSize} shrink-0 rounded-xl shadow-xs`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display ${titleSize} font-bold tracking-normal ${titleColor}`}
          style={{ fontFeatureSettings: '"kern" 1, "liga" 1' }}
        >
          BẾP NHÀ
        </span>
        {showSubtitle && (
          <span className={`mt-1 font-sans text-[10px] font-semibold tracking-[0.16em] uppercase ${subColor}`}>
            Tiệm bánh &amp; đồ ăn vặt
          </span>
        )}
      </span>
    </span>
  );
};
