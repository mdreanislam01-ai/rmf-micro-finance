import type { Lang } from "./i18n";

export type Tier = {
  minQty: number;
  maxQty: number | null;
  price: number;
  label: { bn: string; en: string };
};

export type Product = {
  id: string;
  title: { bn: string; en: string };
  sku: string;
  category: { bn: string; en: string };
  categoryId: string;
  image: string;
  moq: number;
  rating: number;
  reviews: number;
  tiers: Tier[];
  badge?: { bn: string; en: string };
};

export type Category = {
  id: string;
  name: { bn: string; en: string };
  blurb: { bn: string; en: string };
  image: string;
  count: number;
  href: string;
};

export const CATEGORIES: Category[] = [
  {
    id: "apparel",
    name: { bn: "পোশাক", en: "Apparel" },
    blurb: { bn: "ড্রেস, টপস ও এথনিক পোশাক", en: "Dresses, tops & ethnic wear" },
    image: "/gardenia/cat-apparel.jpg",
    count: 320,
    href: "/shop?cat=apparel",
  },
  {
    id: "cosmetics",
    name: { bn: "প্রসাধনী", en: "Cosmetics" },
    blurb: { bn: "মেকআপ, স্কিনকেয়ার ও পারফিউম", en: "Makeup, skincare & fragrance" },
    image: "/gardenia/cat-cosmetics.jpg",
    count: 248,
    href: "/shop?cat=cosmetics",
  },
  {
    id: "jewelry",
    name: { bn: "গহনা", en: "Jewelry" },
    blurb: { bn: "নেকলেস, কানের দুল ও সেট", en: "Necklaces, earrings & sets" },
    image: "/gardenia/cat-jewelry.jpg",
    count: 186,
    href: "/shop?cat=jewelry",
  },
  {
    id: "bags-shoes",
    name: { bn: "ব্যাগ ও জুতা", en: "Bags & Shoes" },
    blurb: { bn: "হ্যান্ডব্যাগ, হিল ও ফ্ল্যাট", en: "Handbags, heels & flats" },
    image: "/gardenia/cat-bags.jpg",
    count: 152,
    href: "/shop?cat=bags-shoes",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "p-001",
    title: { bn: "ফ্লোরাল সিল্ক স্কার্ফ — ব্লাশ", en: "Floral Silk Scarf — Blush" },
    sku: "GDN-SCF-001",
    category: { bn: "পোশাক", en: "Apparel" },
    categoryId: "apparel",
    image: "/gardenia/prod-1.jpg",
    moq: 6,
    rating: 4.8,
    reviews: 124,
    badge: { bn: "বেস্টসেলার", en: "Bestseller" },
    tiers: [
      { minQty: 6, maxQty: 49, price: 200, label: { bn: "৬–৪৯ পিস", en: "6–49 pcs" } },
      { minQty: 50, maxQty: 199, price: 180, label: { bn: "৫০–১৯৯ পিস", en: "50–199 pcs" } },
      { minQty: 200, maxQty: null, price: 160, label: { bn: "২০০+ পিস", en: "200+ pcs" } },
    ],
  },
  {
    id: "p-002",
    title: { bn: "ম্যাট লিপস্টিক সেট (৬ শেড)", en: "Matte Lipstick Set (6 Shades)" },
    sku: "GDN-COS-014",
    category: { bn: "প্রসাধনী", en: "Cosmetics" },
    categoryId: "cosmetics",
    image: "/gardenia/prod-2.jpg",
    moq: 6,
    rating: 4.9,
    reviews: 208,
    badge: { bn: "নতুন", en: "New In" },
    tiers: [
      { minQty: 6, maxQty: 50, price: 320, label: { bn: "৬–৫০ পিস", en: "6–50 pcs" } },
      { minQty: 51, maxQty: null, price: 285, label: { bn: "৫১+ পিস", en: "51+ pcs" } },
    ],
  },
  {
    id: "p-003",
    title: { bn: "পার্ল পেন্ডেন্ট নেকলেস", en: "Pearl Pendant Necklace" },
    sku: "GDN-JWL-027",
    category: { bn: "গহনা", en: "Jewelry" },
    categoryId: "jewelry",
    image: "/gardenia/prod-3.jpg",
    moq: 6,
    rating: 4.7,
    reviews: 96,
    tiers: [
      { minQty: 6, maxQty: 23, price: 450, label: { bn: "৬–২৩ পিস", en: "6–23 pcs" } },
      { minQty: 24, maxQty: 99, price: 410, label: { bn: "২৪–৯৯ পিস", en: "24–99 pcs" } },
      { minQty: 100, maxQty: null, price: 375, label: { bn: "১০০+ পিস", en: "100+ pcs" } },
    ],
  },
  {
    id: "p-004",
    title: { bn: "কুইল্টেড ক্রসবডি ব্যাগ — রোজ", en: "Quilted Crossbody Bag — Rose" },
    sku: "GDN-BAG-009",
    category: { bn: "ব্যাগ ও জুতা", en: "Bags & Shoes" },
    categoryId: "bags-shoes",
    image: "/gardenia/prod-4.jpg",
    moq: 6,
    rating: 4.8,
    reviews: 151,
    badge: { bn: "ট্রেন্ডিং", en: "Trending" },
    tiers: [
      { minQty: 6, maxQty: 50, price: 680, label: { bn: "৬–৫০ পিস", en: "6–50 pcs" } },
      { minQty: 51, maxQty: null, price: 610, label: { bn: "৫১+ পিস", en: "51+ pcs" } },
    ],
  },
];

export const PERKS = [
  { icon: "🏷️", titleKey: "perks.tieredTitle", textKey: "perks.tieredText" },
  { icon: "🚚", titleKey: "perks.shipTitle", textKey: "perks.shipText" },
  { icon: "✅", titleKey: "perks.qualityTitle", textKey: "perks.qualityText" },
  { icon: "💬", titleKey: "perks.supportTitle", textKey: "perks.supportText" },
];

export const STATS = [
  { value: "12K+", labelKey: "stats.retailers" },
  { value: "900+", labelKey: "stats.skus" },
  { value: "64", labelKey: "stats.districts" },
  { value: "24h", labelKey: "stats.dispatch" },
];
