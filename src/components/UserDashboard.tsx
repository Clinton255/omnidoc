import React, { useState } from "react";
import { User, ProcessedHistoryItem, Invoice } from "../types";
import { Crown, Zap, ShieldCheck, History, CreditCard, FileText, Download, CheckCircle, ArrowRight } from "lucide-react";
import { PRICING_PLANS } from "../data/tools";

interface UserDashboardProps {
  currentUser: User;
  historyItems: ProcessedHistoryItem[];
  onUpgradePlan: (planId: "free" | "pro" | "enterprise") => void;
  onOpenPricing: () => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  currentUser,
  historyItems,
  onUpgradePlan,
  onOpenPricing
}) => {
  const [activeTab, setActiveTab] = useState<"overview" | "history" | "billing">("overview");

  const mockInvoices: Invoice[] = [
    { id: "INV-2026-001", date: "Jun 01, 2026", amountFormatted: "$12.00", planName: "Pro Unlimited Monthly", status: "paid" },
    { id: "INV-2026-002", date: "May 01, 2026", amountFormatted: "$12.00", planName: "Pro Unlimited Monthly", status: "paid" }
  ];

  const isUnlimited = currentUser.plan === "pro" || currentUser.plan === "enterprise";
  const currentPlanConfig = PRICING_PLANS.find(p => p.id === currentUser.plan) || PRICING_PLANS[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 animate-fade-in">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 text-white shadow-xl mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-bold uppercase tracking-wider">
              Member Account
            </span>
            <span className="text-slate-400 text-xs font-mono">ID: {currentUser.id}</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">{currentUser.name}</h1>
          <p className="text-slate-300 text-sm">{currentUser.email}</p>
        </div>

        <div className="relative z-10 bg-white/10 backdrop-blur-md border border-white/20 p-5 rounded-2xl flex items-center gap-4 min-w-64">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
            <Crown className="w-6 h-6 fill-amber-300 text-amber-300" />
          </div>
          <div>
            <span className="text-xs text-slate-300 block uppercase font-semibold tracking-wider">Current Tier</span>
            <span className="text-lg font-bold text-white uppercase">{currentUser.plan} PLAN</span>
            {!isUnlimited && (
              <button 
                onClick={onOpenPricing}
                className="text-xs text-amber-300 hover:text-amber-200 font-bold block underline mt-0.5 cursor-pointer"
              >
                Upgrade to Pro &rarr;
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200 mb-8">
        <button
          onClick={() => setActiveTab("overview")}
          className={`pb-3 px-2 text-sm font-semibold transition-all cursor-pointer border-b-2 flex items-center gap-2 ${
            activeTab === "overview" 
              ? "border-indigo-600 text-indigo-600" 
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <Zap className="w-4 h-4" /> Overview & Usage
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`pb-3 px-2 text-sm font-semibold transition-all cursor-pointer border-b-2 flex items-center gap-2 ${
            activeTab === "history" 
              ? "border-indigo-600 text-indigo-600" 
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <History className="w-4 h-4" /> Converted History ({historyItems.length})
        </button>
        <button
          onClick={() => setActiveTab("billing")}
          className={`pb-3 px-2 text-sm font-semibold transition-all cursor-pointer border-b-2 flex items-center gap-2 ${
            activeTab === "billing" 
              ? "border-indigo-600 text-indigo-600" 
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <CreditCard className="w-4 h-4" /> Subscription & Billing
        </button>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Daily Usage Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 md:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-900 text-base">Daily Processing Allowance</h3>
              <span className="text-xs text-slate-400">Resets daily at midnight UTC</span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm font-semibold">
                <span className="text-slate-700">Conversions Today</span>
                <span className="text-indigo-600">
                  {isUnlimited ? "Unlimited" : `${currentUser.dailyUsage} / 3 Tasks Used`}
                </span>
              </div>
              <div className="bg-slate-100 h-3 w-full rounded-full overflow-hidden border border-slate-200">
                <div 
                  className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                  style={{ width: isUnlimited ? "100%" : `${Math.min(100, (currentUser.dailyUsage / 3) * 100)}%` }}
                />
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-xs text-slate-600 space-y-2">
              <p className="font-medium text-slate-800">
                {isUnlimited ? "🌟 You have full unrestricted access to all tools and AI OCR." : "⚠️ Free accounts are limited to 3 document tasks per day."}
              </p>
              {!isUnlimited && (
                <button
                  onClick={onOpenPricing}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  Upgrade to Pro Unlimited ($12/mo) <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Quick Stats Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-4">Security Profile</h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Local Encryption</span>
                <span className="text-emerald-600 font-bold flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">File Auto-Purge</span>
                <span className="text-slate-800 font-bold">Immediate (RAM only)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Role Authority</span>
                <span className="uppercase font-mono bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-bold">{currentUser.role}</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Tab 2: History */}
      {activeTab === "history" && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Your Processed Files</h3>
              <p className="text-xs text-slate-500">Files processed in current browser session</p>
            </div>
          </div>

          {historyItems.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <FileText className="w-10 h-10 mx-auto opacity-40" />
              <p className="text-sm font-medium">No files converted yet today.</p>
              <button 
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="text-indigo-600 text-xs font-bold hover:underline cursor-pointer"
              >
                Try a tool now &rarr;
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {historyItems.map((item) => (
                <div key={item.id} className="p-4 sm:px-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-semibold text-slate-800 text-sm truncate">{item.fileName}</h4>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded font-medium">{item.toolTitle}</span>
                        <span>&bull;</span>
                        <span>{item.fileSizeFormatted}</span>
                        <span>&bull;</span>
                        <span>{item.createdAt}</span>
                      </div>
                    </div>
                  </div>

                  {item.blobUrl && (
                    <a
                      href={item.blobUrl}
                      download={item.fileName}
                      className="px-3.5 py-2 bg-slate-900 hover:bg-indigo-600 text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 ml-4"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Billing */}
      {activeTab === "billing" && (
        <div className="space-y-8">
          
          {/* Current Subscription Box */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Active Plan</span>
              <h3 className="text-2xl font-extrabold text-slate-900">{currentPlanConfig.name}</h3>
              <p className="text-sm text-slate-600">{currentPlanConfig.desc}</p>
            </div>

            <div className="flex items-center gap-3">
              {currentUser.plan !== "pro" ? (
                <button
                  onClick={() => onUpgradePlan("pro")}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <Crown className="w-4 h-4 text-amber-300" />
                  <span>Upgrade to Pro ($12/mo)</span>
                </button>
              ) : (
                <button
                  onClick={() => onUpgradePlan("free")}
                  className="px-4 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-700 font-semibold rounded-xl text-xs transition-all cursor-pointer border border-slate-200"
                >
                  Cancel Pro Subscription
                </button>
              )}
            </div>
          </div>

          {/* Features Comparison Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRICING_PLANS.map((p) => (
              <div 
                key={p.id}
                className={`bg-white rounded-2xl p-6 border flex flex-col justify-between ${
                  p.id === currentUser.plan 
                    ? "border-2 border-indigo-600 ring-4 ring-indigo-50 shadow-md" 
                    : "border-slate-200 shadow-2xs opacity-90"
                }`}
              >
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-slate-900 text-lg">{p.name}</span>
                    {p.id === currentUser.plan && (
                      <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="text-3xl font-black text-slate-900 mb-4">
                    {p.price} <span className="text-xs font-normal text-slate-500">/{p.period}</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-600 mb-6">
                    {p.features.map((feat, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => onUpgradePlan(p.id as any)}
                  disabled={p.id === currentUser.plan}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    p.id === currentUser.plan
                      ? "bg-slate-100 text-slate-400 cursor-default"
                      : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
                  }`}
                >
                  {p.id === currentUser.plan ? "Active Plan" : `Switch to ${p.name}`}
                </button>
              </div>
            ))}
          </div>

          {/* Invoices List */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
            <div className="p-6 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base">Billing Invoices</h3>
            </div>
            {currentUser.plan === "free" ? (
              <div className="p-8 text-center text-slate-500 text-sm">
                No billing history on Free Starter plan.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 text-sm">
                {mockInvoices.map((inv) => (
                  <div key={inv.id} className="p-4 sm:px-6 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800 block">{inv.planName}</span>
                      <span className="text-xs text-slate-500 font-mono">{inv.id} &bull; {inv.date}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-slate-900">{inv.amountFormatted}</span>
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded uppercase">
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
