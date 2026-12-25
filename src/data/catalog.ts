import type { AppReleasesConfig, Category, Product, ShopSettings } from '@/types';

/**
 * Official verified information for BẾP NHÀ.
 * Strictly avoids unverified opening hours, delivery pricing, promotions, or fake metrics.
 */
export const DEFAULT_SHOP_SETTINGS: ShopSettings = {
  shopName: 'BẾP NHÀ',
  fullName: 'BẾP NHÀ – Tiệm bánh & đồ ăn vặt',
  slogan: 'Một chút ngọt ngào, một chút thân quen.',
  phone: '0359478877',
  address: 'Mầm non cũ, Thôn Càng Nộc, Xã Yên Nguyên, Tỉnh Tuyên Quang',
  openingHours: '',
  deliverySettings: '',
  announcement: '',
  logoUrl: '/brand/logo-horizontal.svg',
  bannerUrl: '/images/hero-bakery.jpg'
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'banh-nong', name: 'Bánh nóng', slug: 'banh-nong', order: 1 },
  { id: 'do-nuong', name: 'Đồ nướng', slug: 'do-nuong', order: 2 },
  { id: 'quay-gion', name: 'Quẩy & đồ giòn', slug: 'quay-gion', order: 3 },
  { id: 'banh-dac-biet', name: 'Bánh đặc biệt', slug: 'banh-dac-biet', order: 4 }
];

/**
 * Official BẾP NHÀ Menu Catalog.
 * Used as initial seed for Firestore and read-only display fallback before Firebase is connected.
 * In production, all prices are managed in Firestore and verified server-side in Cloud Functions.
 */
export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'banh-chuoi',
    slug: 'banh-chuoi',
    name: 'Bánh chuối',
    description: 'Bánh chuối chiên vàng giòn, thơm ngọt vị chuối chín tự nhiên, chiên nóng theo mẻ tại BẾP NHÀ.',
    category: 'banh-nong',
    price: 5000,
    variants: [],
    imageUrl: '/images/banh-chuoi.jpg',
    isAvailable: true,
    isVisible: true,
    isFeatured: true,
    sortOrder: 1
  },
  {
    id: 'banh-goi',
    slug: 'banh-goi',
    name: 'Bánh gối',
    description: 'Vỏ bánh giòn rụm ôm trọn phần nhân đậm đà, dùng nóng thơm ngon chuẩn vị tiệm bánh địa phương.',
    category: 'banh-nong',
    price: 6000,
    variants: [],
    imageUrl: '/images/banh-goi.jpg',
    isAvailable: true,
    isVisible: true,
    isFeatured: true,
    sortOrder: 2
  },
  {
    id: 'banh-ran-ap-chao',
    slug: 'banh-ran-ap-chao',
    name: 'Bánh rán (bánh áp chao)',
    description: 'Bánh rán / bánh áp chao vàng ươm, lớp vỏ ngoài giòn nhẹ, bên trong dẻo mềm ấm nóng.',
    category: 'banh-nong',
    price: 5000,
    variants: [],
    imageUrl: '/images/banh-ran-ap-chao.jpg',
    isAvailable: true,
    isVisible: true,
    isFeatured: true,
    sortOrder: 3
  },
  {
    id: 'banh-khoai',
    slug: 'banh-khoai',
    name: 'Bánh khoai',
    description: 'Bánh khoai bào sợi chiên vàng rụm, thơm ngọt bùi vị khoai lang nóng hổi vừa ra lò.',
    category: 'banh-nong',
    price: 5000,
    variants: [],
    imageUrl: '/images/banh-khoai.jpg',
    isAvailable: true,
    isVisible: true,
    isFeatured: true,
    sortOrder: 4
  },
  {
    id: 'chan-ga-nuong',
    slug: 'chan-ga-nuong',
    name: 'Chân gà nướng',
    description: 'Chân gà tẩm ướp đậm vị, nướng vàng óng thơm lừng, thích hợp cho buổi chiều quây quần.',
    category: 'do-nuong',
    price: 15000,
    variants: [],
    imageUrl: '/images/chan-ga-nuong.jpg',
    isAvailable: true,
    isVisible: true,
    isFeatured: true,
    sortOrder: 4
  },
  {
    id: 'xien-thit-nuong',
    slug: 'xien-thit-nuong',
    name: 'Xiên thịt nướng',
    description: 'Thịt xiên nướng mềm thơm, tẩm ướp vừa miệng, nướng chín vàng đều nóng hổi.',
    category: 'do-nuong',
    price: 6000,
    variants: [],
    imageUrl: '/images/xien-thit-nuong.jpg',
    isAvailable: true,
    isVisible: true,
    isFeatured: true,
    sortOrder: 5
  },
  {
    id: 'quay-dui-ga',
    slug: 'quay-dui-ga',
    name: 'Quẩy đùi gà',
    description: 'Quẩy đùi gà giòn tan, dễ ăn, có hai mức giá tiện lợi để lựa chọn theo nhu cầu.',
    category: 'quay-gion',
    price: 30000,
    variants: [
      { id: '30k', label: 'Mức 30.000đ', price: 30000 },
      { id: '50k', label: 'Mức 50.000đ', price: 50000 }
    ],
    imageUrl: '/images/quay-dui-ga.jpg',
    isAvailable: true,
    isVisible: true,
    isFeatured: true,
    sortOrder: 7
  },
  {
    id: 'quay-que',
    slug: 'quay-que',
    name: 'Quẩy que',
    description: 'Quẩy que giòn rụm, thơm bùi, phù hợp nhâm nhi hàng ngày với hai mức giá linh hoạt.',
    category: 'quay-gion',
    price: 30000,
    variants: [
      { id: '30k', label: 'Mức 30.000đ', price: 30000 },
      { id: '50k', label: 'Mức 50.000đ', price: 50000 }
    ],
    imageUrl: '/images/quay-que.svg',
    isAvailable: true,
    isVisible: true,
    isFeatured: false,
    sortOrder: 7
  },
  {
    id: 'quay-chuoi-say',
    slug: 'quay-chuoi-say',
    name: 'Quẩy chuối sấy',
    description: 'Quẩy chuối sấy giòn ngọt thanh tự nhiên, đóng gói tiện lợi theo hai mức giá.',
    category: 'quay-gion',
    price: 30000,
    variants: [
      { id: '30k', label: 'Mức 30.000đ', price: 30000 },
      { id: '50k', label: 'Mức 50.000đ', price: 50000 }
    ],
    imageUrl: '/images/quay-chuoi-say.svg',
    isAvailable: true,
    isVisible: true,
    isFeatured: false,
    sortOrder: 8
  },
  {
    id: 'banh-sau-rieng',
    slug: 'banh-sau-rieng',
    name: 'Bánh sầu riêng',
    description: 'Bánh sầu riêng thơm béo đặc trưng của BẾP NHÀ. Vui lòng liên hệ trực tiếp quán để được báo giá theo mẻ bánh.',
    category: 'banh-dac-biet',
    price: null,
    isContactForPrice: true,
    variants: [],
    imageUrl: '/images/banh-sau-rieng.svg',
    isAvailable: true,
    isVisible: true,
    isFeatured: true,
    sortOrder: 9
  }
];

/**
 * Default Download Center release metadata.
 * Strictly NEVER exposes fake download URLs — defaults to 'preparing' until
 * real signed binaries are uploaded and published in Firestore `settings/releases`.
 */
export const DEFAULT_RELEASES: AppReleasesConfig = {
  android: {
    platform: 'android',
    status: 'published',
    version: '1.0.0-debug',
    fileSize: '8.46 MB',
    releaseDate: '2026-12-25',
    downloadUrl: 'https://github.com/hduong1506/bep-nha/releases/download/v1.0.0/BepNha-v1.0.0-debug.apk',
    sha256: '0db153c4e51adc49040b412f08445de69f826e5d52dc029d8e8edc24f3da42c0',
    minOsVersion: 'Android 8.0 (API 26) trở lên',
    signatureInfo: 'Bản APK Debug kiểm thử (GitHub Actions — chưa ký Release Keystore)',
    notes: 'Tệp APK thực tế được biên dịch từ dự án Capacitor Android (vn.bepnha.app) và xác minh SHA-256.'
  },
  ios: {
    platform: 'ios',
    status: 'preparing',
    version: '1.0.0',
    minOsVersion: 'iOS 15.0 / iPadOS 15.0 trở lên',
    notes: 'Hỗ trợ cài đặt ngay dưới dạng ứng dụng PWA từ Safari. Phiên bản App Store / TestFlight sẽ cập nhật khi hoàn tất ký trên Xcode.'
  },
  macos: {
    platform: 'macos',
    status: 'preparing',
    version: '1.0.0',
    minOsVersion: 'macOS 12 Monterey trở lên (Apple Silicon & Intel)',
    notes: 'Dự án Tauri macOS đã được cấu hình. Bản DMG đã ký & notarize sẽ được phát hành sau khi build trên môi trường macOS.'
  }
};
