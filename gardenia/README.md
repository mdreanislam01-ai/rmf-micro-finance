# 🌸 Gardenia — B2B Wholesale E-commerce

Premium wholesale marketplace for ladies' fashion, cosmetics, jewelry, bags & shoes in Bangladesh.
Domain (production): **gardenia.com.bd**

This is a **separate, standalone Next.js 14 + React + Tailwind CSS app** that lives inside the
`gardenia/` folder, completely independent of the RMF Micro Finance app at the repository root.

## 🧱 Tech stack

- Next.js 14 (App Router) + React 18 + TypeScript
- Tailwind CSS (blush pink / peach / lavender palette)
- Fully responsive, mobile-first
- Client-side cart with tiered wholesale pricing & MOQ logic

## 🚀 Run locally

```bash
cd gardenia
npm install
npm run dev
```

The app starts on **http://localhost:3000**.

> In this workspace the RMF app at the repo root runs on **port 3001**, so the two never collide.

## 📁 Folder structure

```
gardenia/
├── public/gardenia/      # images (hero, categories, products) + logo.svg
└── src/
    ├── app/
    │   ├── layout.tsx    # root layout, metadata, CartProvider
    │   ├── globals.css
    │   └── (shop)/       # all public pages share header/footer/chat layout
    │       ├── page.tsx                       # Homepage
    │       ├── shop/                          # Catalog with filters & sort
    │       ├── wholesale-register/            # B2B application form
    │       ├── wholesale-policy/
    │       ├── contact/  about/  faq/  shipping-returns/
    ├── components/       # Header, Hero, CategoryGrid, ProductCard, Cart…
    └── lib/data.ts       # Categories & products (edit to add your catalog)
```

## ✏️ Editing content

- **Products & categories:** `src/lib/data.ts`
- **Brand colors / fonts:** `tailwind.config.ts` and `src/app/globals.css`
- **Contact info & links:** `src/components/Footer.tsx`, `src/app/(shop)/contact/page.tsx`

## 💬 Enabling tawk.to live chat

The bottom-right chat widget is a styled **placeholder** until you connect tawk.to:

1. Create a property at https://www.tawk.to and copy your Property/Widget IDs.
2. Open `src/components/LiveChat.tsx` and replace:
   - `YOUR-PROPERTY-ID`
   - `YOUR-WIDGET-ID`

…or paste the official tawk.to `<Script>` snippet into `src/app/layout.tsx`.

## ☁️ Going live on gardenia.com.bd

This sub-project can be deployed on its own (e.g. Vercel → point the "Root Directory"
setting to `gardenia/`), then connect your custom domain **gardenia.com.bd** in the dashboard.
