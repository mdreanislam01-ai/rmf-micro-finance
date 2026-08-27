"use client";
import { t } from "@/lib/i18n";
import React, { useEffect, useMemo, useState } from "react";

export interface CustomerPickerItem {
  id: string;
  name: string;
  mobile: string;
  address?: string;
  savingBalance?: number;
  totalDue?: number;
  activeLoans?: number;
  photoUrl?: string | null;
  createdAt?: string;
}

interface CustomerPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (customer: CustomerPickerItem) => void;
  selectedCustomerId?: string | null;
  customers?: CustomerPickerItem[];
}

const LETTERS = [
  "অ", "আ", "ই", "উ", "এ",
  "ক", "খ", "গ", "ঘ", "ঙ",
  "চ", "ছ", "জ", "ঝ",
  "ট", "ঠ", "ড",
  "ত", "থ", "দ", "ধ", "ন",
  "প", "ফ", "ব", "ভ", "ম",
  "য", "র", "ল", "শ", "ষ", "স", "হ",
];

const PREFIX = /^(মোঃ|মো\.|মো |মিসেস\.?|মিসেস |মি\.|মি |শ্রীমতি|শ্রীমতী|শ্রী)\s*/i;

function firstLetter(name?: string) {
  const cleaned = String(name || "").trim().replace(PREFIX, "").trim();
  return cleaned.charAt(0) || "";
}

function customerCode(id: string, index: number) {
  const digits = String(id || "").replace(/\D/g, "").slice(-3);
  if (digits) return `CUS-${digits.padStart(3, "0")}`;
  return `CUS-${String(index + 1).padStart(3, "0")}`;
}

function hashName(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return h;
}

function isFeminine(name: string) {
  return /বেগম|আক্তার|আকতার|খাতুন|খাতুন|নাজমা|সেলিনা|ফাতেমা|ফারহানা|ইয়াসমিন|সাবিনা|রহিমা|সালমা|আয়েশা|মরিয়ম|সুমি|রিমা|নাসরিন/i.test(
    name
  );
}

function Avatar({ name, photoUrl }: { name: string; photoUrl?: string | null }) {
  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name}
        className="mx-auto mb-2 h-[52px] w-[52px] rounded-full object-cover"
      />
    );
  }

  const female = isFeminine(name);
  const hue = hashName(name) % 5;
  const tops = ["#1f4b73", "#2d6a4f", "#6b3fa0", "#b45309", "#0f766e"];
  const skins = ["#f2c7a0", "#e8b48a", "#d9a074", "#f6d2b0", "#c98a62"];
  const shirts = ["#2563eb", "#0f766e", "#7c3aed", "#dc2626", "#0891b2"];
  const top = tops[hue];
  const skin = skins[hue];
  const shirt = shirts[hue];

  return (
    <div className="mx-auto mb-2 grid h-[52px] w-[52px] place-items-center overflow-hidden rounded-full bg-[#eaf5f2]">
      <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
        <circle cx="32" cy="32" r="32" fill="#eaf5f2" />
        <circle cx="32" cy="24" r="11" fill={skin} />
        {female ? (
          <path d="M16 28c3-12 29-12 32 0-4 8-28 8-32 0Z" fill={top} />
        ) : (
          <path d="M20 20c3-8 21-8 24 0v4H20v-4Z" fill={top} />
        )}
        <path d="M14 58c2-14 12-20 18-20s16 6 18 20" fill={shirt} />
        <circle cx="28" cy="24" r="1.2" fill="#2b2118" />
        <circle cx="36" cy="24" r="1.2" fill="#2b2118" />
        <path d="M29 29c2 2 4 2 6 0" stroke="#8a5a3a" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function CustomerPickerModal({
  isOpen,
  onClose,
  onSelect,
  selectedCustomerId,
  customers: initialCustomers,
}: CustomerPickerModalProps) {
  const [customers, setCustomers] = useState<CustomerPickerItem[]>(initialCustomers || []);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [letter, setLetter] = useState("সব");
  const [selectedId, setSelectedId] = useState<string | null>(selectedCustomerId || null);

  useEffect(() => {
    if (selectedCustomerId) setSelectedId(selectedCustomerId);
  }, [selectedCustomerId]);

  useEffect(() => {
    if (!isOpen) return;
    if (initialCustomers && initialCustomers.length > 0) {
      setCustomers(initialCustomers);
      return;
    }
    setLoading(true);
    fetch("/api/admin/customers")
      .then((r) => r.json())
      .then((d) => {
        if (d.customers) setCustomers(d.customers);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isOpen, initialCustomers]);

  const filteredCustomers = useMemo(() => {
    let list = customers || [];
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (c) =>
          c.name?.toLowerCase().includes(q) ||
          c.mobile?.includes(q) ||
          c.id?.toLowerCase().includes(q) ||
          customerCode(c.id, 0).toLowerCase().includes(q) ||
          (c.address && c.address.toLowerCase().includes(q))
      );
    }
    if (letter !== "সব") {
      list = list.filter((c) => firstLetter(c.name) === letter);
    }
    return list;
  }, [customers, search, letter]);

  const selectedCustomer = useMemo(
    () => (customers || []).find((c) => c.id === selectedId) || null,
    [customers, selectedId]
  );

  if (!isOpen) return null;

  function handleConfirm() {
    if (!selectedCustomer) return;
    onSelect(selectedCustomer);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 sm:items-center sm:p-4">
      <section className="flex max-h-[92vh] w-full max-w-[720px] flex-col rounded-t-[28px] bg-white px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3 shadow-2xl sm:rounded-[28px] sm:px-5 sm:py-5">
        <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-[#dbe7e3] sm:hidden" />

        <div className="flex items-center gap-3 border-b border-[#e0e9e6] pb-3">
          <div className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[16px] bg-[#eaf8f3] text-xl text-[#087f62]">
            👥
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-[18px] font-black text-[#173b35] sm:text-[22px]">{t("গ্রাহক নির্বাচন করুন")}</h2>
            <p className="m-0 text-[12px] text-[#7c8d89]">{t("নিচের তালিকা থেকে গ্রাহক নির্বাচন করুন")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-11 w-11 place-items-center rounded-2xl border border-[#dfe9e6] bg-white text-xl font-bold text-[#087f62]"
            aria-label={t("বন্ধ")}
          >
            ×
          </button>
        </div>

        <div className="mt-3 flex h-12 items-center rounded-[17px] border border-[#cfdfda] bg-white px-3">
          <span className="text-lg text-[#79908a]">⌕</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("নাম / মোবাইল / আইডি দিয়ে খুঁজুন")}
            className="h-full w-full border-0 bg-transparent px-2 text-[14px] text-[#173b35] outline-none placeholder:text-[#8aa09b]"
          />
        </div>

        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setLetter("সব")}
            className={`h-8 shrink-0 rounded-xl px-3 text-[12px] font-extrabold ${
              letter === "সব" ? "bg-[#087f62] text-white" : "border border-[#d2e2de] bg-white text-[#173b35]"
            }`}
          >
            {t("সব")}
          </button>
          {LETTERS.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setLetter(ch)}
              className={`h-8 min-w-8 shrink-0 rounded-xl px-2.5 text-[12px] font-extrabold ${
                letter === ch ? "bg-[#087f62] text-white" : "border border-[#d2e2de] bg-white text-[#173b35]"
              }`}
            >
              {ch}
            </button>
          ))}
        </div>

        <div className="mt-2 text-[13px] font-bold text-[#087f62]">
          {t("সকল গ্রাহক")} <span className="font-semibold text-[#83928f]">({filteredCustomers.length})</span>
        </div>

        <div className="mt-2 min-h-[180px] flex-1 overflow-y-auto pb-3">
          {loading ? (
            <div className="py-10 text-center text-xs font-bold text-[#7c8d89]">{t("গ্রাহক তালিকা লোড হচ্ছে...")}</div>
          ) : filteredCustomers.length === 0 ? (
            <div className="py-10 text-center text-xs font-bold text-[#7c8d89]">{t("কোন গ্রাহক পাওয়া যায়নি")}</div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
              {filteredCustomers.map((c, idx) => {
                const selected = c.id === selectedId;
                return (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`relative rounded-[18px] border-[1.5px] bg-white px-2 py-3 text-center ${
                      selected
                        ? "border-[#087f62] shadow-[0_0_0_2px_#dff3ed]"
                        : "border-[#dbe7e3]"
                    }`}
                  >
                    <span
                      className={`absolute right-2 top-2 grid h-[22px] w-[22px] place-items-center rounded-full text-[11px] font-black ${
                        selected
                          ? "border border-[#087f62] bg-[#087f62] text-white"
                          : "border border-[#b9cbc6] text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                    <Avatar name={c.name || "গ্রাহক"} photoUrl={c.photoUrl} />
                    <b className="block truncate px-1 text-[13px] font-black text-[#173b35]">{c.name}</b>
                    <small className="mt-0.5 block text-[11px] text-[#718580]">{c.mobile}</small>
                    <small className="mt-0.5 block text-[10px] font-bold text-[#83928f]">
                      {customerCode(c.id, idx)}
                    </small>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <footer className="flex gap-2.5 border-t border-[#e0e9e6] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="h-12 flex-1 rounded-[17px] border border-[#dbe7e3] bg-white text-[14px] font-extrabold text-[#173b35]"
          >
            {t("বাতিল")}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!selectedId}
            className="h-12 flex-[1.4] rounded-[17px] bg-[#087f62] text-[14px] font-extrabold text-white disabled:bg-[#a8d6cb]"
          >
            {t("✓ নির্বাচন করুন")}
          </button>
        </footer>
      </section>
    </div>
  );
}
