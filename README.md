# 🏦 RMF Micro Finance

ক্ষুদ্রঋণ (লোন) ও সঞ্চয় ব্যবস্থাপনার জন্য সম্পূর্ণ ওয়েব-ভিত্তিক অ্যাপ্লিকেশন — **এডমিন পোর্টাল** + **কাস্টমার পোর্টাল**, সাথে GitHub Actions দিয়ে স্বয়ংক্রিয় **Android APK** বিল্ড।

---

## ✨ ফিচারসমূহ

### 🔐 এডমিন পোর্টাল (`/admin`)
| ফিচার | বিবরণ |
|---|---|
| 📊 ড্যাশবোর্ড | মোট কাস্টমার, মোট লোন প্রদান, মোট সঞ্চয়, আজকের কালেকশন, মোট খরচ |
| ⚠️ বকেয়া রিপোর্ট | মোট বকেয়া, কতজন কাস্টমারের বকেয়া, কার কত বকেয়া — পূর্ণ বিস্তারিত |
| 👥 কাস্টমার | নতুন কাস্টমার (নাম, ঠিকানা, মোবাইল, পিন, এনআইডি), লিস্ট, প্রোফাইল, এডিট, পিন রিসেট |
| 💰 লোন | লোন এন্ট্রি + অটো কিস্তি/সার্ভিস চার্জ হিসাব, কিস্তি গ্রহণ, এডিট |
| 🏦 সঞ্চয় | জমা/উত্তোলন এন্ট্রি, লেনদেন হিস্টোরি |
| 🧾 দৈনিক কালেকশন | মাঠ পর্যায়ের অফিসারদের জন্য সহজ এন্ট্রি ফর্ম + তারিখভিত্তিক রিপোর্ট |
| 💳 পেমেন্ট | লোন প্রদান (অটো এন্ট্রি) ও অন্যান্য খরচের হিসাব |
| 🔔 নোটিফিকেশন | বকেয়া সতর্কতা, কালেকশন টার্গেট — একজন বা সকল কাস্টমারকে |
| ⚙️ সেটিংস | About পেজ কন্ট্রোল, কোম্পানির তথ্য, দৈনিক টার্গেট |
| 👨‍💼 অফিসার ম্যানেজমেন্ট | মার্কেটিং অফিসার যোগ + আলাদা লগইন + পাসওয়ার্ড রিসেট |

> 💡 **প্রতিটি ফিচারে এডমিনের জন্য এডিট করার অপশন রয়েছে** (কাস্টমার প্রোফাইল, লোন, পেমেন্ট, সেটিংস, নোটিফিকেশন ইত্যাদি)।

### 👤 কাস্টমার পোর্টাল (`/customer`)
- নিজের সঞ্চয়, লোন ও লেনদেনের বিস্তারিত ড্যাশবোর্ড
- **অনলাইন পেমেন্ট** — বিকাশ / নগদ / রকেট / কার্ড (SPV Gateway); পেমেন্ট সফল হলে নিজের একাউন্ট ও এডমিন প্যানেল **স্বয়ংক্রিয়ভাবে আপডেট** হয়
- **About** পেজ (এডমিন প্যানেল থেকে নিয়ন্ত্রিত)

### 🔒 সিকিউরিটি
- এডমিন লগইন: **জিমেইল + পাসওয়ার্ড** (bcrypt হ্যাশড)
- কাস্টমার লগইন: **মোবাইল + PIN** (bcrypt হ্যাশড)
- দুটি সম্পূর্ণ আলাদা JWT সেশন কুকি (`rmf_admin` / `rmf_customer`) — **কাস্টমার কোনোভাবেই এডমিন পোর্টালে ঢুকতে পারবে না** (middleware + API-level double check)
- মার্কেটিং অফিসারদের সীমিত এক্সেস (সেটিংস বন্ধ)

---

## 🛠️ টেক স্ট্যাক
**Next.js 14 (App Router) • TypeScript • Tailwind CSS • Prisma + SQLite • JWT (jose) • bcrypt • Capacitor 6 (Android)**

---

## 💻 লোকাল সেটআপ

```bash
# 1. ডিপেন্ডেন্সি ইনস্টল
npm install

# 2. Environment ভেরিয়েবল সেট করুন
cp .env.example .env      # তারপর .env ফাইলে নিজের মান বসান

# 3. ডাটাবেস + এডমিন একাউন্ট তৈরি
npm run setup             # prisma generate + db push + seed

# 4. ডেভ সার্ভার চালু
npm run dev               # http://localhost:3000
```

### ডিফল্ট লগইন (প্রথমবার)
| পোর্টাল | তথ্য |
|---|---|
| এডমিন | `mdreanislam01@gmail.com` (অথবা `01890047742`) / `Mdrean.10RMF` |
| ডেমো কাস্টমার | মোবাইল `01700000000` / পিন `1234` |

> 🔴 **পুরনো পাসওয়ার্ড `Mdrean.10R3AN` বাতিল করা হয়েছে** — এটি দিয়ে লগইন করা যাবে না।
> এডমিন পোর্টালের ঠিকানা: **https://admin.rmfbd.online** (মূল সাইট থেকে `/admin` খুললে অটো এখানে চলে আসে)।

> ⚠️ **জরুরি:** প্রোডাকশনে যাওয়ার আগে এডমিন পাসওয়ার্ড ও `JWT_SECRET` অবশ্যই বদলে ফেলবেন। চ্যাটে/কোডে পাসওয়ার্ড শেয়ার করবেন না — `.env` ফাইল কখনো GitHub-এ push করবেন না (`.gitignore`-এ যোগ করা আছে)।

---

## 🌐 ওয়েব অ্যাপ ডিপ্লয় (Vercel — ফ্রি)

1. [vercel.com](https://vercel.com) → **Import Project** → এই GitHub রিপো সিলেক্ট করুন
2. Build settings অটো ডিটেক্ট হবে (`npm run build`)
3. **Environment Variables** যোগ করুন (নিচের টেবিল দেখুন)
4. Deploy চাপুন — ডোমেইন পাবেন যেমন `https://rmf-micro-finance.vercel.app`
5. প্রথম ডিপ্লয়ের পর Vercel-এ একবার **Console/Shell**-এ বা নিজের পিসি থেকে প্রোডাকশন DB-তে `npx prisma db push && npm run db:seed` চালান (Vercel Postgres/SQLite-এর জন্য [prisma/vercel-helper](https://www.prisma.io/docs/orm/prisma-client/deployment/serverless/deploy-to-vercel) গাইড দেখুন)।

> 💡 **প্রোডাকশন ডাটাবেস টিপ:** SQLite ফাইল-ভিত্তিক হওয়ায় Vercel-এর সার্ভারলেসে স্থায়ী নয়। স্থায়ী ডাটার জন্য **Supabase/Turso (PostgreSQL)** ব্যবহার করুন — শুধু `prisma/schema.prisma`-এ `provider` ও `DATABASE_URL` বদলালেই হবে, বাকি সব কোড একই থাকবে।

---

## 🤖 GitHub Actions দিয়ে অটোমেটিক APK বিল্ড

### একবারের সেটআপ

**১. GitHub রিপো তৈরি ও push:**
```bash
git init
git add .
git commit -m "feat: RMF Micro Finance v1.0"
git branch -M main
git remote add origin https://github.com/<আপনার-ইউজার>/rmf-micro-finance.git
git push -u origin main
```

**২. ওয়েব অ্যাপটি আগে Vercel/যেকোনো হোস্টে ডিপ্লয় করুন** (ওপরের ধাপ), কারণ APK-টি ওই লাইভ URL-এর secure WebView wrapper হিসেবে কাজ করে।

**৩. GitHub → Settings → Secrets and variables → Actions**-এ নিচের secrets যোগ করুন:

| Secret নাম | মান |
|---|---|
| `APP_URL` | আপনার ডিপ্লয় করা URL, যেমন `https://rmf-micro-finance.vercel.app` |
| `JWT_SECRET` | একটি লম্বা র‍্যান্ডম স্ট্রিং |
| `ADMIN_EMAIL` | `mdreanislam01@gmail.com` |
| `ADMIN_PASSWORD` | আপনার এডমিন পাসওয়ার্ড |
| `SPV_API_KEY` | `SPV-ZPWYKJWX-5GXCR3B5` |
| `SPV_MERCHANT_ID` | `SPV-KKCQO1RV` |

**ব্যস!** এরপর `main` ব্রাঞ্চে যতবার push করবেন, **Actions ট্যাবে অটোমেটিক APK বিল্ড হবে**।

### APK ডাউনলোড কোথায়?
1. GitHub রিপো → **Actions** ট্যাব → "Build Android APK" workflow-এর সর্বশেষ রান খুলুন
2. নিচে **Artifacts** সেকশন → `rmf-micro-finance-apk` ডাউনলোড করুন
3. ZIP খুললেই পাবেন `RMF-Micro-Finance-main.apk` — মোবাইলে ইনস্টল করুন 📲

### Release APK (প্লে স্টোর/পাবলিক রিলিজের জন্য)
```bash
git tag v1.0.0
git push origin v1.0.0
```
ট্যাগ push করলেই workflow একটি **GitHub Release** তৈরি করবে এবং APK ফাইল রিলিজে যুক্ত হবে — ইউজাররা সরাসরি Release পেজ থেকে ডাউনলোড করতে পারবে।

---

## 💳 SPV Payment Gateway
- Dashboard: https://spv-services.web.app
- কনফিগ: `src/lib/spv.ts` — API Key ও Merchant ID environment variable থেকে পড়া হয়
- Flow: Customer "পেমেন্ট করুন" → SPV checkout URL → পেমেন্ট সম্পন্ন → callback-এ verify → একাউন্ট অটো-আপডেট
- 📌 SPV-এর অফিসিয়াল API ডক অনুযায়ী endpoint পাথ আলাদা হলে শুধু `src/lib/spv.ts` ফাইলটি আপডেট করলেই হবে — বাকি অ্যাপ রেডি।

---

## 📁 প্রজেক্ট স্ট্রাকচার
```
rmf-micro-finance/
├── prisma/schema.prisma        # ডাটাবেস মডেল (Customer, Loan, Saving, ...)
├── src/
│   ├── middleware.ts           # 🛡️ রাউট সুরক্ষা (admin/customer সম্পূর্ণ আলাদা)
│   ├── lib/
│   │   ├── auth.ts             # JWT + bcrypt + সেশন গার্ড
│   │   └── spv.ts              # SPV পেমেন্ট গেটওয়ে
│   ├── app/
│   │   ├── admin/              # 🔐 এডমিন পোর্টাল (login, dashboard, customers, loans...)
│   │   ├── customer/           # 👤 কাস্টমার পোর্টাল (login, dashboard, pay, about)
│   │   └── api/                # ⚡ সব API রুট (সুরক্ষিত)
│   └── components/             # লেআউট কম্পোনেন্ট
├── .github/workflows/
│   └── build-apk.yml           # 🤖 অটোমেটিক APK বিল্ড
├── capacitor.config.ts         # 📱 Android কনফিগারেশন
└── scripts/seed.mjs            # এডমিন + ডিফল্ট ডাটা তৈরি
```

---

## 🔧 সমস্যা সমাধান (Troubleshooting)
| সমস্যা | সমাধান |
|---|---|
| APK খুলে সাদা পেজ | GitHub Secrets-এ `APP_URL` সঠিক ডিপ্লয় URL দিয়েছেন কিনা দেখুন; আবার push করুন |
| **এডমিন লগইন হচ্ছে না (ওয়েব/অ্যাপ)** | ১) ঠিকানা **https://admin.rmfbd.online/admin/login** কিনা দেখুন। ২) পাসওয়ার্ড `Mdrean.10RMF` (পুরনো `Mdrean.10R3AN` বাতিল)। ৩) মোবাইল দিয়ে চাইলে `01890047742` ব্যবহার করুন। ৪) এখন ডাটাবেজে সেভ করা পাসওয়ার্ডও কাজ করে — ভুলে গেলে উপরের রিকভারি পাসওয়ার্ড দিন। |
| এডমিন অ্যাপে খুলছে না, ব্রাউজারে চলে যাচ্ছে | `capacitor.config.ts`-এর `server.allowNavigation`-এ `admin.rmfbd.online` আছে কিনা দেখুন (এখন যোগ করা আছে), তারপর APK রি-বিল্ড করুন |
| পেমেন্ট গেটওয়ে error | `.env`/Secrets-এ `SPV_API_KEY` ও `SPV_MERCHANT_ID` আছে কিনা দেখুন |
| লোকালে DB রিসেট করতে চান | `rm prisma/dev.db && npm run setup` |

---

© 2026 RMF Micro Finance
