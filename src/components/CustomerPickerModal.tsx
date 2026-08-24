"use client";
import React, { useState, useEffect, useMemo } from "react";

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
  const [filterType, setFilterType] = useState<"all" | "loan" | "savings" | "due">("all");
  const [selectedId, setSelectedId] = useState<string | null>(selectedCustomerId || null);
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  useEffect(() => {
    if (selectedCustomerId) setSelectedId(selectedCustomerId);
  }, [selectedCustomerId]);

  useEffect(() => {
    if (isOpen && (!initialCustomers || initialCustomers.length === 0)) {
      setLoading(true);
      fetch("/api/admin/customers")
        .then((r) => r.json())
        .then((d) => {
          if (d.customers) setCustomers(d.customers);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    } else if (initialCustomers && initialCustomers.length > 0) {
      setCustomers(initialCustomers);
    }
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
          (c.address && c.address.toLowerCase().includes(q))
      );
    }

    if (filterType === "loan") {
      list = list.filter((c) => (c.activeLoans || 0) > 0);
    } else if (filterType === "savings") {
      list = list.filter((c) => (c.savingBalance || 0) > 0);
    } else if (filterType === "due") {
      list = list.filter((c) => (c.totalDue || 0) > 0);
    }

    return list;
  }, [customers, search, filterType]);

  const recentCustomers = useMemo(() => {
    return (customers || []).slice(0, 5);
  }, [customers]);

  const selectedCustomer = useMemo(() => {
    return (customers || []).find((c) => c.id === selectedId) || null;
  }, [customers, selectedId]);

  if (!isOpen) return null;

  function handleConfirm() {
    if (selectedCustomer) {
      onSelect(selectedCustomer);
      onClose();
    }
  }

  // Predefined avatar avatars/colors for fun Bengali styling
  const avatarColors = [
    "bg-emerald-100 text-emerald-800",
    "bg-blue-100 text-blue-800",
    "bg-amber-100 text-amber-800",
    "bg-rose-100 text-rose-800",
    "bg-teal-100 text-teal-800",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div className="bg-white w-full max-w-2xl max-h-[92vh] rounded-[28px] p-4 sm:p-6 sm:pb-5 shadow-2xl flex flex-col border border-[#dfe9e5] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#eef3f1]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#eef9f4] text-[#087f55] grid place-items-center text-xl sm:text-2xl font-bold shadow-xs">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#17342d]">গ্রাহক নির্বাচন করুন</h2>
              <p className="text-[11px] text-[#687a75]">কালেকশন বা ঋণের জন্য গ্রাহক বাছাই করুন</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#f4f7f6] hover:bg-[#e4ece9] text-[#4e625c] grid place-items-center text-xl font-bold transition"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Search & Filter Row */}
        <div className="pt-3 pb-2 flex gap-2 sm:gap-3 relative">
          <div className="flex-1 relative flex items-center">
            <span className="absolute left-3.5 text-slate-400 text-base">🔍</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম/মোবাইল/আইডি দিয়ে খুঁজুন..."
              className="w-full h-12 pl-10 pr-3 rounded-2xl border border-[#cfdcd7] text-sm text-[#17342d] placeholder:text-slate-400 outline-none focus:border-[#087f55] focus:ring-2 focus:ring-[#087f55]/15 transition font-medium bg-[#fcfdfd]"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 text-xs bg-slate-200 text-slate-600 rounded-full w-5 h-5 flex items-center justify-center"
              >
                ✕
              </button>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setShowFilterMenu(!showFilterMenu)}
              className="h-12 px-3 sm:px-4 rounded-2xl border border-[#c7ddd4] bg-white text-[#087f55] font-extrabold text-xs sm:text-sm flex items-center gap-1.5 hover:bg-[#f3fbf7] transition"
            >
              <span>▽</span>
              <span>ফিল্টার</span>
            </button>

            {showFilterMenu && (
              <div className="absolute right-0 mt-2 w-44 bg-white rounded-2xl border border-[#dfe9e5] shadow-xl p-2 z-20 space-y-1">
                <button
                  onClick={() => { setFilterType("all"); setShowFilterMenu(false); }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition ${filterType === "all" ? "bg-[#eef9f4] text-[#087f55]" : "text-[#17342d] hover:bg-slate-50"}`}
                >
                  সকল গ্রাহক
                </button>
                <button
                  onClick={() => { setFilterType("loan"); setShowFilterMenu(false); }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition ${filterType === "loan" ? "bg-[#eef9f4] text-[#087f55]" : "text-[#17342d] hover:bg-slate-50"}`}
                >
                  চলমান ঋণধারী
                </button>
                <button
                  onClick={() => { setFilterType("due"); setShowFilterMenu(false); }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition ${filterType === "due" ? "bg-[#eef9f4] text-[#087f55]" : "text-[#17342d] hover:bg-slate-50"}`}
                >
                  বকেয়া গ্রাহক
                </button>
                <button
                  onClick={() => { setFilterType("savings"); setShowFilterMenu(false); }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition ${filterType === "savings" ? "bg-[#eef9f4] text-[#087f55]" : "text-[#17342d] hover:bg-slate-50"}`}
                >
                  সঞ্চয়ধারী
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4 my-2">
          {/* Recent Customers Section matching the design */}
          {!search && filterType === "all" && recentCustomers.length > 0 && (
            <div>
              <div className="flex items-center justify-between pb-1.5 border-b border-[#e3ebe8]">
                <h3 className="text-sm font-black text-[#087f55]">সর্বশেষ গ্রাহক</h3>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 sm:gap-3 mt-2.5">
                {recentCustomers.map((c, idx) => {
                  const isSel = c.id === selectedId;
                  const colorCls = avatarColors[idx % avatarColors.length];
                  return (
                    <div
                      key={`recent-${c.id}`}
                      onClick={() => setSelectedId(c.id)}
                      className={`relative border rounded-2xl p-2.5 text-center cursor-pointer transition flex flex-col items-center justify-center ${
                        isSel
                          ? "border-2 border-[#087f55] bg-[#f3fbf7] shadow-xs"
                          : "border-[#dfe9e5] bg-white hover:border-[#087f55]/50"
                      }`}
                    >
                      {isSel && (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#087f55] text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
                          ✓
                        </span>
                      )}
                      <div className={`w-11 h-11 rounded-full grid place-items-center text-lg font-black ${colorCls} mb-1.5 shadow-xs`}>
                        {c.name ? c.name[0] : "গ"}
                      </div>
                      <span className="text-xs font-black text-[#17342d] truncate w-full block">
                        {c.name}
                      </span>
                      <span className="text-[10px] text-[#687a75] font-semibold block truncate w-full mt-0.5">
                        {c.mobile}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* All Customers List matching the design */}
          <div>
            <div className="flex items-center justify-between pb-1.5 border-b border-[#e3ebe8]">
              <h3 className="text-sm font-black text-[#087f55]">
                সকল গ্রাহক <span className="text-xs text-[#687a75] font-normal">({filteredCustomers.length})</span>
              </h3>
            </div>

            {loading ? (
              <div className="py-8 text-center text-xs text-[#687a75] font-bold">গ্রাহক তালিকা লোড হচ্ছে...</div>
            ) : filteredCustomers.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#687a75] font-bold">কোন গ্রাহক পাওয়া যায়নি</div>
            ) : (
              <div className="grid gap-2 mt-2.5">
                {filteredCustomers.map((c) => {
                  const isSel = c.id === selectedId;
                  return (
                    <div
                      key={c.id}
                      onClick={() => setSelectedId(c.id)}
                      className={`border rounded-2xl p-3 sm:p-3.5 flex items-center gap-3 sm:gap-4 cursor-pointer transition ${
                        isSel
                          ? "border-2 border-[#087f55] bg-[#f4fbf8] shadow-xs"
                          : "border-[#dfe9e5] bg-white hover:border-[#087f55]/40"
                      }`}
                    >
                      <div className="w-11 h-11 rounded-2xl bg-[#eef9f4] text-[#087f55] grid place-items-center text-xl font-bold shrink-0">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>

                      <div className="flex-1 min-w-0">
                        <strong className="block text-xs sm:text-sm font-black text-[#17342d] truncate">
                          {c.name}
                        </strong>
                        <span className="block text-[11px] text-[#66746f] truncate font-mono mt-0.5">
                          C-{c.id}
                        </span>
                        <span className="block text-xs text-[#087f55] font-black mt-0.5">
                          {c.mobile}
                        </span>
                      </div>

                      {/* Selection radio or indicator */}
                      <div className="flex items-center gap-2">
                        {isSel && (
                          <div className="w-6 h-6 rounded-full bg-[#087f55] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                            ✓
                          </div>
                        )}
                        <span className="text-xl text-[#087f55] font-bold">›</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Confirm Button matching the design */}
        <div className="pt-2 border-t border-[#eef3f1]">
          <button
            onClick={handleConfirm}
            disabled={!selectedId}
            className="w-full h-12 sm:h-14 rounded-2xl bg-[#087f55] hover:bg-[#066846] disabled:opacity-40 disabled:hover:bg-[#087f55] text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition duration-150 active:scale-[0.99]"
          >
            <span>✓</span>
            <span>নির্বাচিত গ্রাহক ব্যবহার করুন</span>
          </button>
        </div>
      </div>
    </div>
  );
}
