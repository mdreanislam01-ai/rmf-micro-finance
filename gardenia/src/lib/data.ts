export type Tier = { minQty: number; maxQty: number | null; price: number; label: string };

export type Product = {
  id: string;
  title: string;
  sku: string;
  category: string;
  image: string;
  moq: number;
  rating: number;
  reviews: number;
  tiers: Tier[];
  badge?: string;
};

export type Category = {
  id: string;
  name: string;
  blurb: string;
  image: string;
  count: number;
  href: string;
};

export const CATEGORIES: Category[] = [
  {
    id: "apparel",
    name: "Apparel",
    blurb: "Dresses, tops & ethnic wear",
    image: "/gardenia/cat-apparel.jpg",
    count: 320,
    href: "/shop?cat=apparel",
  },
  {
    id: "cosmetics",
    name: "Cosmetics",
    blurb: "Makeup, skincare & fragrance",
    image: "/gardenia/cat-cosmetics.jpg",
    count: 248,
    href: "/shop?cat=cosmetics",
  },
  {
    id: "jewelry",
    name: "Jewelry",
    blurb: "Necklaces, earrings & sets",
    image: "/gardenia/cat-jewelry.jpg",
    count: 186,
    href: "/shop?cat=jewelry",
  },
  {
    id: "bags-shoes",
    name: "Bags & Shoes",
    blurb: "Handbags, heels & flats",
    image: "/gardenia/cat-bags.jpg",
    count: 152,
    href: "/shop?cat=bags-shoes",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "p-001",
    title: "Floral Silk Scarf — Blush",
    sku: "GDN-SCF-001",
    category: "Apparel",
    image: "/gardenia/prod-1.jpg",
    moq: 6,
    rating: 4.8,
    reviews: 124,
    badge: "Bestseller",
    tiers: [
      { minQty: 6, maxQty: 49, price: 200, label: "6–49 pcs" },
      { minQty: 50, maxQty: 199, price: 180, label: "50–199 pcs" },
      { minQty: 200, maxQty: null, price: 160, label: "200+ pcs" },
    ],
  },
  {
    id: "p-002",
    title: "Matte Lipstick Set (6 Shades)",
    sku: "GDN-COS-014",
    category: "Cosmetics",
    image: "/gardenia/prod-2.jpg",
    moq: 6,
    rating: 4.9,
    reviews: 208,
    badge: "New In",
    tiers: [
      { minQty: 6, maxQty: 50, price: 320, label: "6–50 pcs" },
      { minQty: 51, maxQty: null, price: 285, label: "51+ pcs" },
    ],
  },
  {
    id: "p-003",
    title: "Pearl Pendant Necklace",
    sku: "GDN-JWL-027",
    category: "Jewelry",
    image: "/gardenia/prod-3.jpg",
    moq: 6,
    rating: 4.7,
    reviews: 96,
    tiers: [
      { minQty: 6, maxQty: 23, price: 450, label: "6–23 pcs" },
      { minQty: 24, maxQty: 99, price: 410, label: "24–99 pcs" },
      { minQty: 100, maxQty: null, price: 375, label: "100+ pcs" },
    ],
  },
  {
    id: "p-004",
    title: "Quilted Crossbody Bag — Rose",
    sku: "GDN-BAG-009",
    category: "Bags & Shoes",
    image: "/gardenia/prod-4.jpg",
    moq: 6,
    rating: 4.8,
    reviews: 151,
    badge: "Trending",
    tiers: [
      { minQty: 6, maxQty: 50, price: 680, label: "6–50 pcs" },
      { minQty: 51, maxQty: null, price: 610, label: "51+ pcs" },
    ],
  },
];

export const PERKS = [
  {
    icon: "🏷️",
    title: "Tiered Bulk Pricing",
    text: "The more you order, the less you pay per piece — transparent volume discounts.",
  },
  {
    icon: "🚚",
    title: "Nationwide Delivery",
    text: "Reliable shipping across all 64 districts with tracked wholesale consignments.",
  },
  {
    icon: "✅",
    title: "Quality Assured",
    text: "Every batch is quality-checked so your store receives only shelf-ready stock.",
  },
  {
    icon: "💬",
    title: "Dedicated B2B Support",
    text: "A personal account manager plus live chat for fast reorders and quotations.",
  },
];

export const STATS = [
  { value: "12K+", label: "Registered Retailers" },
  { value: "900+", label: "Wholesale SKUs" },
  { value: "64", label: "Districts Served" },
  { value: "24h", label: "Dispatch Time" },
];
