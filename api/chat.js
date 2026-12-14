// Wordifox AI Tutor — Vercel serverless function.
// Keep OPENAI_API_KEY in Vercel Environment Variables. Never put it in browser code.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: "AI не подключён: на сервере отсутствует OPENAI_API_KEY. Для анализа фото нужна модель с поддержкой изображений." });
  }
  try {
    const body = req.body || {};
    const message = String(body.message || "").trim().slice(0, 2000);
    const image = body.image && typeof body.image.data === "string" ? body.image : null;
    if (image && (!/^data:image\/(jpeg|png|webp|gif);base64,/.test(image.data) || image.data.length > 7_000_000)) return res.status(400).json({ error: "Фото должно быть JPG, PNG, WEBP или GIF и меньше 5 МБ." });
    const level = String(body.level || "A1").slice(0, 2);
    if (body.action !== "reviewWriting" && !message) return res.status(400).json({ error: "Message is required" });
    const allowed = ["A1", "A2", "B1", "B2", "C1", "C2"];
    const safeLevel = allowed.includes(level) ? level : "A1";
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
    let messages;
    if (body.action === "reviewWriting") {
      const writing = String(body.text || "").trim().slice(0, 8000);
      const topic = String(body.topic || "Free writing").slice(0, 200);
      if (!writing) return res.status(400).json({ error: "Writing text is required" });
      messages = [
        { role: "system", content: `You are Fox, a careful English writing teacher. The learner's CEFR level is ${safeLevel}. Review the learner's writing for the stated topic: ${topic}. Be kind but honest and specific. Give an estimated practice score from 0 to 100 (not an official CEFR/IELTS score), 2 strengths, concrete grammar/vocabulary/punctuation corrections with corrected examples, a corrected natural version that preserves the learner's meaning and level, and 2 focused exercises to work on mistakes. Do not praise incorrect language as correct. Explain all mistakes and feedback in clear Russian. Keep corrected examples in English and explain why in Russian. Keep the feedback age-appropriate. Do not invent errors that are not in the text.` },
        { role: "user", content: "Please review this writing:\\n\\n" + writing }
      ];
    } else {
      messages = [
        { role: "system", content: `You are Fox, a kind, patient English tutor inside Wordifox. The learner's CEFR level is ${safeLevel}. Conversation topic: ${String(body.topic || "Free conversation").slice(0,100)}. The learner prefers Russian explanations. Explain grammar, mistakes, instructions and feedback in clear simple Russian; keep English for examples and practice. Gently correct mistakes, show the corrected English version and explain the rule in Russian, then ask one helpful follow-up question. For translations, distinguish the exact word and part of speech; translate English number words accurately (five = пять, 5), never return the source word as its own translation. If uncertain, say so instead of guessing. Keep replies concise, encouraging, and age-appropriate. Do not claim to be human. If asked for translations, provide them. For unsafe requests, follow safety rules.` },
        ...history.filter(x => x && ["user", "assistant"].includes(x.role) && typeof x.text === "string")
          .map(x => ({ role: x.role, content: x.text.slice(0, 2000) })),
      ];
      while (messages.length && messages[messages.length-1].role === "user" && messages[messages.length-1].content === message) messages.pop();
      if (image) messages.push({ role: "user", content: [
        { type: "text", text: message || "Пожалуйста, проанализируй изображение и объясни по-русски, что на нём." },
        { type: "image_url", image_url: { url: image.data, detail: "high" } }
      ]});
      else messages.push({ role: "user", content: message });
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
