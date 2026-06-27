import React, { useState } from "react";
import { User } from "../types";
import { X, Lock, Mail, User as UserIcon, LogIn, ArrowRight, ShieldCheck, Sparkles, Crown } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  if (!isOpen) return null;

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isAdminMode, setIsAdminMode] = useState(false);

  const demoAccounts: User[] = [
    { id: "usr_free", name: "Alex Morgan", email: "free@docuflow.io", role: "user", plan: "free", dailyUsage: 1, lastReset: new Date().toISOString().split("T")[0] },
    { id: "usr_pro", name: "Sarah Jenkins", email: "pro@docuflow.io", role: "user", plan: "pro", dailyUsage: 14, lastReset: new Date().toISOString().split("T")[0] }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdminMode || email.toLowerCase() === "admin@docuflow.io" || email.toLowerCase() === "admin") {
      const adminUser: User = {
        id: "usr_admin",
        name: "Marcus Vance",
        email: "admin@docuflow.io",
        role: "admin",
        plan: "enterprise",
        dailyUsage: 42,
        lastReset: new Date().toISOString().split("T")[0]
      };
      onLoginSuccess(adminUser);
      return;
    }
    // Match demo or create new
    const found = demoAccounts.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      onLoginSuccess(found);
    } else {
      const newUser: User = {
        id: `usr_${Date.now()}`,
        name: name || email.split("@")[0] || "OmniDoc User",
        email: email || "user@docuflow.io",
        role: "user",
        plan: "free",
        dailyUsage: 0,
        lastReset: new Date().toISOString().split("T")[0]
      };
      onLoginSuccess(newUser);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Lock className="w-4 h-4 text-indigo-600" />
            <span>{isAdminMode ? "Administrator Portal Login" : isSignUp ? "Create Free SaaS Account" : "Sign In to OmniDoc"}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          
          {isAdminMode ? (
            <div className="bg-slate-900 text-white p-4 rounded-2xl text-xs space-y-2 border border-slate-700 shadow-lg animate-fade-in">
              <div className="flex items-center justify-between font-bold text-amber-400 border-b border-slate-800 pb-2">
                <span className="flex items-center gap-1.5"><Crown className="w-4 h-4 text-amber-400" /> Control Plane Admin Access</span>
                <button
                  type="button"
                  onClick={() => { setEmail("admin@docuflow.io"); setPassword("admin123"); }}
                  className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-md font-mono text-[10px] uppercase cursor-pointer transition-colors shadow-xs"
                >
                  Auto-Fill Admin
                </button>
              </div>
              <div className="font-mono text-slate-300 text-[11px] space-y-1">
                <div>Email: <strong className="text-white select-all">admin@docuflow.io</strong></div>
                <div>Password: <strong className="text-white select-all">admin123</strong></div>
              </div>
              <p className="text-[10px] text-slate-400 font-sans italic pt-1">
                Restricted to authorized administrators. Grants full access to user management, MRR telemetry, and system metrics.
              </p>
            </div>
          ) : (
            <>
              {/* Instant Demo Login Buttons */}
              <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4 space-y-2.5">
                <span className="text-[11px] font-bold text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Instant Demo Tester Switch
                </span>

                <div className="grid grid-cols-2 gap-2">
                  {demoAccounts.map((acc) => (
                    <button
                      key={acc.id}
                      onClick={() => onLoginSuccess(acc)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer border flex flex-col items-center gap-0.5 ${
                        acc.plan === "pro"
                          ? "bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200"
                          : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      <span className="text-[10px] uppercase font-mono tracking-tighter opacity-70">
                        {acc.plan}
                      </span>
                      <span className="truncate max-w-full">{acc.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-200 w-full absolute" />
                <span className="bg-white px-3 text-[11px] uppercase font-bold text-slate-400 relative z-10">
                  Or Use Email
                </span>
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isAdminMode && isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Alex Morgan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{isAdminMode ? "Admin Email" : "Work Email"}</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder={isAdminMode ? "admin@docuflow.io" : "alex@company.com"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{isAdminMode ? "Admin Password" : "Password"}</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className={`w-full py-3 text-white rounded-xl text-sm font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 mt-2 ${
                isAdminMode ? "bg-rose-600 hover:bg-rose-700 shadow-rose-200" : "bg-indigo-600 hover:bg-indigo-700"
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>{isAdminMode ? "Sign In as Admin" : isSignUp ? "Create Free Account" : "Sign In"}</span>
            </button>
          </form>

          {!isAdminMode && (
            <div className="text-center pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up Free"}
              </button>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 text-center">
            {!isAdminMode ? (
              <button
                type="button"
                onClick={() => {
                  setIsAdminMode(true);
                  setEmail("admin@docuflow.io");
                  setPassword("admin123");
                  setIsSignUp(false);
                }}
                className="text-[11px] font-bold text-slate-600 hover:text-rose-600 transition-colors inline-flex items-center gap-1.5 cursor-pointer bg-slate-100 hover:bg-rose-50 px-3.5 py-1.5 rounded-xl border border-slate-200"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-rose-500" />
                <span>Admin Portal Login (Authorized Accounts Only) &rarr;</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsAdminMode(false);
                  setEmail("");
                  setPassword("");
                }}
                className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                &larr; Switch back to Standard User Sign In
              </button>
            )}
          </div>

        </div>

        {/* Footer Guarantee */}
        <div className="bg-slate-50 border-t border-slate-100 px-6 py-3 text-center text-[11px] text-slate-500 flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>256-bit TLS Connection &bull; No Spam Guarantee</span>
        </div>

      </div>
    </div>
  );
};
