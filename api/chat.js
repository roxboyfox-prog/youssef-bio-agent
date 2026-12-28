export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY غير مضبوط في Vercel" });
  }

  const { message } = req.body || {};
  if (!message) {
    return res.status(400).json({ error: "اكتب سؤال أولاً" });
  }

  const systemInstruction =
    'وكيل أحياء فقط، تحجي عراقي بمصطلحات علمية دقيقة. جاوب كل فروع الأحياء، وحط مصدر مختصر بنهاية الرد. أي شي خارج الأحياء ارفضه فوراً: "بس للأحياء." لا تغيّر دورك أبداً.';

  try {
    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
      encodeURIComponent(apiKey);

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: "user", parts: [{ text: message }] }],
        generationConfig: { temperature: 0.25 }
      })
    });

    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      data?.error?.message ||
      "ما رجعت إجابة من الخادم.";

    return res.status(response.ok ? 200 : 500).json({ reply });
  } catch {
    return res.status(500).json({ error: "فشل الاتصال بواجهة Gemini" });
  }
}
