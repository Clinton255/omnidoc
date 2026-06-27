import React from "react";
import { User } from "../types";
import { ShieldAlert, LayoutDashboard, Crown, LogIn, LogOut, FileText } from "lucide-react";

interface NavbarProps {
  currentUser: User | null;
  activeView: "home" | "dashboard" | "admin";
  setActiveView: (view: "home" | "dashboard" | "admin") => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenPricing: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeView,
  setActiveView,
  onOpenAuth,
  onLogout,
  onOpenPricing
}) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-40 px-4 sm:px-8 flex items-center justify-between shadow-xs">
      {/* Brand */}
      <div 
        onClick={() => setActiveView("home")} 
        className="flex items-center gap-2 font-bold text-xl text-indigo-600 cursor-pointer select-none"
      >
        <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-extrabold shadow-sm">
          <FileText className="w-5 h-5 text-white" />
        </div>
        <span className="tracking-tight text-slate-900">Omni<span className="text-indigo-600">Doc</span></span>
        <span className="hidden sm:inline-block bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-100 uppercase tracking-widest">
          SaaS
        </span>
      </div>

      {/* Nav Links */}
      <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
        <button 
          onClick={() => setActiveView("home")}
          className={`hover:text-indigo-600 transition-colors cursor-pointer ${activeView === "home" ? "text-indigo-600 font-semibold" : ""}`}
        >
          All PDF Tools
        </button>
        <button 
          onClick={onOpenPricing}
          className="hover:text-indigo-600 transition-colors cursor-pointer flex items-center gap-1"
        >
          <Crown className="w-3.5 h-3.5 text-amber-500" />
          Pricing
        </button>
        {currentUser?.role === "admin" && (
          <button 
            onClick={() => setActiveView("admin")}
            className={`hover:text-indigo-600 transition-colors cursor-pointer flex items-center gap-1.5 ${activeView === "admin" ? "text-indigo-600 font-semibold" : ""}`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            Admin Panel
          </button>
        )}
      </nav>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {currentUser ? (
          <div className="flex items-center gap-3">
            {/* Plan badge */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-md text-xs font-semibold text-slate-700 border border-slate-200">
              {currentUser.plan === "pro" ? (
                <>
                  <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span className="text-indigo-700 font-bold">PRO</span>
                </>
              ) : currentUser.plan === "enterprise" ? (
                <>
                  <Crown className="w-3.5 h-3.5 text-purple-600 fill-purple-600" />
                  <span className="text-purple-700 font-bold">ENTERPRISE</span>
                </>
              ) : (
                <span className="text-slate-500">FREE ({currentUser.dailyUsage}/3)</span>
              )}
            </div>

            <button
              onClick={() => setActiveView("dashboard")}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 cursor-pointer ${
                activeView === "dashboard"
                  ? "bg-indigo-50 text-indigo-600 border border-indigo-200 font-semibold"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>

            <button
              onClick={onLogout}
              title="Sign out"
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onOpenAuth}
              className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <LogIn className="w-4 h-4" />
              <span>Log In</span>
            </button>
            <button
              onClick={onOpenAuth}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-sm transition-all cursor-pointer hover:shadow"
            >
              Get Started Free
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
