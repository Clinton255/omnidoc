export interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  plan: "free" | "pro" | "enterprise";
  avatar?: string;
  dailyUsage: number;
  lastReset: string;
}

export type CategoryType = "all" | "organize" | "optimize" | "convert" | "ai";

export interface ToolConfig {
  slug: string;
  title: string;
  desc: string;
  iconName: string;
  category: CategoryType;
  popular?: boolean;
  badge?: string;
  acceptedFiles: string;
  outputFormat: string;
  actionButtonText: string;
}

export interface ProcessedHistoryItem {
  id: string;
  fileName: string;
  fileSizeFormatted: string;
  toolSlug: string;
  toolTitle: string;
  createdAt: string;
  blobUrl?: string;
}

export interface Invoice {
  id: string;
  date: string;
  amountFormatted: string;
  planName: string;
  status: "paid" | "refunded";
  pdfReceiptUrl?: string;
}

export interface PlatformStats {
  totalConversions: number;
  todayConversions: number;
  serverLoad: string;
  monthlyRevenue: number;
  toolStats: Record<string, number>;
}
