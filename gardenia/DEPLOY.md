# 🚀 Deploy Gardenia to a FREE live URL (Vercel) — 5 minutes

This gives you a public link like **https://gardenia-xxx.vercel.app** that anyone can open
on phone or computer. Later you can connect your own domain **gardenia.com.bd**.

> The code is already pushed to GitHub on branch `arena/019feb11-rmf-micro-finance`.

## Steps

1. Go to **https://vercel.com** and click **Sign Up** → **Continue with GitHub**.
   (Use the same GitHub account: `mdreanislam01-ai`.)

2. Click **Add New… → Project**.

3. Find the repository **`rmf-micro-finance`** and click **Import**.

4. **Important — configure the root folder:**
   - Find the **Root Directory** setting (under "Configure Project" / edit icon).
   - Click **Edit** and choose the folder **`gardenia`**.
   - Framework Preset should auto-detect **Next.js**.
   - Leave Build/Install commands default (Vercel reads `gardenia/vercel.json`).

5. Click **Deploy**. Wait ~1–2 minutes.

6. ✅ Done! You'll get a free URL, e.g.
   `https://gardenia-git-branch-mdreanislam01-ai.vercel.app`
   — this is your **free test domain**.

## 🔗 Later: connect gardenia.com.bd

1. In Vercel open the project → **Settings → Domains**.
2. Add **gardenia.com.bd**.
3. At your domain registrar (e.g. Namecheap/BTCL), add the DNS records Vercel shows
   (usually an `A` record to `76.76.21.21` or a `CNAME` to `cname.vercel-dns.com`).
4. Wait for SSL — your site goes live on https://gardenia.com.bd.

## 🧱 Note about RMF

The RMF Micro Finance app stays at the repository **root** and is completely separate.
If you also want to deploy RMF later, create a **second Vercel project** from the same repo
but leave Root Directory as the repo root (`./`).
