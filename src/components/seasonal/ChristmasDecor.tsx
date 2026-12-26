import React, { useMemo } from 'react';
import { Snowflake, Sparkles } from 'lucide-react';

interface ChristmasDecorProps {
  snowEnabled: boolean;
}

/**
 * Rich, warm-bakery Christmas decoration for BẾP NHÀ:
 * - Top fairy lights garland across the full viewport
 * - Top-left & top-right lush pine boughs with swaying red/gold baubles & berries
 * - Bottom-left Christmas pine tree & gift boxes + Bottom-right holiday pine & bauble cluster
 * - Delicate falling snowflakes (dots + 6-point crystals), toggleable via Navbar button
 */
export const ChristmasDecor: React.FC<ChristmasDecorProps> = ({ snowEnabled }) => {
  const flakes = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        left: `${(i * 3.4 + (i % 5) * 1.1) % 98}%`,
        size: i % 3 === 0 ? 12 + (i % 3) * 3 : 5 + (i % 4) * 2,
        isCrystal: i % 3 === 0,
        duration: `${10 + (i % 7) * 2}s`,
        delay: `${-(i * 1.1) % 15}s`,
        opacity: 0.45 + (i % 4) * 0.14
      })),
    []
  );

  const bulbs = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        cx: 40 + i * 80,
        cy: i % 2 === 0 ? 20 : 28,
        color: i % 3 === 0 ? '#E5534B' : i % 3 === 1 ? '#F5C451' : '#3E8E63',
        delay: `${(i % 4) * 0.45}s`
      })),
    []
  );

  if (!snowEnabled) return null;

  return (
    <>
      {/* TOP FAIRY LIGHTS STRING (Full width under header on tablet/desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-[102px] right-0 left-0 z-30 hidden overflow-hidden opacity-90 sm:block"
      >
        <svg viewBox="0 0 1440 44" preserveAspectRatio="none" className="h-9 w-full">
          <path
            d="M0 6 Q 120 34 240 12 T 480 14 T 720 12 T 960 14 T 1200 12 T 1440 16"
            fill="none"
            stroke="#38251D"
            strokeOpacity="0.35"
            strokeWidth="1.8"
          />
          {bulbs.map((b) => (
            <g key={b.id} className="bepnha-twinkle" style={{ animationDelay: b.delay }}>
              <circle cx={b.cx} cy={b.cy} r="7.5" fill={b.color} fillOpacity="0.22" />
              <circle cx={b.cx} cy={b.cy} r="4" fill={b.color} />
              <rect x={b.cx - 1.5} y={b.cy - 6} width="3" height="3" rx="0.6" fill="#38251D" fillOpacity="0.7" />
            </g>
          ))}
        </svg>
      </div>

      {/* TOP-LEFT CORNER: Lush Pine Bough + Swaying Red & Gold Baubles */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-[96px] left-0 z-20 hidden w-44 md:block lg:w-56"
      >
        <svg viewBox="0 0 220 240" fill="none" className="w-full drop-shadow-sm">
          {/* Pine needles spray */}
          <path d="M-8 10 C 42 8, 95 22, 152 44" stroke="#1F4D36" strokeWidth="5" strokeLinecap="round" />
          <path d="M12 14 C 30 34, 42 54, 48 80" stroke="#2D6A4A" strokeWidth="4" strokeLinecap="round" />
          <path d="M40 18 C 66 42, 82 62, 92 88" stroke="#1F4D36" strokeWidth="4" strokeLinecap="round" />
          <path d="M74 26 C 106 38, 128 54, 144 74" stroke="#2D6A4A" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M0 32 C 26 62, 34 94, 28 134" stroke="#1F4D36" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M4 52 C 36 74, 52 96, 62 124" stroke="#2D6A4A" strokeWidth="3.5" strokeLinecap="round" />
          {/* Holly leaves */}
          <ellipse cx="26" cy="24" rx="18" ry="8" transform="rotate(24 26 24)" fill="#2E6F4E" />
          <ellipse cx="58" cy="22" rx="18" ry="7" transform="rotate(-12 58 22)" fill="#1D4D35" />
          <ellipse cx="20" cy="54" rx="16" ry="7" transform="rotate(62 20 54)" fill="#245C40" />
          {/* Holly berries */}
          <circle cx="34" cy="30" r="5" fill="#C43731" />
          <circle cx="44" cy="35" r="4.5" fill="#B22A24" />
          <circle cx="36" cy="40" r="4.5" fill="#D9453E" />

          {/* Hanging Red Bauble */}
          <g className="bepnha-sway" style={{ transformOrigin: '64px 36px' }}>
            <line x1="64" y1="36" x2="64" y2="112" stroke="#D99B38" strokeWidth="1.6" />
            <rect x="58" y="108" width="12" height="7" rx="2" fill="#D99B38" />
            <circle cx="64" cy="134" r="21" fill="#C43731" />
            <circle cx="57" cy="127" r="6" fill="#FFFFFF" fillOpacity="0.28" />
            <path d="M45 138 Q 64 148 83 138" stroke="#F5DDAA" strokeWidth="2" fill="none" />
          </g>

          {/* Hanging Gold Star Bauble */}
          <g className="bepnha-sway" style={{ transformOrigin: '116px 40px', animationDelay: '0.8s' }}>
            <line x1="116" y1="40" x2="116" y2="92" stroke="#D99B38" strokeWidth="1.5" />
            <circle cx="116" cy="108" r="15" fill="#E3A845" />
            <circle cx="111" cy="103" r="4.5" fill="#FFF8EF" fillOpacity="0.45" />
          </g>

          {/* Tiny Hanging Star */}
          <g className="bepnha-sway" style={{ transformOrigin: '24px 86px', animationDelay: '1.4s' }}>
            <line x1="24" y1="86" x2="24" y2="152" stroke="#D99B38" strokeWidth="1.2" />
            <path
              d="M24 150 L27 159 L36 162 L27 165 L24 174 L21 165 L12 162 L21 159 Z"
              fill="#E99A69"
            />
          </g>
        </svg>
      </div>

      {/* TOP-RIGHT CORNER: Mirrored Lush Pine Bough + Swaying Baubles */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-[96px] right-0 z-20 hidden w-44 md:block lg:w-56"
      >
        <svg viewBox="0 0 220 240" fill="none" className="w-full -scale-x-100 drop-shadow-sm">
          <path d="M-8 10 C 42 8, 95 22, 152 44" stroke="#1F4D36" strokeWidth="5" strokeLinecap="round" />
          <path d="M12 14 C 30 34, 42 54, 48 80" stroke="#2D6A4A" strokeWidth="4" strokeLinecap="round" />
          <path d="M40 18 C 66 42, 82 62, 92 88" stroke="#1F4D36" strokeWidth="4" strokeLinecap="round" />
          <path d="M74 26 C 106 38, 128 54, 144 74" stroke="#2D6A4A" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M0 32 C 26 62, 34 94, 28 134" stroke="#1F4D36" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M4 52 C 36 74, 52 96, 62 124" stroke="#2D6A4A" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="26" cy="24" rx="18" ry="8" transform="rotate(24 26 24)" fill="#2E6F4E" />
          <ellipse cx="58" cy="22" rx="18" ry="7" transform="rotate(-12 58 22)" fill="#1D4D35" />
          <ellipse cx="20" cy="54" rx="16" ry="7" transform="rotate(62 20 54)" fill="#245C40" />
          <circle cx="34" cy="30" r="5" fill="#C43731" />
          <circle cx="44" cy="35" r="4.5" fill="#B22A24" />
          <circle cx="36" cy="40" r="4.5" fill="#D9453E" />

          <g className="bepnha-sway" style={{ transformOrigin: '64px 36px', animationDelay: '0.4s' }}>
            <line x1="64" y1="36" x2="64" y2="112" stroke="#D99B38" strokeWidth="1.6" />
            <rect x="58" y="108" width="12" height="7" rx="2" fill="#D99B38" />
            <circle cx="64" cy="134" r="21" fill="#E3A845" />
            <circle cx="57" cy="127" r="6" fill="#FFFFFF" fillOpacity="0.35" />
            <path d="M45 138 Q 64 148 83 138" stroke="#38251D" strokeOpacity="0.35" strokeWidth="2" fill="none" />
          </g>

          <g className="bepnha-sway" style={{ transformOrigin: '116px 40px', animationDelay: '1.1s' }}>
            <line x1="116" y1="40" x2="116" y2="92" stroke="#D99B38" strokeWidth="1.5" />
            <circle cx="116" cy="108" r="15" fill="#C43731" />
            <circle cx="111" cy="103" r="4.5" fill="#FFF8EF" fillOpacity="0.35" />
          </g>

          <g className="bepnha-sway" style={{ transformOrigin: '24px 86px', animationDelay: '1.7s' }}>
            <line x1="24" y1="86" x2="24" y2="152" stroke="#D99B38" strokeWidth="1.2" />
            <path
              d="M24 150 L27 159 L36 162 L27 165 L24 174 L21 165 L12 162 L21 159 Z"
              fill="#F5DDAA"
            />
          </g>
        </svg>
      </div>

      {/* BOTTOM-LEFT CORNER: Cozy Christmas Pine Tree + Wrapped Gift Boxes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-2 left-2 z-20 hidden w-40 lg:block xl:w-48"
      >
        <svg viewBox="0 0 200 220" fill="none" className="w-full drop-shadow-md">
          {/* Pine tree layers */}
          <polygon points="78,24 38,94 118,94" fill="#2B6748" />
          <polygon points="78,56 28,136 128,136" fill="#21553A" />
          <polygon points="78,94 18,180 138,180" fill="#19422D" />
          {/* Trunk */}
          <rect x="66" y="180" width="24" height="24" rx="4" fill="#6D4126" />
          {/* Golden Star Topper */}
          <path
            d="M78 6 L83 18 L96 20 L86 28 L89 40 L78 33 L67 40 L70 28 L60 20 L73 18 Z"
            fill="#F5C451"
            className="bepnha-twinkle"
          />
          {/* Ornaments on tree */}
          <circle cx="66" cy="76" r="5" fill="#E5534B" />
          <circle cx="92" cy="86" r="4.5" fill="#F5DDAA" />
          <circle cx="56" cy="118" r="5.5" fill="#F5C451" />
          <circle cx="96" cy="122" r="5" fill="#E5534B" />
          <circle cx="76" cy="144" r="5" fill="#F5DDAA" />
          <circle cx="48" cy="160" r="5.5" fill="#E5534B" />
          <circle cx="106" cy="162" r="5" fill="#F5C451" />
          {/* Gift Box 1 (Red & Gold) */}
          <rect x="108" y="168" width="42" height="36" rx="5" fill="#C43731" />
          <rect x="126" y="168" width="6" height="36" fill="#F5DDAA" />
          <rect x="108" y="182" width="42" height="6" fill="#F5DDAA" />
          <path d="M129 168 C122 158, 114 162, 122 168 M129 168 C136 158, 144 162, 136 168" stroke="#F5DDAA" strokeWidth="2.5" strokeLinecap="round" />
          {/* Gift Box 2 (Butter & Caramel) */}
          <rect x="142" y="180" width="32" height="24" rx="4" fill="#F5DDAA" />
          <rect x="155" y="180" width="5" height="24" fill="#A96535" />
          <rect x="142" y="190" width="32" height="4" fill="#A96535" />
        </svg>
      </div>

      {/* BOTTOM-RIGHT CORNER: Festive Christmas Wreath & Warm Snowman/Gifts Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-3 bottom-3 z-20 hidden w-36 lg:block xl:w-44"
      >
        <svg viewBox="0 0 180 180" fill="none" className="w-full drop-shadow-md">
          {/* Wreath base */}
          <circle cx="94" cy="96" r="54" stroke="#1E4D36" strokeWidth="20" />
          <circle cx="94" cy="96" r="54" stroke="#2E6F4E" strokeWidth="12" strokeDasharray="16 10" />
          {/* Golden ribbon */}
          <circle cx="94" cy="96" r="54" stroke="#F5C451" strokeWidth="2.5" strokeDasharray="8 22" />
          {/* Top Red Bow */}
          <path d="M94 44 L72 28 C64 36, 68 50, 82 48 Z" fill="#C43731" />
          <path d="M94 44 L116 28 C124 36, 120 50, 106 48 Z" fill="#C43731" />
          <path d="M90 48 L78 72 L88 68 Z" fill="#A82822" />
          <path d="M98 48 L110 72 L100 68 Z" fill="#A82822" />
          <circle cx="94" cy="45" r="7" fill="#E5534B" />
          {/* Berries & Gold dots around wreath */}
          <circle cx="48" cy="84" r="4.5" fill="#E5534B" />
          <circle cx="54" cy="128" r="5" fill="#F5C451" />
          <circle cx="94" cy="148" r="5" fill="#E5534B" />
          <circle cx="136" cy="126" r="4.5" fill="#F5DDAA" />
          <circle cx="140" cy="82" r="5" fill="#E5534B" />
          {/* Center Greeting */}
          <text
            x="94"
            y="95"
            textAnchor="middle"
            fontFamily="'Playfair Display', Georgia, serif"
            fontSize="13"
            fontWeight="700"
            fill="#A96535"
          >
            Noel
          </text>
          <text
            x="94"
            y="112"
            textAnchor="middle"
            fontFamily="'Be Vietnam Pro', sans-serif"
            fontSize="9"
            fontWeight="700"
            letterSpacing="1.5"
            fill="#38251D"
          >
            BẾP NHÀ
          </text>
        </svg>
      </div>

      {/* FALLING SNOWFLAKES (Mix of soft dots & 6-point crystal stars) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden motion-reduce:hidden"
      >
        {flakes.map((flake) =>
          flake.isCrystal ? (
            <span
              key={flake.id}
              className="bepnha-snowflake-crystal"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
                opacity: flake.opacity
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-full w-full text-[#E99A69]/75 dark:text-[#FFF8EF]/80">
                <path
                  d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          ) : (
            <span
              key={flake.id}
              className="bepnha-snowflake"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
                opacity: flake.opacity
              }}
            />
          )
        )}
      </div>
    </>
  );
};

export const ChristmasRibbon: React.FC = () => (
  <div className="keep-dark-cocoa border-b border-[#2E5D46]/40 bg-[#1D3E2E] px-3 py-1.5 text-center text-[11px] font-medium text-[#FFF8EF]">
    <div className="mx-auto flex max-w-7xl items-center justify-center gap-1.5">
      <Snowflake className="h-3.5 w-3.5 shrink-0 text-[#F5DDAA]" />
      <span className="truncate">
        Giáng sinh an lành cùng <strong className="text-[#F5DDAA]">BẾP NHÀ</strong>
        <span className="hidden sm:inline"> — Ấm áp hương vị bánh nóng mùa đông.</span>
      </span>
      <Sparkles className="hidden h-3.5 w-3.5 shrink-0 text-[#E99A69] sm:inline" />
    </div>
  </div>
);
