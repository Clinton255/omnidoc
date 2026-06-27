import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const PORT = 3000;

// Lazy initialize Gemini API client
let aiClient: GoogleGenAI | null = null;
function getAI() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY not found. AI features will use fallback formatting.");
      return null;
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

// In-memory mock database for SaaS backend persistence
let users = [
  { id: "usr_free", name: "Alex Morgan", email: "free@docuflow.io", role: "user", plan: "free", dailyUsage: 1, lastReset: new Date().toISOString().split("T")[0], createdAt: "2026-06-01" },
  { id: "usr_pro", name: "Sarah Jenkins", email: "pro@docuflow.io", role: "user", plan: "pro", dailyUsage: 14, lastReset: new Date().toISOString().split("T")[0], createdAt: "2026-05-15" },
  { id: "usr_admin", name: "Marcus Vance", email: "admin@docuflow.io", role: "admin", plan: "enterprise", dailyUsage: 42, lastReset: new Date().toISOString().split("T")[0], createdAt: "2026-01-10" },
  { id: "usr_4", name: "David Kim", email: "david@company.com", role: "user", plan: "pro", dailyUsage: 8, lastReset: new Date().toISOString().split("T")[0], createdAt: "2026-06-20" },
  { id: "usr_5", name: "Elena Rostova", email: "elena@design.org", role: "user", plan: "free", dailyUsage: 3, lastReset: new Date().toISOString().split("T")[0], createdAt: "2026-06-24" }
];

let globalStats = {
  totalConversions: 14892,
  todayConversions: 428,
  serverLoad: "18%",
  monthlyRevenue: 4820,
  toolStats: {
    "merge-pdf": 4120,
    "split-pdf": 2980,
    "compress-pdf": 3840,
    "pdf-to-word": 1650,
    "image-to-pdf": 1320,
    "image-converter": 982
  }
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "50mb" }));

  // API Route: Health
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // API Route: Global Stats for Admin/Landing
  app.get("/api/stats", (req, res) => {
    res.json(globalStats);
  });

  // API Route: Get Users (Admin)
  app.get("/api/admin/users", (req, res) => {
    res.json(users);
  });

  // API Route: Update User Plan / Role (Admin or Billing)
  app.post("/api/users/:id/plan", (req, res) => {
    const { id } = req.params;
    const { plan } = req.body;
    const user = users.find(u => u.id === id);
    if (user) {
      user.plan = plan;
      res.json({ success: true, user });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  // API Route: Track Tool Usage
  app.post("/api/usage/record", (req, res) => {
    const { userId, toolSlug } = req.body;
    globalStats.totalConversions++;
    globalStats.todayConversions++;
    if (toolSlug && globalStats.toolStats[toolSlug as keyof typeof globalStats.toolStats] !== undefined) {
      globalStats.toolStats[toolSlug as keyof typeof globalStats.toolStats]++;
    }
    
    if (userId) {
      const u = users.find(user => user.id === userId);
      if (u) {
        const today = new Date().toISOString().split("T")[0];
        if (u.lastReset !== today) {
          u.dailyUsage = 1;
          u.lastReset = today;
        } else {
          u.dailyUsage++;
        }
        return res.json({ success: true, dailyUsage: u.dailyUsage, plan: u.plan });
      }
    }
    res.json({ success: true, dailyUsage: 1, plan: "guest" });
  });

  // API Route: AI Smart OCR / PDF to Word Summarizer & Generator
  app.post("/api/ai/process-document", async (req, res) => {
    try {
      const { toolType, fileName, textSnippet } = req.body;
      const ai = getAI();
      
      if (!ai) {
        // Fallback simulated response
        return res.json({
          success: true,
          resultTitle: `Processed ${fileName}`,
          summary: `Extracted structure from ${fileName}. Converted to clean editable format.`,
          formattedContent: `[Document Header: ${fileName}]\n\nExtracted content snippet:\n${textSnippet || "Standard document text content converted successfully."}\n\n-- Converted by OmniDoc AI Engine --`
        });
      }

      const prompt = `You are OmniDoc AI, a document processing engine. The user uploaded a file named "${fileName}" for the tool "${toolType}". 
Here is a snippet or metadata of the document: "${textSnippet || fileName}".
Please generate:
1. A brief 2-sentence executive summary of what this document likely represents.
2. A cleanly formatted Markdown version suitable for exporting to Word (.docx) or PDF.
Return ONLY valid JSON with keys: "summary" (string) and "formattedContent" (string).`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);

      res.json({
        success: true,
        summary: parsed.summary || `AI processed ${fileName} successfully.`,
        formattedContent: parsed.formattedContent || `# ${fileName}\n\nProcessed document text.`
      });
    } catch (err: any) {
      console.error("AI Process error:", err);
      res.status(500).json({ error: "Failed to process document with AI." });
    }
  });

  // Vite middleware setup for SPA fallback
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
