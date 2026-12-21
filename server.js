import "dotenv/config";
import express from "express";
import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Thiếu GEMINI_API_KEY trong file .env");
}

const app = express();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.use(express.json({ limit: "20kb" }));

app.post("/api/chat", async (req, res) => {
  const question = req.body?.question;

  if (typeof question !== "string" || !question.trim()) {
    return res.status(400).json({ error: "Vui lòng nhập câu hỏi." });
  }

  if (question.length > 4000) {
    return res.status(400).json({ error: "Câu hỏi quá dài." });
  }

  try {
    const result = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: question.trim(),
    });

    res.json({ answer: result.text || "Gemini chưa trả về câu trả lời." });
  } catch (error) {
    console.error("Gemini request failed:", error.message);
    res.status(500).json({ error: "Không thể lấy câu trả lời lúc này." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server đang chạy tại http://localhost:${port}`);
});
