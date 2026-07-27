import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center text-white">
        <img src="/logo.png" alt="RMF Micro Finance" className="mx-auto mb-6 h-24 w-24 rounded-3xl object-contain shadow-lg" />
        <h1 className="text-3xl font-extrabold tracking-tight">RMF Micro Finance</h1>
        <p className="mt-2 text-brand-100">লোন ও সঞ্চয় ব্যবস্থাপনা সিস্টেম</p>

        <div className="mt-10 grid gap-3">
          <Link
            href="/admin/login"
            className="rounded-2xl bg-white text-brand-900 font-bold py-4 hover:bg-brand-50 transition shadow-lg"
          >
            🔐 এডমিন পোর্টাল
          </Link>
          <Link
            href="/customer/login"
            className="rounded-2xl bg-brand-600/60 border border-white/20 text-white font-bold py-4 hover:bg-brand-600 transition backdrop-blur"
          >
            👤 কাস্টমার পোর্টাল
          </Link>
          <Link
            href="/apply"
            className="rounded-2xl bg-emerald-500/80 border border-white/20 text-white font-bold py-4 hover:bg-emerald-500 transition backdrop-blur"
          >
            📨 ঋণের জন্য আবেদন করুন
          </Link>
          <Link href="/customer/about" className="text-brand-100 text-sm mt-2 underline">
            আমাদের সম্পর্কে (About)
          </Link>
        </div>

        <p className="mt-10 text-xs text-brand-200/70">
          © {new Date().getFullYear()} RMF Micro Finance
        </p>
      </div>
    </main>
  );
}
