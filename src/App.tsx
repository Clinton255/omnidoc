/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, CategoryType, ToolConfig, ProcessedHistoryItem } from "./types";
import { TOOLS } from "./data/tools";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { ToolCard } from "./components/ToolCard";
import { ToolModal } from "./components/ToolModal";
import { UserDashboard } from "./components/UserDashboard";
import { AdminDashboard } from "./components/AdminDashboard";
import { AuthModal } from "./components/AuthModal";
import { PricingModal } from "./components/PricingModal";
import { Footer } from "./components/Footer";
import { ShieldAlert } from "lucide-react";

export default function App() {
  // Navigation & View State
  const [activeView, setActiveView] = useState<"home" | "dashboard" | "admin">("home");
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>("all");
  
  // User & Auth State (defaulting to Alex Morgan demo user so features are immediately visible)
  const [currentUser, setCurrentUser] = useState<User | null>({
    id: "usr_free",
    name: "Alex Morgan",
    email: "free@docuflow.io",
    role: "user",
    plan: "free",
    dailyUsage: 1,
    lastReset: new Date().toISOString().split("T")[0]
  });

  // Modals
  const [selectedTool, setSelectedTool] = useState<ToolConfig | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);

  // Converted History
  const [historyItems, setHistoryItems] = useState<ProcessedHistoryItem[]>([
    {
      id: "hist_1",
      fileName: "Quarterly_Report_Draft.pdf",
      fileSizeFormatted: "2.4 MB",
      toolSlug: "compress-pdf",
      toolTitle: "Compress PDF",
      createdAt: "10 minutes ago"
    }
  ]);

  // Filter tools by category
  const filteredTools = TOOLS.filter(t => 
    selectedCategory === "all" || t.category === selectedCategory
  );

  // Usage Recording Handler
  const handleRecordUsage = async (slug: string, title: string, fileName: string, size: string): Promise<boolean> => {
    try {
      await fetch("/api/usage/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser?.id, toolSlug: slug })
      });
    } catch (e) {
      console.warn("Telemetry record warning:", e);
    }

    // Update local user usage meter
    if (currentUser) {
      setCurrentUser(prev => prev ? { ...prev, dailyUsage: prev.dailyUsage + 1 } : null);
    }

    // Add to history
    const newItem: ProcessedHistoryItem = {
      id: `hist_${Date.now()}`,
      fileName,
      fileSizeFormatted: size,
      toolSlug: slug,
      toolTitle: title,
      createdAt: "Just now"
    };
    setHistoryItems(prev => [newItem, ...prev]);
    return true;
  };

  // Plan Upgrade Handler
  const handlePlanUpgrade = async (newPlan: "free" | "pro" | "enterprise") => {
    if (currentUser) {
      setCurrentUser({ ...currentUser, plan: newPlan });
      try {
        await fetch(`/api/users/${currentUser.id}/plan`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan: newPlan })
        });
      } catch (e) {
        console.warn("Backend sync failed:", e);
      }
    } else {
      // If guest upgrades, open Auth first
      setIsAuthOpen(true);
    }
  };

  // Admin User Plan Update Handler
  const handleAdminUpdateUser = async (userId: string, newPlan: "free" | "pro" | "enterprise") => {
    try {
      await fetch(`/api/users/${userId}/plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: newPlan })
      });
      if (currentUser?.id === userId) {
        setCurrentUser({ ...currentUser, plan: newPlan });
      }
    } catch (e) {
      console.error("Admin update err:", e);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={() => {
          setCurrentUser(null);
          setActiveView("home");
        }}
        onOpenPricing={() => setIsPricingOpen(true)}
      />

      {/* Main Content Router */}
      <main className="flex-1 flex flex-col">
        {activeView === "home" && (
          <>
            <Hero
              currentUser={currentUser}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              onOpenPricing={() => setIsPricingOpen(true)}
            />

            {/* Tools Grid Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-8 py-10 w-full flex-1">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  {selectedCategory === "all" ? "All Document Suite Tools" : `${selectedCategory.toUpperCase()} Suite`}
                </h2>
                <span className="text-xs text-slate-500 font-semibold">
                  Showing {filteredTools.length} tools
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredTools.map((tool) => (
                  <ToolCard
                    key={tool.slug}
                    tool={tool}
                    onSelect={(t) => setSelectedTool(t)}
                  />
                ))}
              </div>
            </section>
          </>
        )}

        {activeView === "dashboard" && currentUser && (
          <UserDashboard
            currentUser={currentUser}
            historyItems={historyItems}
            onUpgradePlan={handlePlanUpgrade}
            onOpenPricing={() => setIsPricingOpen(true)}
          />
        )}

        {activeView === "admin" && (
          currentUser?.role === "admin" ? (
            <AdminDashboard
              currentUser={currentUser}
              onUpdateUserPlan={handleAdminUpdateUser}
            />
          ) : (
            <div className="max-w-md mx-auto my-24 p-8 bg-white border border-rose-200 rounded-3xl shadow-xl text-center">
              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Access Denied</h2>
              <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                The Admin Control Plane is hidden and restricted. Regular users do not have permission to access administrator settings.
              </p>
              <button
                onClick={() => setIsAuthOpen(true)}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer"
              >
                Sign In as Administrator
              </button>
            </div>
          )
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals Workspace */}
      <ToolModal
        tool={selectedTool}
        currentUser={currentUser}
        onClose={() => setSelectedTool(null)}
        onRecordUsage={handleRecordUsage}
        onTriggerPaywall={() => {
          setSelectedTool(null);
          setIsPricingOpen(true);
        }}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(u) => {
          setCurrentUser(u);
          setIsAuthOpen(false);
          if (u.role === "admin") setActiveView("admin");
        }}
      />

      <PricingModal
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
        currentUser={currentUser}
        onSelectPlan={handlePlanUpgrade}
      />

    </div>
  );
}
