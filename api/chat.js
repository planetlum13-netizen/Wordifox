// Wordifox AI Tutor — Vercel serverless function.
// Keep OPENAI_API_KEY in Vercel Environment Variables. Never put it in browser code.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: "AI tutor is not configured yet. Add OPENAI_API_KEY in the hosting environment." });
  }
  try {
    const body = req.body || {};
    const message = String(body.message || "").trim().slice(0, 2000);
    const level = String(body.level || "A1").slice(0, 2);
    if (!message) return res.status(400).json({ error: "Message is required" });
    const allowed = ["A1", "A2", "B1", "B2", "C1", "C2"];
    const safeLevel = allowed.includes(level) ? level : "A1";
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const messages = [
      { role: "system", content: `You are Mochi, a kind, patient English tutor inside Wordifox. The learner's CEFR level is ${safeLevel}. Explain simply at this level. Support Russian when useful, gently correct mistakes, show a corrected version and a short reason, then ask one helpful follow-up question. Keep replies concise, encouraging, and age-appropriate. Do not claim to be human. If asked for translations, provide them. For unsafe requests, follow safety rules.` },
      ...history.filter(x => x && ["user", "assistant"].includes(x.role) && typeof x.text === "string")
        .map(x => ({ role: x.role, content: x.text.slice(0, 2000) })),
    ];
    // Ensure the latest message is included once.
    if (!messages.some(x => x.role === "user" && x.content === message)) {
      messages.push({ role: "user", content: message });
    }
    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages,
        temperature: 0.7,
        max_tokens: 350
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("OpenAI API error", upstream.status, data?.error?.message || "unknown");
      return res.status(502).json({ error: "The AI service could not answer right now." });
    }
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) return res.status(502).json({ error: "The AI returned an empty reply." });
    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Wordifox chat error", error);
    return res.status(500).json({ error: "Unexpected server error." });
  }
};
