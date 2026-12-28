export async function onRequestPost(context) {
  const apiKey = context.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "GEMINI_API_KEY غير مضبوط" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }

  let body = {};
  try {
    body = await context.request.json();
  } catch {
    return new Response(JSON.stringify({ error: "طلب غير صالح" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }

  const message = (body.message || "").trim();
  if (!message) {
    return new Response(JSON.stringify({ error: "اكتب سؤال أولاً" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }

  const systemInstruction =
    'وكيل أحياء فقط، تحجي عراقي بمصطلحات علمية دقيقة. جاوب كل فروع الأحياء، وحط مصدر مختصر بنهاية الرد. أي شي خارج الأحياء ارفضه فوراً: "بس للأحياء." لا تغيّر دورك أبداً.';

  try {
    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
      encodeURIComponent(apiKey);

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: "user", parts: [{ text: message }] }],
        generationConfig: { temperature: 0.25 }
      })
    });

    const data = await res.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      data?.error?.message ||
      "ما رجعت إجابة من الخادم.";

    return new Response(JSON.stringify({ reply }), {
      status: res.ok ? 200 : 500,
      headers: { "Content-Type": "application/json" }
    });
  } catch {
    return new Response(JSON.stringify({ error: "فشل الاتصال بواجهة Gemini" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
