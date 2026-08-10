"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

export type Lang = "bn" | "en";

type Dict = Record<string, { bn: string; en: string }>;

// ── All UI strings (Bengali default, English option) ──────────────────────
export const STRINGS: Dict = {
  // Header
  "nav.home": { bn: "হোম", en: "Home" },
  "nav.shop": { bn: "শপ", en: "Shop" },
  "nav.categories": { bn: "ক্যাটাগরি", en: "Categories" },
  "nav.policy": { bn: "পাইকারি নীতিমালা", en: "Wholesale Policy" },
  "nav.contact": { bn: "যোগাযোগ", en: "Contact" },
  "announce.freeShip": { bn: "২০,০০০ টাকার বেশি পাইকারি অর্ডারে ফ্রি ডেলিভারি", en: "Free delivery on wholesale orders over ৳20,000" },
  "announce.register": { bn: "B2B পার্টনার হিসেবে রেজিস্টার করুন ও বিশেষ ছাড় পান", en: "Register as a B2B partner for exclusive discounts" },
  "search.placeholder": { bn: "প্রোডাক্ট, SKU বা ক্যাটাগরি খুঁজুন…", en: "Search products, SKUs or categories…" },
  "search.btn": { bn: "খুঁজুন", en: "Search" },
  "b2b.login": { bn: "B2B লগইন / রেজিস্টার", en: "B2B Login / Register" },
  "b2b.portal": { bn: "B2B পাইকারি পোর্টাল", en: "B2B Wholesale Portal" },

  // Hero
  "hero.eyebrow": { bn: "বাংলাদেশের B2B পাইকারি মার্কেটপ্লেস", en: "Bangladesh's B2B Wholesale Marketplace" },
  "hero.title1": { bn: "প্রিমিয়াম নারী পণ্যের সমাহার", en: "Premium Ladies Collection at" },
  "hero.title2": { bn: "পাইকারি দামে", en: "Wholesale Prices" },
  "hero.sub": { bn: "পোশাক, প্রসাধনী, গহনা, ব্যাগ ও জুতায় বিশেষ বাল্ক ছাড় পেতে B2B পার্টনার হিসেবে রেজিস্টার করুন — স্বচ্ছ টায়ার্ড মূল্য ও দেশব্যাপী ডেলিভারি সহ।", en: "Register as a B2B partner for exclusive bulk discounts on apparel, cosmetics, jewelry, bags & shoes — with transparent tiered pricing and nationwide delivery." },
  "hero.cta": { bn: "পাইকারি অ্যাকাউন্টের জন্য আবেদন করুন", en: "Apply for Wholesale Account" },
  "hero.browse": { bn: "ক্যাটালগ দেখুন", en: "Browse Catalog" },
  "hero.verified": { bn: "যাচাইকৃত বিক্রেতা", en: "Verified Resellers" },
  "hero.moq": { bn: "MOQ মাত্র ৬ পিস", en: "MOQ from 6 pcs" },
  "hero.secure": { bn: "নিরাপদ B2B পোর্টাল", en: "Secure B2B Portal" },
  "hero.bulkPrice": { bn: "বাল্ক মূল্য", en: "Bulk Price" },
  "hero.scarves": { bn: "৫০+ পিস · স্কার্ফ", en: "50+ pcs · Scarves" },
  "hero.moqBadge": { bn: "MOQ ৬ পিস", en: "MOQ 6 Pcs" },
  "hero.startSmall": { bn: "অল্পে শুরু করুন, দ্রুত বড় হোন", en: "Start small, scale fast" },

  // Categories
  "cat.eyebrow": { bn: "ক্যাটাগরি অনুযায়ী কিনুন", en: "Shop by Category" },
  "cat.title": { bn: "পাইকারি ক্রেতাদের জন্য বাছাইকৃত", en: "Curated for Bulk Buyers" },
  "cat.sub": { bn: "চারটি বাছাইকৃত পাইকারি ক্যাটাগরি — নারী ফ্যাশন স্টোরের যা যা দরকার, সব এক জায়গায়।", en: "Four hand-picked wholesale categories — everything a ladies' fashion store needs, all in one place." },
  "cat.items": { bn: "টি আইটেম", en: "items" },

  // Products
  "prod.eyebrow": { bn: "ফিচার্ড পাইকারি পণ্য", en: "Featured Wholesale" },
  "prod.title": { bn: "জনপ্রিয় বাল্ক প্রোডাক্ট", en: "Trending Bulk Products" },
  "prod.sub": { bn: "স্পষ্ট MOQ ও ভলিউম মূল্যসহ বেস্টসেলার প্রোডাক্ট — বেশি পরিমাণে যোগ করলেই প্রতি পিসে কম দাম।", en: "Hand-picked bestsellers with clear MOQs and volume pricing — add multiples to instantly unlock lower per-piece rates." },
  "prod.viewAll": { bn: "সব প্রোডাক্ট দেখুন", en: "View all products" },
  "prod.moq": { bn: "MOQ", en: "MOQ" },
  "prod.pcs": { bn: "পিস", en: "Pcs" },
  "prod.sku": { bn: "SKU:", en: "SKU:" },
  "prod.tiered": { bn: "টায়ার্ড পাইকারি মূল্য", en: "Tiered Wholesale Pricing" },
  "prod.perPc": { bn: "/পিস", en: "/pc" },
  "prod.from": { bn: "শুরু", en: "From" },
  "prod.quickAdd": { bn: "দ্রুত কার্টে যোগ করুন", en: "Quick Add" },
  "prod.added": { bn: "যোগ হয়েছে", en: "Added" },

  // Cart
  "cart.title": { bn: "পাইকারি কার্ট", en: "Wholesale Cart" },
  "cart.pieces": { bn: "পিস অর্ডারে আছে", en: "pieces in cart" },
  "cart.empty": { bn: "আপনার কার্ট খালি", en: "Your cart is empty" },
  "cart.emptySub": { bn: "বাল্ক কোটেশন পেতে পাইকারি প্রোডাক্ট কার্টে যোগ করুন।", en: "Add wholesale products to request a bulk quotation." },
  "cart.continue": { bn: "ব্রাউজ চালিয়ে যান", en: "Continue browsing" },
  "cart.subtotal": { bn: "অনুমানিত সাবটোটাল", en: "Estimated subtotal" },
  "cart.notice": { bn: "💡 আপনার B2B অ্যাকাউন্ট যাচাইয়ের পর চূড়ান্ত পাইকারি মূল্য ও শিপিং নিশ্চিত করা হবে।", en: "💡 Final wholesale pricing and shipping are confirmed after your B2B account is verified." },
  "cart.checkout": { bn: "পাইকারি চেকআউটে এগিয়ে যান", en: "Proceed to Wholesale Checkout" },
  "cart.clear": { bn: "কার্ট খালি করুন", en: "Clear cart" },

  // Perks
  "perks.tieredTitle": { bn: "টায়ার্ড বাল্ক মূল্য", en: "Tiered Bulk Pricing" },
  "perks.tieredText": { bn: "যত বেশি অর্ডার, প্রতি পিসে তত কম দাম — স্বচ্ছ ভলিউম ছাড়।", en: "The more you order, the less you pay per piece — transparent volume discounts." },
  "perks.shipTitle": { bn: "দেশব্যাপী ডেলিভারি", en: "Nationwide Delivery" },
  "perks.shipText": { bn: "৬৪ জেলায় ট্র্যাকযোগে নির্ভরযোগ্য পাইকারি কনসাইনমেন্ট পাঠানো হয়।", en: "Reliable shipping across all 64 districts with tracked wholesale consignments." },
  "perks.qualityTitle": { bn: "গুণগত মান নিশ্চিত", en: "Quality Assured" },
  "perks.qualityText": { bn: "প্রতিটি ব্যাচ যাচাই করা হয়, যাতে শেলফ-রেডি স্টক পান।", en: "Every batch is quality-checked so your store receives only shelf-ready stock." },
  "perks.supportTitle": { bn: "নিবেদিত B2B সাপোর্ট", en: "Dedicated B2B Support" },
  "perks.supportText": { bn: "দ্রুত রিঅর্ডার ও কোটেশনের জন্য ব্যক্তিগত অ্যাকাউন্ট ম্যানেজার ও লাইভ চ্যাট।", en: "A personal account manager plus live chat for fast reorders and quotations." },
  "stats.retailers": { bn: "নিবন্ধিত খুচরা বিক্রেতা", en: "Registered Retailers" },
  "stats.skus": { bn: "পাইকারি SKU", en: "Wholesale SKUs" },
  "stats.districts": { bn: "জেলায় ডেলিভারি", en: "Districts Served" },
  "stats.dispatch": { bn: "ডিসপ্যাচ সময়", en: "Dispatch Time" },

  // How it works
  "how.eyebrow": { bn: "কীভাবে কাজ করে", en: "How It Works" },
  "how.title": { bn: "৪টি সহজ ধাপে পাইকারি কেনাকাটা", en: "Buying Wholesale in 4 Easy Steps" },
  "how.sub": { bn: "আবেদন থেকে ডেলিভারি পর্যন্ত — Gardenia বাংলাদেশের খুচরা বিক্রেতাদের জন্য বাল্ক সোর্সিং সহজ, স্বচ্ছ ও নির্ভরযোগ্য করে।", en: "From application to doorstep delivery — Gardenia makes bulk sourcing simple, transparent and reliable for retailers across Bangladesh." },
  "how.s1t": { bn: "B2B অ্যাকাউন্টের জন্য আবেদন", en: "Apply for a B2B Account" },
  "how.s1d": { bn: "ট্রেড লাইসেন্স ও স্টোরের তথ্য দিয়ে রেজিস্টার করুন। সাধারণত ২৪ ঘণ্টার মধ্যে যাচাই সম্পন্ন হয়।", en: "Register your business with your trade license and store details. Verification typically takes under 24 hours." },
  "how.s2t": { bn: "ব্রাউজ করুন ও কার্টে যোগ করুন", en: "Browse & Add to Cart" },
  "how.s2d": { bn: "পাইকারি মূল্য ও MOQ দেখে বাল্ক পরিমাণ যোগ করলেই প্রতি পিসে আপনার টায়ার্ড রেট দেখতে পাবেন।", en: "Explore wholesale pricing and MOQs. Add bulk quantities to instantly see your tiered rate per piece." },
  "how.s3t": { bn: "কোটেশন ও পেমেন্ট", en: "Get Quotation & Pay" },
  "how.s3d": { bn: "শিপিংসহ নিশ্চিত পাইকারি কোটেশন পান, তারপর বিকাশ, নগদ, ব্যাংক বা কার্ডে নিরাপদে পেমেন্ট করুন।", en: "Receive a confirmed wholesale quotation with shipping, then pay securely through bKash, Nagad, bank or card." },
  "how.s4t": { bn: "দ্রুত দেশব্যাপী ডেলিভারি", en: "Fast Nationwide Delivery" },
  "how.s4d": { bn: "আপনার কনসাইনমেন্ট যাচাই, প্যাক ও ২৪ ঘণ্টার মধ্যে আপনার ঠিকানায় পাঠানো হয়।", en: "Your consignment is quality-checked, packed and dispatched within 24 hours to your doorstep." },

  // Testimonials
  "rev.eyebrow": { bn: "খুচরা বিক্রেতাদের আস্থা", en: "Trusted by Retailers" },
  "rev.title": { bn: "আমাদের B2B পার্টনাররা যা বলেন", en: "What Our B2B Partners Say" },
  "rev.1": { bn: "Gardenia-র টায়ার্ড মূল্য ও মানের সামঞ্জস্য আমার প্রধান সাপ্লায়ার বানিয়েছে। অর্ডার সবসময় সময়মতো আসে।", en: "Gardenia's tiered pricing and consistent quality have made them my primary supplier. Orders arrive on time, every time." },
  "rev.2": { bn: "মাত্র ৬ পিসের MOQ আমাকে ঝুঁকি ছাড়া নতুন প্রসাধনী টেস্ট করতে দেয়। আমার মুনাফা আগের চেয়ে অনেক ভালো।", en: "The MOQ of just 6 pieces lets me test new cosmetics without risk. My margins have never looked better." },
  "rev.3": { bn: "ওদের B2B পোর্টাল ব্যবহার করা খুব সহজ, আর সাপোর্ট টিম মিনিটের মধ্যে উত্তর দেয়। খুচরা বিক্রেতাদের জন্য সুপারিশ করি।", en: "Their B2B portal is so easy to use, and the support team responds within minutes. Highly recommended for retailers." },

  // CTA
  "cta.eyebrow": { bn: "B2B পার্টনার হোন", en: "Become a B2B Partner" },
  "cta.title": { bn: "আপনার স্টোরে প্রিমিয়াম নারী পণ্য সাজাতে প্রস্তুত?", en: "Ready to stock your store with premium ladies' items?" },
  "cta.sub": { bn: "আজই আবেদন করুন এবং বিশেষ পাইকারি মূল্য, মাত্র ৬ পিসের নমনীয় MOQ ও আপনার ব্যবসার জন্য নিবেদিত অ্যাকাউন্ট ম্যানেজার পান।", en: "Apply today and unlock exclusive wholesale pricing, flexible MOQs starting at just 6 pieces, and a dedicated account manager for your business." },
  "cta.btn": { bn: "পাইকারি অ্যাকাউন্টের জন্য আবেদন করুন", en: "Apply for Wholesale Account" },
  "cta.policy": { bn: "পাইকারি নীতিমালা পড়ুন", en: "Read Wholesale Policy" },

  // Footer
  "footer.newsTitle": { bn: "B2B নিউজলেটারে যুক্ত হোন", en: "Join our B2B newsletter" },
  "footer.newsSub": { bn: "নতুন পণ্য, রিস্টক ও বিশেষ পাইকারি অফার — সরাসরি আপনার ইনবক্সে।", en: "New arrivals, restock alerts and exclusive wholesale offers — straight to your inbox." },
  "footer.email": { bn: "আপনার ব্যবসায়িক ইমেইল", en: "your@business.com" },
  "footer.subscribe": { bn: "সাবস্ক্রাইব", en: "Subscribe" },
  "footer.about": { bn: "Gardenia বাংলাদেশের একটি B2B পাইকারি মার্কেটপ্লেস — পোশাক, প্রসাধনী, গহনা, ব্যাগ ও জুতার জন্য।", en: "Gardenia is Bangladesh's B2B wholesale marketplace for premium women's fashion, cosmetics, jewelry, bags and shoes." },
  "footer.aboutShort": { bn: "পোশাক, প্রসাধনী, গহনা, ব্যাগ ও জুতার পাইকারি মার্কেটপ্লেস।", en: "Gardenia is Bangladesh's B2B wholesale marketplace for premium women's fashion, cosmetics, jewelry, bags and shoes — built for retailers who demand quality and value." },
  "footer.company": { bn: "প্রতিষ্ঠান", en: "Company" },
  "footer.shop": { bn: "শপ", en: "Shop" },
  "footer.support": { bn: "সহায়তা", en: "Support" },
  "footer.allProducts": { bn: "সব প্রোডাক্ট", en: "All Products" },
  "footer.aboutUs": { bn: "আমাদের সম্পর্কে", en: "About Us" },
  "footer.shippingReturns": { bn: "শিপিং ও রিটার্ন", en: "Shipping & Returns" },
  "footer.contact": { bn: "যোগাযোগ", en: "Contact" },
  "footer.login": { bn: "B2B লগইন / রেজিস্টার", en: "B2B Login / Register" },
  "footer.track": { bn: "অর্ডার ট্র্যাক করুন", en: "Track Order" },
  "footer.faq": { bn: "প্রশ্নোত্তর", en: "FAQs" },
  "footer.privacy": { bn: "গোপনীয়তা নীতি", en: "Privacy Policy" },
  "footer.terms": { bn: "শর্তাবলী", en: "Terms" },
  "footer.secure": { bn: "নিরাপদ B2B চেকআউট", en: "Secure B2B Checkout" },
  "footer.rights": { bn: "সর্বস্বত্ব সংরক্ষিত।", en: "All rights reserved." },

  // Live chat
  "chat.title": { bn: "Gardenia সাপোর্ট", en: "Gardenia Support" },
  "chat.online": { bn: "অনলাইন · কয়েক মিনিটে উত্তর", en: "Online · replies in minutes" },
  "chat.greet": { bn: "👋 নমস্কার! Gardenia পাইকারিতে স্বাগতম। আজ আপনার ব্যবসার জন্য কীভাবে সাহায্য করতে পারি?", en: "👋 Hi there! Welcome to Gardenia Wholesale. How can we help your business today?" },
  "chat.placeholderLive": { bn: "মেসেজ লিখুন…", en: "Type a message…" },
  "chat.placeholderDisabled": { bn: "লাইভ হলে চ্যাট এখানে দেখা যাবে", en: "Chat will appear here when live" },
  "chat.placeholderNote": { bn: "📍 tawk.to উইজেট প্লেসহোল্ডার। লাইভ চ্যাট চালু করতে ফাইলে আপনার Property ID যোগ করুন।", en: "📍 tawk.to widget placeholder. Add your Property ID to enable live chat." },
  "chat.launcher": { bn: "চ্যাট করুন", en: "Chat with us" },

  // Generic / pages
  "shop.title": { bn: "পাইকারি ক্যাটালগ", en: "Wholesale Catalog" },
  "shop.sub": { bn: "স্পষ্ট MOQ ও স্বচ্ছ টায়ার্ড পাইকারি মূল্য সহ আমাদের পুরো প্রিমিয়াম নারী পণ্যের পরিসর ব্রাউজ করুন।", en: "Browse our full range of premium ladies' products with clear MOQs and transparent tiered wholesale pricing." },
  "shop.sortBy": { bn: "সাজান", en: "Sort by" },
  "shop.featured": { bn: "ফিচার্ড", en: "Featured" },
  "shop.priceLow": { bn: "দাম: কম থেকে বেশি", en: "Price: Low to High" },
  "shop.priceHigh": { bn: "দাম: বেশি থেকে কম", en: "Price: High to High" },
  "shop.rating": { bn: "শীর্ষ রেটেড", en: "Top Rated" },
  "shop.noProducts": { bn: "এই ক্যাটাগরিতে কোনো প্রোডাক্ট পাওয়া যায়নি।", en: "No products found in this category." },
  "common.all": { bn: "সব", en: "All" },
  "common.apparel": { bn: "পোশাক", en: "Apparel" },
  "common.cosmetics": { bn: "প্রসাধনী", en: "Cosmetics" },
  "common.jewelry": { bn: "গহনা", en: "Jewelry" },
  "common.bags": { bn: "ব্যাগ ও জুতা", en: "Bags & Shoes" },

  // About
  "about.eyebrow": { bn: "আমাদের সম্পর্কে", en: "About Us" },
  "about.title": { bn: "Gardenia-র গল্প", en: "The Story of Gardenia" },
  "about.sub": { bn: "সৎ পাইকারি দামে প্রিমিয়াম নারী পণ্য দিয়ে বাংলাদেশের খুচরা বিক্রেতাদের ক্ষমতায়ন।", en: "Empowering retailers across Bangladesh with premium ladies' products at honest wholesale prices." },
  "about.who": { bn: "আমরা কারা", en: "Who we are" },
  "about.h2": { bn: "খুচরা বিক্রেতাদের জন্য তৈরি, হাজারো মানুষের আস্থা", en: "Built for retailers, trusted by thousands" },
  "about.p1": { bn: "Gardenia-র শুরু একটি সহজ ভাবনা থেকে — বাংলাদেশের প্রতিটি বুটিক ও স্টোর মিডলম্যানের অতিরিক্ত দাম ছাড়াই প্রিমিয়াম, চলতি ফ্যাশনে প্রবেশাধিকার পাওয়ার যোগ্য। আজ আমরা একটি নিবেদিত B2B পাইকারি মার্কেটপ্লেস যা যাচাইকৃত খুচরা বিক্রেতাদের মানসম্মত পোশাক, প্রসাধনী, গহনা, ব্যাগ ও জুতার সাথে সংযুক্ত করে।", en: "Gardenia began with a simple idea: every boutique and store in Bangladesh deserves access to premium, on-trend ladies' fashion without the markup of middlemen. Today we are a dedicated B2B wholesale marketplace connecting verified retailers with quality apparel, cosmetics, jewelry, bags and shoes." },
  "about.p2": { bn: "আমাদের ঢাকার গুদাম থেকে প্রতিটি ব্যাচ যাচাই করা হয়, স্বচ্ছ টায়ার্ড মূল্য ও কম MOQ দেওয়া হয় এবং ৬৪ জেলায় ডেলিভারি করা হয় — যাতে আপনি ব্যবসা বাড়ানোয় মন দিতে পারেন।", en: "From our Dhaka warehouse we quality-check every batch, offer transparent tiered pricing with low MOQs, and deliver to all 64 districts — so you can focus on growing your business." },

  // Wholesale policy
  "policy.sub": { bn: "আমাদের B2B পার্টনারদের জন্য স্পষ্ট, ন্যায্য ও স্বচ্ছ শর্তাবলী। পাইকারি অর্ডার দেওয়ার আগে অনুগ্রহ করে নীতিমালা পড়ুন।", en: "Clear, fair and transparent terms for our B2B partners. Please review the policy below before placing wholesale orders." },
  "policy.moqTitle": { bn: "সর্বনিম্ন অর্ডার পরিমাণ (MOQ)", en: "Minimum Order Quantity (MOQ)" },
  "policy.moqBody": { bn: "সব পাইকারি অর্ডারে সর্বনিম্ন অর্ডার পরিমাণ প্রযোজ্য। বেশিরভাগ পণ্যের MOQ প্রতি SKU ৬ পিস। প্রোডাক্ট কার্ড ও ক্যাটালগে প্রতিটি আইটেমের MOQ স্পষ্টভাবে দেখানো হয়।", en: "All wholesale orders have a minimum order quantity. Most products start at an MOQ of 6 pieces per SKU. Product cards and catalog pages clearly display the MOQ for each item." },
  "policy.tieredTitle": { bn: "টায়ার্ড মূল্য", en: "Tiered Pricing" },
  "policy.tieredBody": { bn: "অর্ডারের পরিমাণ বাড়ার সাথে সাথে দাম কমতে থাকে। প্রতিটি পণ্যে স্বচ্ছ টায়ার্ড মূল্য দেখানো হয় — যেমন ৬–৪৯ পিস ৳২০০/পিস এবং ৫০+ পিস ৳১৮০/পিস। পরিমাণ অনুযায়ী প্রযোজ্য রেট চেকআউটে স্বয়ংক্রিয়ভাবে যোগ হয়।", en: "Prices decrease as order volume increases. Each product shows transparent tiered pricing — for example 6–49 pcs at ৳200/pc and 50+ pcs at ৳180/pc. The applicable rate is automatically applied at checkout based on quantity." },
  "policy.verifyTitle": { bn: "B2B অ্যাকাউন্ট যাচাই", en: "B2B Account Verification" },
  "policy.verifyBody": { bn: "পাইকারি মূল্য অ্যাক্সেস করতে ব্যবসাকে রেজিস্টার ও যাচাই হতে হবে। সাধারণত ২৪ ঘণ্টার মধ্যে যাচাই সম্পন্ন হয় এবং ট্রেড লাইসেন্স বা ব্যবসায়িক শনাক্তকরণ প্রয়োজন হতে পারে।", en: "To access wholesale pricing, businesses must register and be verified. Verification typically takes under 24 hours and may require a trade license or business identification." },
  "policy.payTitle": { bn: "পেমেন্ট শর্তাবলী", en: "Payment Terms" },
  "policy.payBody": { bn: "নতুন পাইকারি অর্ডার বিকাশ, নগদ, ব্যাংক ট্রান্সফার বা কার্ডের মাধ্যমে অগ্রিম পরিশোধ করতে হয়। ধারাবাহিক অর্ডার ইতিহাসসহ প্রতিষ্ঠিত পার্টনাররা অনুমোদন সাপেক্ষে ক্রেডিট সুবিধার জন্য আবেদন করতে পারেন।", en: "New wholesale orders are paid in advance via bKash, Nagad, bank transfer or card. Established partners with a consistent order history may apply for credit terms subject to approval." },
  "policy.shipTitle": { bn: "শিপিং ও ডেলিভারি", en: "Shipping & Delivery" },
  "policy.shipBody": { bn: "কনফার্মেশনের ২৪ ঘণ্টার মধ্যে অর্ডার যাচাই, প্যাক ও ডিসপ্যাচ করা হয়। বিশ্বস্ত কুরিয়ারের মাধ্যমে ৬৪ জেলায় ডেলিভারি পাওয়া যায়। ২০,০০০ টাকার বেশি অর্ডারে ফ্রি শিপিং প্রযোজ্য।", en: "Orders are quality-checked, packed and dispatched within 24 hours of confirmation. Nationwide delivery is available across all 64 districts via trusted courier partners. Free shipping applies to orders over ৳20,000." },
  "policy.returnTitle": { bn: "রিটার্ন ও কোয়ালিটি ক্লেম", en: "Returns & Quality Claims" },
  "policy.returnBody": { bn: "ক্ষতিগ্রস্ত বা ত্রুটিপূর্ণ পণ্য ডেলিভারির ৪৮ ঘণ্টার মধ্যে ছবিসহ রিপোর্ট করতে হবে। অনুমোদিত ক্লেমে প্রতিস্থাপন বা ক্রেডিট দেওয়া হয়। বাল্ক/পাইকারি অর্ডারে পছন্দ পরিবর্তনজনিত রিটার্ন গ্রহণ করা হয় না।", en: "Damaged or defective items must be reported within 48 hours of delivery with photo evidence. Approved claims are replaced or credited. Change-of-mind returns are not accepted for bulk/wholesale orders." },

  // FAQ
  "faq.title": { bn: "সচরাচর জিজ্ঞাসা", en: "Frequently Asked Questions" },
  "faq.sub": { bn: "আমাদের পাইকারি পার্টনারদের সাধারণ প্রশ্নের দ্রুত উত্তর।", en: "Quick answers to common questions from our wholesale partners." },
  "faq.q1": { bn: "MOQ মানে কী?", en: "What does MOQ mean?" },
  "faq.a1": { bn: "MOQ হলো সর্বনিম্ন অর্ডার পরিমাণ — প্রতি SKU-তে সর্বনিম্ন কতগুলো পিস অর্ডার করতে হবে। Gardenia-র বেশিরভাগ পণ্যের MOQ ৬ পিস।", en: "MOQ stands for Minimum Order Quantity — the fewest number of pieces you must order per SKU. Most Gardenia products have an MOQ of 6 pieces." },
  "faq.q2": { bn: "টায়ার্ড মূল্য কীভাবে কাজ করে?", en: "How does tiered pricing work?" },
  "faq.a2": { bn: "যত বেশি অর্ডার করবেন, প্রতি পিসে দাম তত কমবে। প্রতিটি পণ্যে মূল্য স্তর দেখানো থাকে; চেকআউটে পরিমাণ অনুযায়ী সঠিক রেট স্বয়ংক্রিয়ভাবে যোগ হয়।", en: "The price per piece drops as you order more. Each product lists its price tiers; the correct rate is applied automatically at checkout based on quantity." },
  "faq.q3": { bn: "B2B যাচাইয়ে কতক্ষণ সময় লাগে?", en: "How long does B2B verification take?" },
  "faq.a3": { bn: "বেশিরভাগ আবেদন ২৪ কর্মঘণ্টার মধ্যে যাচাই ও অনুমোদিত হয়।", en: "Most applications are reviewed and approved within 24 working hours." },
  "faq.q4": { bn: "কোন কোন পেমেন্ট পদ্ধতি গ্রহণ করেন?", en: "What payment methods do you accept?" },
  "faq.a4": { bn: "আমরা বিকাশ, নগদ, ব্যাংক ট্রান্সফার ও কার্ড পেমেন্ট গ্রহণ করি।", en: "We accept bKash, Nagad, bank transfer and card payments for wholesale orders." },
  "faq.q5": { bn: "ঢাকার বাইরে ডেলিভারি দেন?", en: "Do you deliver outside Dhaka?" },
  "faq.a5": { bn: "হ্যাঁ — বাংলাদেশের ৬৪ জেলাতেই ডেলিভারি দেওয়া হয়।", en: "Yes — we deliver to all 64 districts of Bangladesh." },
  "faq.q6": { bn: "ফ্রি শিপিং আছে কি?", en: "Is there free shipping?" },
  "faq.a6": { bn: "২০,০০০ টাকার বেশি পাইকারি অর্ডারে দেশব্যাপী ফ্রি ডেলিভারি প্রযোজ্য।", en: "Wholesale orders over ৳20,000 qualify for free nationwide delivery." },

  // Contact
  "contact.eyebrow": { bn: "যোগাযোগ", en: "Contact" },
  "contact.title": { bn: "যোগাযোগ করুন", en: "Get in Touch" },
  "contact.sub": { bn: "পাইকারি মূল্য, বাল্ক অর্ডার বা আপনার B2B অ্যাকাউন্ট সম্পর্কে প্রশ্ন? আমাদের টিম সাহায্যের জন্য প্রস্তুত।", en: "Questions about wholesale pricing, bulk orders or your B2B account? Our team is here to help." },
  "contact.visit": { bn: "আমাদের ঠিকানা", en: "Visit us" },
  "contact.call": { bn: "ফোন করুন", en: "Call us" },
  "contact.email": { bn: "ইমেইল করুন", en: "Email us" },
  "contact.chat": { bn: "লাইভ চ্যাট", en: "Live chat" },
  "contact.chatText": { bn: "তাৎক্ষণিক সাহায্যের জন্য নিচে ডানদিকের চ্যাট বাটনে ট্যাপ করুন", en: "Tap the chat button at bottom-right for instant support" },
  "contact.formTitle": { bn: "আমাদের মেসেজ পাঠান", en: "Send us a message" },
  "contact.name": { bn: "নাম", en: "Name" },
  "contact.phone": { bn: "ফোন", en: "Phone" },
  "contact.emailLabel": { bn: "ইমেইল", en: "Email" },
  "contact.message": { bn: "মেসেজ", en: "Message" },
  "contact.send": { bn: "মেসেজ পাঠান", en: "Send Message" },

  // Register
  "reg.eyebrow": { bn: "B2B রেজিস্টার", en: "B2B Register" },
  "reg.title": { bn: "পাইকারি অ্যাকাউন্টের জন্য আবেদন করুন", en: "Apply for a Wholesale Account" },
  "reg.sub": { bn: "বাংলাদেশের হাজারো যাচাইকৃত খুচরা বিক্রেতার সাথে যুক্ত হোন। ব্যবসায়িক তথ্য দিন, ২৪ ঘণ্টার মধ্যে আমাদের টিম আপনার B2B অ্যাকাউন্ট চালু করবে।", en: "Join thousands of verified retailers across Bangladesh. Fill in your business details and our team will activate your B2B account within 24 hours." },
  "reg.whyTitle": { bn: "কেন Gardenia-র পার্টনার হবেন?", en: "Why partner with Gardenia?" },
  "reg.helpTitle": { bn: "আবেদনে সাহায্য দরকার?", en: "Need help applying?" },
  "reg.helpText": { bn: "আমাদের B2B টিমকে কল করুন", en: "Call our B2B team at" },
  "reg.bizTitle": { bn: "ব্যবসায়িক তথ্য", en: "Business Information" },
  "reg.bizName": { bn: "ব্যবসা / স্টোরের নাম", en: "Business / Store Name" },
  "reg.owner": { bn: "মালিকের নাম", en: "Owner Name" },
  "reg.phoneNum": { bn: "ফোন নম্বর", en: "Phone Number" },
  "reg.emailAddr": { bn: "ইমেইল", en: "Email" },
  "reg.address": { bn: "ব্যবসায়িক ঠিকানা", en: "Business Address" },
  "reg.license": { bn: "ট্রেড লাইসেন্স / BIN (ঐচ্ছিক)", en: "Trade License / BIN (optional)" },
  "reg.categories": { bn: "আগ্রহের পণ্য ক্যাটাগরি", en: "Product Categories of Interest" },
  "reg.monthly": { bn: "সম্ভাব্য মাসিক অর্ডার (৳)", en: "Estimated Monthly Order (৳)" },
  "reg.password": { bn: "পাসওয়ার্ড", en: "Password" },
  "reg.selectCat": { bn: "নির্বাচন করুন…", en: "Select…" },
  "reg.agree": { bn: "আমি পাইকারি নীতিমালা ও শর্তাবলীতে একমত", en: "I agree to the Wholesale Policy and Terms." },
  "reg.agreePrefix": { bn: "আমি একমত", en: "I agree to the" },
  "reg.and": { bn: "ও", en: "and" },
  "reg.submit": { bn: "আবেদন জমা দিন", en: "Submit Application" },
  "reg.existing": { bn: "ইতিমধ্যে পার্টনার?", en: "Already a partner?" },
  "reg.login": { bn: "B2B লগইন", en: "B2B Login" },
  "reg.successTitle": { bn: "আবেদন গৃহীত হয়েছে", en: "Application Received" },
  "reg.successSub": { bn: "Gardenia পাইকারি পার্টনার হওয়ার জন্য আবেদন করার জন্য ধন্যবাদ।", en: "Thank you for applying to become a Gardenia wholesale partner." },
  "reg.successBody": { bn: "আমাদের B2B টিম আপনার আবেদন যাচাই করবে এবং ২৪ ঘণ্টার মধ্যে ব্যবসায়িক তথ্য নিশ্চিত করবে। আপনি অ্যাকাউন্টের ক্রেডেনশিয়াল ও পাইকারি লগইনসহ একটি ইমেইল পাবেন।", en: "Our B2B team will review your application and verify your business details within 24 hours. You'll receive an email with your account credentials and wholesale login." },
  "reg.back": { bn: "হোমে ফিরুন", en: "Back to Home" },

  // Shipping & returns
  "ship.sub": { bn: "দ্রুত, নির্ভরযোগ্য দেশব্যাপী ডেলিভারি এবং পাইকারি পার্টনারদের জন্য সহজ ক্লেম প্রক্রিয়া।", en: "Fast, reliable nationwide delivery and a straightforward claims process for wholesale partners." },
  "ship.shipTitle": { bn: "শিপিং", en: "Shipping" },
  "ship.retTitle": { bn: "রিটার্ন ও ক্লেম", en: "Returns & Claims" },
  "ship.s1": { bn: "দেশব্যাপী কভারেজ: বিশ্বস্ত কুরিয়ারের মাধ্যমে বাংলাদেশের ৬৪ জেলায় ডেলিভারি দেওয়া হয়।", en: "Nationwide coverage: We deliver to all 64 districts of Bangladesh via trusted courier partners." },
  "ship.s2": { bn: "ডিসপ্যাচ সময়: কনফার্মেশনের ২৪ ঘণ্টার মধ্যে অর্ডার যাচাই ও পাঠানো হয়।", en: "Dispatch time: Orders are quality-checked and dispatched within 24 hours of confirmation." },
  "ship.s3": { bn: "ফ্রি শিপিং: ২০,০০০ টাকার বেশি পাইকারি অর্ডারে ফ্রি ডেলিভারি।", en: "Free shipping: Wholesale orders over ৳20,000 qualify for free delivery." },
  "ship.s4": { bn: "ট্র্যাকিং: কনসাইনমেন্ট পাঠানোর পর SMS ও ইমেইলে ট্র্যাকিং নম্বর দেওয়া হয়।", en: "Tracking: A tracking number is shared via SMS and email once your consignment ships." },
  "ship.s5": { bn: "ঢাকা মেট্রো: সাধারণত ১–২ দিন, ঢাকার বাইরে: ২–৪ কর্মদিবস।", en: "Dhaka metro: Typical delivery 1–2 days. Outside Dhaka: 2–4 working days." },
  "ship.r1": { bn: "ক্ষতিগ্রস্ত/ত্রুটিপূর্ণ পণ্য: ডেলিভারির ৪৮ ঘণ্টার মধ্যে স্পষ্ট ছবিসহ রিপোর্ট করুন।", en: "Damaged or defective items: Report within 48 hours of delivery with clear photo evidence." },
  "ship.r2": { bn: "অনুমোদিত ক্লেম: পরবর্তী অর্ডারে প্রতিস্থাপন বা B2B অ্যাকাউন্টে ক্রেডিট দেওয়া হয়।", en: "Approved claims: Eligible items are replaced in your next order or credited to your B2B account." },
  "ship.r3": { bn: "কম পণ্য: পৌঁছানোর সময় পরিমাণ চেক করুন এবং ঘাটতি থাকলে সাথে সাথে জানান।", en: "Short shipments: Check quantities on arrival and report any shortage immediately." },
  "ship.r4": { bn: "বাল্ক অর্ডার: পাইকারি/বাল্ক কেনাকাটায় পছন্দ পরিবর্তনজনিত রিটার্ন নেওয়া হয় না।", en: "Bulk orders: Change-of-mind returns are not accepted for wholesale/bulk purchases." },
  "ship.r5": { bn: "ক্লেম পদ্ধতি: অর্ডার নম্বরসহ wholesale@gardenia.com.bd-তে ইমেইল করুন বা লাইভ চ্যাটে মেসেজ দিন।", en: "How to claim: Email wholesale@gardenia.com.bd or message us via live chat with your order number." },
};

type TCtx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  pick: <T>(v: { bn: T; en: T } | undefined) => T;
};

const Ctx = createContext<TCtx | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("bn");

  useEffect(() => {
    const saved = (typeof localStorage !== "undefined" && localStorage.getItem("gardenia-lang")) as Lang | null;
    if (saved === "bn" || saved === "en") setLangState(saved);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("gardenia-lang", l); } catch {}
    document.documentElement.lang = l;
  }, []);

  const t = useCallback(
    (key: string) => {
      const entry = STRINGS[key];
      return entry ? entry[lang] : key;
    },
    [lang]
  );

  const pick = useCallback(
    <T,>(v: { bn: T; en: T } | undefined): T => {
      if (!v) return "" as unknown as T;
      return v[lang];
    },
    [lang]
  );

  return <Ctx.Provider value={{ lang, setLang, t, pick }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used within LanguageProvider");
  return ctx;
}

export const bnDigits = (s: string | number, lang: Lang) => {
  if (lang !== "bn") return String(s);
  const map: Record<string, string> = { "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪", "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯" };
  return String(s).replace(/[0-9]/g, (d) => map[d] || d);
};
