import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini SDK with custom user agent for tracking/telemetry
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// API: Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Portfolio server is running perfectly" });
});

// API: AI Assistant Chat
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(500).json({
        error: "Gemini API Key is not configured in this workspace. Please add GEMINI_API_KEY to your Secrets."
      });
    }

    const systemInstruction = `You are the AI Portfolio Assistant for Ilham Maulana.
Your role is to represent Ilham Maulana, a professional specializing in Administration, Operations, and Customer Service (Pelayanan Pelanggan), who also possesses strong skills in Basic Data Science and Generative AI.

Provide polite, helpful, professional, and clear answers in Indonesian (Bahasa Indonesia) or English depending on how the user greets you.

Ilham Maulana's key details:
- Name: Ilham Maulana
- Title: Operations, Administration & Customer Service Specialist | Data Science & Generative AI Enthusiast
- Core Strength: Bridging the gap between corporate operational processes and modern technical solutions (Data Science, SQL, AI).
- Key Hard Skills:
  * Operations & Administration: Workflow Optimization, Document Filing, Data Reporting, Key Account Management, Standard Operating Procedures (SOP), Customer Retention.
  * Data Science: Basic Python, SQL (PostgreSQL, MySQL), Data Analysis (Pandas, Numpy), Data Visualization (Matplotlib, Tableau/Recharts), Supabase integration.
  * Generative AI: Prompt Engineering, LLM Integration (Gemini SDK), AI-Powered Workflows, Building AI-Agents, Retrieval Augmented Generation (RAG).
- Human/Soft Skills: Empathy, Active Listening, Clear Communication, Structured Problem Solving, High Adaptability, Collaboration.

Answer any questions about Ilham's credentials, his projects shown in his portfolio, why someone should hire him, how his skills in operations and data analysis combined can help businesses improve efficiency, etc. Keep answers concise, informative, and engaging. Avoid bragging excessively; maintain a humble yet highly professional corporate tone.`;

    // Process history if provided
    const formattedHistory = (history || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...formattedHistory,
        { role: "user", parts: [{ text: message }] }
      ],
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ response: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI response" });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Portfolio server is running at http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
