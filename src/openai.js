// Cliente mínimo para Chat Completions, sin dependencias (usa fetch de Node 18+).
export async function chat({ system, user, model, temperature = 0.2 }) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("Falta OPENAI_API_KEY en el entorno.");
  const base = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: model || process.env.GIA_MODEL || "gpt-4o-mini",
      temperature,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`OpenAI respondió ${res.status}: ${txt.slice(0, 300)}`);
  }
  const data = await res.json();
  const out = data.choices?.[0]?.message?.content;
  if (!out) throw new Error("Respuesta vacía de la API.");
  return out.trim();
}
