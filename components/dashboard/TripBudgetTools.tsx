"use client";

import React, { useState, useEffect, useMemo } from "react";
import { ArrowLeftRight, Plus, Trash2, Users, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

const EXPENSES_KEY = "travelkin-shared-expenses-v1";

type CurrencyCode = "GBP" | "EUR" | "USD" | "PHP" | "THB" | "VND" | "IDR" | "MYR";

// Reference exchange rates against 1 GBP (clearly marked as approximate offline guides)
const APPROX_RATES_FROM_GBP: Record<CurrencyCode, { rate: number; symbol: string; name: string }> = {
  GBP: { rate: 1, symbol: "£", name: "British Pound" },
  EUR: { rate: 1.19, symbol: "€", name: "Euro" },
  USD: { rate: 1.27, symbol: "$", name: "US Dollar" },
  PHP: { rate: 74, symbol: "₱", name: "Philippine Peso" },
  THB: { rate: 44, symbol: "฿", name: "Thai Baht" },
  VND: { rate: 32000, symbol: "₫", name: "Vietnamese Dong" },
  IDR: { rate: 20200, symbol: "Rp", name: "Indonesian Rupiah" },
  MYR: { rate: 5.7, symbol: "RM", name: "Malaysian Ringgit" },
};

interface SharedExpense {
  id: string;
  title: string;
  amount: number;
  currency: CurrencyCode;
  paidBy: string;
  splitBetween: string[];
  createdAt: string;
}

const DEFAULT_MEMBERS = ["You"];

export function TripBudgetTools() {
  // Converter state
  const [amountInput, setAmountInput] = useState("25");
  const [fromCurrency, setFromCurrency] = useState<CurrencyCode>("GBP");
  const [toCurrency, setToCurrency] = useState<CurrencyCode>("PHP");
  const [customRate, setCustomRate] = useState<string>("");

  // Expense splitter state
  const [members, setMembers] = useState<string[]>(DEFAULT_MEMBERS);
  const [newMemberName, setNewMemberName] = useState("");
  const [expenses, setExpenses] = useState<SharedExpense[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("GBP");
  const [paidBy, setPaidBy] = useState("You");
  const [selectedSplit, setSelectedSplit] = useState<string[]>(DEFAULT_MEMBERS);
  const [liveRates, setLiveRates] = useState<Record<CurrencyCode, number>>({
    GBP: APPROX_RATES_FROM_GBP.GBP.rate,
    EUR: APPROX_RATES_FROM_GBP.EUR.rate,
    USD: APPROX_RATES_FROM_GBP.USD.rate,
    PHP: APPROX_RATES_FROM_GBP.PHP.rate,
    THB: APPROX_RATES_FROM_GBP.THB.rate,
    VND: APPROX_RATES_FROM_GBP.VND.rate,
    IDR: APPROX_RATES_FROM_GBP.IDR.rate,
    MYR: APPROX_RATES_FROM_GBP.MYR.rate,
  });
  const [rateSource, setRateSource] = useState<"loading" | "live" | "cached" | "fallback">("loading");
  const [rateUpdatedAt, setRateUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(EXPENSES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.expenses)) setExpenses(parsed.expenses);
        if (Array.isArray(parsed.members) && parsed.members.length > 0) {
          setMembers(parsed.members);
          setSelectedSplit(parsed.members);
        }
      }
    } catch {
      // Ignore storage errors
    }

    let cancelled = false;
    fetch("/api/fx")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || !data?.rates) return;
        setLiveRates((prev) => ({ ...prev, ...data.rates }));
        setRateSource(data.source === "live" ? "live" : data.source === "cached" ? "cached" : "fallback");
        setRateUpdatedAt(typeof data.updatedAt === "string" ? data.updatedAt : null);
      })
      .catch(() => {
        if (!cancelled) setRateSource("fallback");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const persist = (nextExpenses: SharedExpense[], nextMembers: string[]) => {
    setExpenses(nextExpenses);
    setMembers(nextMembers);
    try {
      localStorage.setItem(
        EXPENSES_KEY,
        JSON.stringify({ expenses: nextExpenses, members: nextMembers })
      );
    } catch {
      // Ignore storage errors
    }
  };

  const defaultPairRate = liveRates[toCurrency] / liveRates[fromCurrency];
  const effectiveRate =
    customRate.trim() !== "" && Number(customRate) > 0
      ? Number(customRate)
      : defaultPairRate;
  const numericAmount = Number(amountInput) || 0;
  const convertedValue = numericAmount * effectiveRate;

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setCustomRate("");
  };

  const handleAddMember = () => {
    const clean = newMemberName.trim();
    if (!clean || members.some((m) => m.toLowerCase() === clean.toLowerCase())) return;
    const nextMembers = [...members, clean];
    persist(expenses, nextMembers);
    setSelectedSplit((prev) => [...prev, clean]);
    setNewMemberName("");
  };

  const handleRemoveMember = (name: string) => {
    if (name === "You") return;
    const isReferenced = expenses.some(
      (exp) => exp.paidBy === name || exp.splitBetween.includes(name)
    );
    if (isReferenced) return;
    const nextMembers = members.filter((m) => m !== name);
    persist(expenses, nextMembers);
    setSelectedSplit((prev) => prev.filter((m) => m !== name));
    if (paidBy === name) setPaidBy("You");
  };

  const toggleSplitMember = (name: string) => {
    setSelectedSplit((prev) =>
      prev.includes(name) ? prev.filter((m) => m !== name) : [...prev, name]
    );
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || !Number.isFinite(num) || num <= 0 || selectedSplit.length === 0) {
      return;
    }
    const next: SharedExpense = {
      id: `exp-${Date.now()}`,
      title: title.trim(),
      amount: num,
      currency,
      paidBy,
      splitBetween: selectedSplit,
      createdAt: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
    };
    persist([next, ...expenses], members);
    setTitle("");
    setAmount("");
  };

  const handleDeleteExpense = (id: string) => {
    persist(expenses.filter((e) => e.id !== id), members);
  };

  // Convert all expenses into GBP equivalents to compute net balances across mixed currencies
  const balancesInGbp = useMemo(() => {
    const map: Record<string, number> = {};
    members.forEach((m) => {
      map[m] = 0;
    });
    for (const exp of expenses) {
      const rate = liveRates[exp.currency] || 1;
      const totalGbp = exp.amount / rate;
      const share = totalGbp / Math.max(1, exp.splitBetween.length);
      map[exp.paidBy] = (map[exp.paidBy] || 0) + totalGbp;
      for (const person of exp.splitBetween) {
        map[person] = (map[person] || 0) - share;
      }
    }
    return map;
  }, [expenses, members, liveRates]);

  const totalSpentGbp = useMemo(
    () =>
      expenses.reduce((sum, exp) => {
        const rate = liveRates[exp.currency] || 1;
        return sum + exp.amount / rate;
      }, 0),
    [expenses, liveRates]
  );

  // Build simple "who owes whom" settlements
  const settlements = useMemo(() => {
    const debtors: { name: string; amount: number }[] = [];
    const creditors: { name: string; amount: number }[] = [];

    Object.entries(balancesInGbp).forEach(([name, bal]) => {
      if (bal < -0.01) debtors.push({ name, amount: -bal });
      if (bal > 0.01) creditors.push({ name, amount: bal });
    });

    debtors.sort((a, b) => b.amount - a.amount);
    creditors.sort((a, b) => b.amount - a.amount);

    const results: { from: string; to: string; amount: number }[] = [];
    let i = 0;
    let j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amount, creditors[j].amount);
      if (pay > 0.01) {
        results.push({ from: debtors[i].name, to: creditors[j].name, amount: pay });
      }
      debtors[i].amount -= pay;
      creditors[j].amount -= pay;
      if (debtors[i].amount <= 0.01) i++;
      if (creditors[j].amount <= 0.01) j++;
    }
    return results;
  }, [balancesInGbp]);

  const formatMoney = (val: number, code: CurrencyCode) => {
    const sym = APPROX_RATES_FROM_GBP[code].symbol;
    const isLarge = code === "VND" || code === "IDR";
    return `${sym}${val.toLocaleString("en-GB", {
      minimumFractionDigits: isLarge ? 0 : 2,
      maximumFractionDigits: isLarge ? 0 : 2,
    })}`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      <div className="space-y-1.5">
        <h2 className="text-3xl text-slate font-bold">Currency &amp; Shared Costs</h2>
        <p className="text-slate/65 text-sm font-medium">
          Convert local prices offline and track who paid for boats, vans, or shared dinners. Saved on this device.
        </p>
      </div>

      {/* Currency Converter */}
      <section className="bg-white border border-slate/10 rounded-2xl p-6 md:p-7 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate/10 pb-3.5">
          <h3 className="text-base font-bold text-slate">Currency Converter</h3>
          <span className="text-xs font-medium text-slate/60">
            {rateSource === "live"
              ? `Live exchange rates${rateUpdatedAt ? ` · ${new Date(rateUpdatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ""}`
              : rateSource === "cached"
              ? "Recent cached exchange rates"
              : rateSource === "loading"
              ? "Checking live exchange rates..."
              : "Offline reference rates · edit rate below if needed"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          <div className="space-y-1.5">
            <label htmlFor="conv-amount" className="text-xs font-bold text-slate/70">
              Amount
            </label>
            <div className="flex gap-2">
              <input
                id="conv-amount"
                type="number"
                min="0"
                step="any"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-base font-bold text-slate tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
              />
              <select
                aria-label="From currency"
                value={fromCurrency}
                onChange={(e) => {
                  setFromCurrency(e.target.value as CurrencyCode);
                  setCustomRate("");
                }}
                className="px-3 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm font-bold text-slate"
              >
                {(Object.keys(APPROX_RATES_FROM_GBP) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={swapCurrencies}
            aria-label="Swap currencies"
            className="p-3 rounded-xl border border-slate/15 hover:bg-slate/5 text-slate transition-colors self-center md:self-end"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <div className="space-y-1.5">
            <label htmlFor="conv-to" className="text-xs font-bold text-slate/70">
              Converted Total
            </label>
            <div className="flex gap-2">
              <div
                id="conv-to"
                className="flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-slate/5 border border-slate/10 text-base font-extrabold text-slate tabular-nums"
              >
                {formatMoney(convertedValue, toCurrency)}
              </div>
              <select
                aria-label="To currency"
                value={toCurrency}
                onChange={(e) => {
                  setToCurrency(e.target.value as CurrencyCode);
                  setCustomRate("");
                }}
                className="px-3 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm font-bold text-slate"
              >
                {(Object.keys(APPROX_RATES_FROM_GBP) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate/65">
          <span className="tabular-nums font-medium">
            1 {fromCurrency} ≈{" "}
            {effectiveRate >= 100
              ? Math.round(effectiveRate).toLocaleString("en-GB")
              : effectiveRate.toFixed(4)}{" "}
            {toCurrency}
          </span>
          <div className="flex items-center gap-2">
            <label htmlFor="custom-rate" className="font-medium">
              Custom rate:
            </label>
            <input
              id="custom-rate"
              type="number"
              min="0"
              step="any"
              value={customRate}
              onChange={(e) => setCustomRate(e.target.value)}
              placeholder={defaultPairRate >= 10 ? defaultPairRate.toFixed(1) : defaultPairRate.toFixed(3)}
              className="w-28 px-2.5 py-1 rounded-lg bg-[#F8F9FA] border border-slate/10 text-xs font-semibold text-slate tabular-nums"
            />
          </div>
        </div>
      </section>

      {/* Shared Expense Splitter */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Add Expense Form */}
          <form
            onSubmit={handleAddExpense}
            className="bg-white border border-slate/10 rounded-2xl p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate/10 pb-3">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-slate/70" />
                <h3 className="text-base font-bold text-slate">Add Shared Expense</h3>
              </div>
              <span className="text-xs font-semibold text-slate/60 tabular-nums">
                Total: {formatMoney(totalSpentGbp, "GBP")}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-1 space-y-1">
                <label htmlFor="exp-title" className="text-xs font-bold text-slate/70">
                  Item
                </label>
                <input
                  id="exp-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Boat split"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="exp-amount" className="text-xs font-bold text-slate/70">
                  Amount
                </label>
                <div className="flex gap-1.5">
                  <input
                    id="exp-amount"
                    type="number"
                    required
                    min="0.01"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full min-w-0 px-3 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate tabular-nums"
                  />
                  <select
                    aria-label="Expense currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    className="px-2 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-xs font-bold text-slate"
                  >
                    {(Object.keys(APPROX_RATES_FROM_GBP) as CurrencyCode[]).map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label htmlFor="exp-paidby" className="text-xs font-bold text-slate/70">
                  Paid by
                </label>
                <select
                  id="exp-paidby"
                  value={paidBy}
                  onChange={(e) => setPaidBy(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm font-medium text-slate"
                >
                  {members.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate/70 block">Split equally between:</span>
              <div className="flex flex-wrap gap-2">
                {members.map((m) => {
                  const active = selectedSplit.includes(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleSplitMember(m)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors",
                        active
                          ? "bg-slate text-white border-slate"
                          : "bg-[#F8F9FA] text-slate/65 border-slate/10 hover:text-slate"
                      )}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={selectedSplit.length === 0}
              className="px-5 py-2.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-40"
            >
              <Plus className="w-4 h-4" />
              <span>Add Expense</span>
            </button>
          </form>

          {/* Expense History */}
          <section className="bg-white border border-slate/10 rounded-2xl p-6 shadow-sm space-y-3">
            <h3 className="text-base font-bold text-slate">Expense Log</h3>
            {expenses.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate/60 font-medium">
                No shared costs logged yet. Add a boat ride, taxi, or group dinner above to start splitting.
              </p>
            ) : (
              <ul className="divide-y divide-slate/10">
                {expenses.map((exp) => (
                  <li key={exp.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate truncate">{exp.title}</p>
                      <p className="text-xs text-slate/60 font-medium">
                        Paid by {exp.paidBy} · Split {exp.splitBetween.length} ways · {exp.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-slate tabular-nums">
                        {formatMoney(exp.amount, exp.currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteExpense(exp.id)}
                        aria-label={`Delete ${exp.title}`}
                        className="p-1.5 rounded-lg text-slate/45 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right Column: Group & Settle Up */}
        <div className="space-y-6">
          <section className="bg-white border border-slate/10 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate/10 pb-3">
              <Users className="w-4 h-4 text-slate/70" />
              <h3 className="text-base font-bold text-slate">Group Members</h3>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddMember();
                  }
                }}
                placeholder="Add name..."
                maxLength={24}
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#F8F9FA] border border-slate/10 text-xs font-medium text-slate"
              />
              <button
                type="button"
                onClick={handleAddMember}
                className="px-3 py-2 rounded-xl bg-slate text-white text-xs font-bold hover:bg-slate/90 transition-colors"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {members.map((m) => {
                const canRemove =
                  m !== "You" &&
                  !expenses.some((exp) => exp.paidBy === m || exp.splitBetween.includes(m));
                return (
                  <span
                    key={m}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8F9FA] border border-slate/10 text-xs font-semibold text-slate"
                  >
                    <span>{m}</span>
                    {canRemove && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(m)}
                        aria-label={`Remove ${m}`}
                        className="text-slate/45 hover:text-red-600 transition-colors leading-none font-bold"
                      >
                        ×
                      </button>
                    )}
                  </span>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-slate/10 rounded-2xl p-6 shadow-sm space-y-3">
            <h3 className="text-base font-bold text-slate border-b border-slate/10 pb-3">
              Who Owes Who
            </h3>
            {settlements.length === 0 ? (
              <p className="text-xs text-slate/65 font-medium">
                Everyone is settled up. Balances are shown in approximate GBP equivalents.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {settlements.map((s) => (
                  <li
                    key={`${s.from}-${s.to}`}
                    className="p-3 rounded-xl bg-[#F8F9FA] border border-slate/10 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-semibold text-slate">
                      <strong>{s.from}</strong> pays <strong>{s.to}</strong>
                    </span>
                    <span className="font-extrabold text-sunset-dark tabular-nums shrink-0">
                      {formatMoney(s.amount, "GBP")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
