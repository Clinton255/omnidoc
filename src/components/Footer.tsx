import React from "react";
import { Activity } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="h-16 border-t border-slate-200 px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 bg-white mt-auto shrink-0 gap-2 py-4">
      <div className="font-medium">
        &copy; {new Date().getFullYear()} OmniDoc SaaS Platform. All rights reserved.
      </div>

      <div className="flex flex-wrap items-center gap-4 sm:gap-6 font-medium">
        <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-slate-900 transition-colors cursor-pointer">
          Privacy Policy
        </a>
        <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-slate-900 transition-colors cursor-pointer">
          Terms of Service
        </a>
        <a href="#api" onClick={(e) => e.preventDefault()} className="hover:text-slate-900 transition-colors cursor-pointer">
          API Docs
        </a>
        <div className="flex items-center gap-1.5 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 select-none">
          <Activity className="w-3 h-3 text-emerald-600 animate-pulse" />
          <span>Status: <span className="text-emerald-600 font-bold">All Systems Operational</span></span>
        </div>
      </div>
    </footer>
  );
};
