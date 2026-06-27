import React from "react";
import { User, CategoryType } from "../types";
import { Sparkles, ArrowRight, ShieldCheck, Zap, Lock } from "lucide-react";

interface HeroProps {
  currentUser: User | null;
  selectedCategory: CategoryType;
  setSelectedCategory: (cat: CategoryType) => void;
  onOpenPricing: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  currentUser,
  selectedCategory,
  setSelectedCategory,
  onOpenPricing
}) => {
  const usageCount = currentUser ? currentUser.dailyUsage : 1;
  const isUnlimited = currentUser?.plan === "pro" || currentUser?.plan === "enterprise";
  const progressPercent = isUnlimited ? 100 : Math.min(100, (usageCount / 3) * 100);

  const categories: { id: CategoryType; label: string }[] = [
    { id: "all", label: "All Tools" },
    { id: "organize", label: "Organize PDF" },
    { id: "optimize", label: "Optimize & Compress" },
    { id: "convert", label: "Convert to/from PDF" },
    { id: "ai", label: "AI Smart OCR" },
  ];

  return (
    <section className="bg-gradient-to-b from-slate-50 to-white pt-10 pb-8 px-4 sm:px-8 border-b border-slate-100 text-center">
      <div className="max-w-4xl mx-auto">
        {/* Banner Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-700 text-xs font-semibold mb-6 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
          <span>Next-Gen WebAssembly Client-Side Document Suite</span>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
          Every PDF & Image Tool You Need, <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
            100% Secure in Your Browser
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
          Merge, split, compress, convert, and OCR documents with zero cloud upload lag. 
          Use any tool 3 times per day free, or upgrade for unlimited turbo workflows.
        </p>

        {/* Daily Usage Banner */}
        <div className="bg-blue-50/80 border border-blue-200/80 px-6 py-3.5 rounded-2xl inline-flex flex-wrap items-center justify-center gap-4 text-sm max-w-lg mx-auto mb-8 shadow-xs">
          {isUnlimited ? (
            <div className="flex items-center gap-2 text-indigo-900 font-medium">
              <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Status: <strong className="text-indigo-600 uppercase font-bold">{currentUser?.plan} PLAN</strong> (Unlimited Tasks Unlocked)</span>
            </div>
          ) : (
            <>
              <span className="text-slate-700 font-medium">
                Daily Free Limit: <strong className="text-indigo-600 font-bold">{usageCount} / 3 Tasks Used</strong>
              </span>
              <div className="bg-blue-100 h-2.5 w-28 rounded-full overflow-hidden border border-blue-200">
                <div 
                  className="bg-indigo-600 h-full transition-all duration-500 rounded-full" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <button 
                onClick={onOpenPricing}
                className="text-indigo-600 hover:text-indigo-800 font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                Upgrade to Pro <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>

        {/* Value Props Row */}
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-slate-500 mb-10 font-medium">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Client-side Privacy</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Instant Processing</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-indigo-600" />
            <span>No File Retention</span>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto pt-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? "bg-slate-900 text-white shadow-sm font-semibold"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
