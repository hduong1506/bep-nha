import { describe, expect, it } from 'vitest';
import { DEFAULT_PRODUCTS, DEFAULT_RELEASES, DEFAULT_SHOP_SETTINGS } from '../src/data/catalog';
import { formatProductPrice, formatVND, isValidVietnamesePhone, normalizePhone } from '../src/lib/format';

describe('BẾP NHÀ Official Catalog & Brand Rules', () => {
  it('contains exact official shop contact details without invented opening hours or delivery fees', () => {
    expect(DEFAULT_SHOP_SETTINGS.shopName).toBe('BẾP NHÀ');
    expect(DEFAULT_SHOP_SETTINGS.slogan).toBe('Một chút ngọt ngào, một chút thân quen.');
    expect(DEFAULT_SHOP_SETTINGS.phone).toBe('0359478877');
    expect(DEFAULT_SHOP_SETTINGS.address).toContain('Thôn Càng Nộc');
    expect(DEFAULT_SHOP_SETTINGS.openingHours).toBe('');
    expect(DEFAULT_SHOP_SETTINGS.deliverySettings).toBe('');
  });

  it('contains all 10 official products with exact pricing', () => {
    expect(DEFAULT_PRODUCTS).toHaveLength(10);
    const byId = Object.fromEntries(DEFAULT_PRODUCTS.map((p) => [p.id, p]));

    expect(byId['banh-chuoi'].price).toBe(5000);
    expect(byId['banh-goi'].price).toBe(6000);
    expect(byId['banh-ran-ap-chao'].price).toBe(5000);
    expect(byId['banh-khoai'].price).toBe(5000);
    expect(byId['chan-ga-nuong'].price).toBe(15000);
    expect(byId['xien-thit-nuong'].price).toBe(6000);

    // Three quẩy items each have exactly two options: 30.000đ and 50.000đ
    for (const id of ['quay-dui-ga', 'quay-que', 'quay-chuoi-say']) {
      expect(byId[id].variants).toHaveLength(2);
      expect(byId[id].variants.map((v) => v.price)).toEqual([30000, 50000]);
    }

    // Bánh sầu riêng is contact-for-price
    expect(byId['banh-sau-rieng'].isContactForPrice).toBe(true);
    expect(byId['banh-sau-rieng'].price).toBeNull();
    expect(formatProductPrice(byId['banh-sau-rieng'])).toBe('Liên hệ giá');
  });

  it('only publishes verified releases with real URL & SHA-256 and never exposes fake macOS links', () => {
    expect(DEFAULT_RELEASES.android.status).toBe('published');
    expect(DEFAULT_RELEASES.android.downloadUrl).toMatch(/^https:\/\/github\.com\/hduong1506\/bep-nha\/releases\/download\//);
    expect(DEFAULT_RELEASES.android.sha256).toHaveLength(64);
    expect(DEFAULT_RELEASES.macos.status).toBe('preparing');
    expect(DEFAULT_RELEASES.macos.downloadUrl).toBeUndefined();
  });

  it('formats Vietnamese currency and validates Vietnamese phone numbers', () => {
    expect(formatVND(30000)).toBe('30.000đ');
    expect(normalizePhone('+84 359 478 877')).toBe('0359478877');
    expect(isValidVietnamesePhone('0359478877')).toBe(true);
    expect(isValidVietnamesePhone('12345')).toBe(false);
  });
});
