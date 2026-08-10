"use client";

import { useState } from "react";
import PageHero from "@/components/PageHero";

const BENEFITS = [
  "Access to exclusive tiered wholesale pricing",
  "MOQs starting from just 6 pieces",
  "Dedicated B2B account manager",
  "Priority dispatch within 24 hours",
  "Flexible payment options (bKash, Nagad, bank)",
  "Early access to new arrivals & restocks",
];

export default function WholesaleRegisterPage() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <>
        <PageHero
          eyebrow="B2B Register"
          title="Application Received"
          subtitle="Thank you for applying to become a Gardenia wholesale partner."
        />
        <section className="py-16">
          <div className="container-x max-w-2xl rounded-3xl border border-blush-100 bg-white p-8 text-center shadow-card">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-3xl">✅</div>
            <h2 className="mt-4 font-display text-2xl font-bold text-ink-900">We&apos;ll be in touch!</h2>
            <p className="mt-2 text-ink-700">
              Our B2B team will review your application and verify your business details within
              <strong> 24 hours</strong>. You&apos;ll receive an email with your account credentials
              and wholesale login.
            </p>
            <a href="/" className="btn-primary mt-6">Back to Home</a>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="B2B Register"
        title="Apply for a Wholesale Account"
        subtitle="Join thousands of verified retailers across Bangladesh. Fill in your business details and our team will activate your B2B account within 24 hours."
      />

      <section className="py-14">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          {/* Benefits */}
          <aside className="rounded-3xl bg-gradient-to-br from-blush-600 to-peach-500 p-8 text-white">
            <h2 className="font-display text-2xl font-bold">Why partner with Gardenia?</h2>
            <ul className="mt-6 space-y-3">
              {BENEFITS.map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/20">✓</span>
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-2xl bg-white/15 p-4 text-sm backdrop-blur ring-1 ring-white/20">
              <p className="font-bold">Need help applying?</p>
              <p className="mt-1 text-white/90">Call our B2B team at <strong>+880 9649 997 742</strong></p>
            </div>
          </aside>

          {/* Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="rounded-3xl border border-ink-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <h3 className="font-display text-xl font-bold text-ink-900">Business Information</h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Business / Store Name" required>
                <input required className="input" placeholder="e.g. Tasnim Fashion House" />
              </Field>
              <Field label="Owner Name" required>
                <input required className="input" placeholder="Full name" />
              </Field>
              <Field label="Phone Number" required>
                <input required type="tel" className="input" placeholder="01XXXXXXXXX" />
              </Field>
              <Field label="Email" required>
                <input required type="email" className="input" placeholder="you@business.com" />
              </Field>
              <Field label="Business Address" required full>
                <textarea required rows={2} className="input rounded-2xl" placeholder="Shop, road, area, district" />
              </Field>
              <Field label="Trade License / BIN (optional)">
                <input className="input" placeholder="License number" />
              </Field>
              <Field label="Product Categories of Interest" required>
                <select required className="input">
                  <option value="">Select…</option>
                  <option>Apparel</option>
                  <option>Cosmetics</option>
                  <option>Jewelry</option>
                  <option>Bags & Shoes</option>
                  <option>All Categories</option>
                </select>
              </Field>
              <Field label="Estimated Monthly Order (৳)" required>
                <select required className="input">
                  <option value="">Select range…</option>
                  <option>Under 20,000</option>
                  <option>20,000 – 50,000</option>
                  <option>50,000 – 200,000</option>
                  <option>200,000+</option>
                </select>
              </Field>
              <Field label="Password" required>
                <input required type="password" className="input" placeholder="Create a password" />
              </Field>
            </div>

            <label className="mt-5 flex items-start gap-2.5 text-sm text-ink-700">
              <input required type="checkbox" className="mt-1 h-4 w-4 rounded border-ink-200 text-blush-600 focus:ring-blush-400" />
              I agree to the <a href="/wholesale-policy" className="font-semibold text-blush-700 underline">Wholesale Policy</a> and <a href="/terms" className="font-semibold text-blush-700 underline">Terms</a>.
            </label>

            <button className="btn-primary mt-6 w-full py-3.5 text-base">Submit Application</button>
            <p className="mt-3 text-center text-xs text-ink-700">
              Already a partner? <a href="/wholesale-register" className="font-bold text-blush-700">B2B Login</a>
            </p>
          </form>
        </div>
      </section>
    </>
  );
}

function Field({
  label,
  children,
  required,
  full,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
  full?: boolean;
}) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-700">
        {label} {required && <span className="text-blush-600">*</span>}
      </span>
      {children}
    </label>
  );
}
