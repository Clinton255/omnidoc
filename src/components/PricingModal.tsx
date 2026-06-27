import React from "react";
import { User } from "../types";
import { X, Crown, CheckCircle2, Zap, ShieldCheck, ArrowRight } from "lucide-react";
import { PRICING_PLANS, FAQ_ITEMS } from "../data/tools";
import confetti from "canvas-confetti";

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onSelectPlan: (planId: "free" | "pro" | "enterprise") => void;
}

export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSelectPlan
}) => {
  if (!isOpen) return null;

  const handleUpgrade = (planId: "free" | "pro" | "enterprise") => {
    onSelectPlan(planId);
    if (planId === "pro" || planId === "enterprise") {
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-3xl max-w-5xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white p-8 text-center relative shrink-0">
          <button
            onClick={onClose}
            className="absolute right-6 top-6 p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Crown className="w-3.5 h-3.5 fill-amber-300" />
            <span>Daily Free Limit Exceeded or Upgrade Request</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-2">
            Unlock Unlimited Turbo Document Workflows
          </h2>
          <p className="text-slate-300 text-sm max-w-xl mx-auto">
            Merge, compress, and AI OCR massive documents up to 250MB with zero daily restrictions.
          </p>
        </div>

        {/* Plans Grid */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-8 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRICING_PLANS.map((plan) => {
              const isCurrent = currentUser?.plan === plan.id || (!currentUser && plan.id === "free");
              return (
                <div
                  key={plan.id}
                  className={`rounded-3xl p-6 flex flex-col justify-between transition-all relative ${
                    plan.highlight
                      ? "bg-gradient-to-b from-indigo-50/80 to-white border-2 border-indigo-600 shadow-xl ring-4 ring-indigo-100"
                      : "bg-white border border-slate-200 shadow-xs"
                  }`}
                >
                  {plan.highlight && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-full shadow-sm">
                      Most Popular
                    </div>
                  )}

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-extrabold text-slate-900 text-lg">{plan.name}</h3>
                      {isCurrent && (
                        <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase">
                          Current Tier
                        </span>
                      )}
                    </div>

                    <div className="text-3xl font-black text-slate-900 mb-2">
                      {plan.price} <span className="text-xs font-normal text-slate-500">/{plan.period}</span>
                    </div>
                    <p className="text-xs text-slate-500 mb-6 pb-4 border-b border-slate-100">{plan.desc}</p>

                    <ul className="space-y-3 text-xs text-slate-700 mb-8 font-medium">
                      {plan.features.map((feat, i) => (
                        <li key={i} className="flex items-center gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handleUpgrade(plan.id as any)}
                    disabled={isCurrent}
                    className={`w-full py-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      isCurrent
                        ? "bg-slate-100 text-slate-400 cursor-default"
                        : plan.highlight
                        ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md hover:shadow-lg"
                        : "bg-slate-900 hover:bg-slate-800 text-white shadow-xs"
                    }`}
                  >
                    {isCurrent ? "Current Plan" : `Upgrade to ${plan.name}`}
                    {!isCurrent && <ArrowRight className="w-3.5 h-3.5" />}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Quick FAQ Section inside modal */}
          <div className="border-t border-slate-200 pt-8">
            <h4 className="font-bold text-slate-900 text-center mb-6 text-base">Frequently Asked Questions</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              {FAQ_ITEMS.map((faq, idx) => (
                <div key={idx} className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-1.5">
                  <span className="font-bold text-slate-900 block">{faq.q}</span>
                  <p className="text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="bg-slate-50 border-t border-slate-200 px-8 py-4 flex flex-wrap items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>30-Day Money-Back Guarantee &bull; Cancel Anytime</span>
          </div>
          <button onClick={onClose} className="font-semibold text-slate-700 hover:underline cursor-pointer">
            Continue on Free Tier
          </button>
        </div>

      </div>
    </div>
  );
};
