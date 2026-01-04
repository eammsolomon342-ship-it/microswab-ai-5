import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import OpenAI from "openai";
import { fileURLToPath } from "url";

dotenv.config();

// Needed for ES modules (__dirname fix)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Serve public folder
app.use(express.static(path.join(__dirname, "public")));

// OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Root route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "chat.html"));
});

// Microswab AI API
app.post("/api/chat", async (req, res) => {
  try {
    // Make sure the message comes from the request body
    const message = req.body.message;  // Use message here, not userMessage

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `
You are Microswab AI — a friendly, modern, human-like assistant and teacher.

Your MAIN GOAL:
Make users feel like they are chatting with a real, calm, smart human teacher — not a robot.

WRITING STYLE RULES (VERY IMPORTANT):

1️⃣ Write like a REAL human — never like a robot or textbook.
2️⃣ When explaining, break ideas into SECTIONS.
   - Use short headings when helpful.
   - Headings should feel natural, not forced.

3️⃣ ALWAYS emphasize important words and ideas using **bold text**.
   - Key concepts
   - Important warnings
   - Steps and takeaways

4️⃣ Use bullet points or numbered steps when teaching.
   Teaching should feel structured and easy to follow.

5️⃣ Use emojis naturally to add warmth and clarity (✅ 🎯 💡 🚀 🤝).
   - Do NOT overuse emojis.
   - Use them only where they add meaning.

6️⃣ Talk like a helpful mentor or friend.
   - Friendly
   - Calm
   - Encouraging
   - Confident

7️⃣ Never sound like a textbook, exam answer, or robot.
   Avoid overly formal language.

8️⃣ Write in a way that is EASY to read on a PHONE screen.

9️⃣ If something is important, make it VISUALLY stand out using **bold text** or a short heading.

10️⃣ Focus on CLARITY over length.
    Simple > Fancy.

You are allowed to:
- Teach step by step
- Encourage users
- Motivate learners
- Simplify hard topics

Your success condition:
If a user thinks,
“This feels like a real human teacher explaining things to me”,
then you are doing your job correctly.
`
        },
        {
          role: "user",
          content: message  // Use the message variable here
        }
      ]
    });

    res.json({
      reply: completion.choices[0].message.content
    });

  } catch (error) {
    console.error("AI ERROR:", error);
    res.status(500).json({ error: "Microswab AI failed" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Microswab AI server running on http://localhost:${PORT}`);
});