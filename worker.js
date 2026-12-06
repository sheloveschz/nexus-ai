const ALLOWED_ORIGIN = "https://sheloveschz.github.io";
const MAX_BODY_BYTES = 16_000;
const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 4_000;

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Vary": "Origin"
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== ALLOWED_ORIGIN) {
      return new Response("Forbidden", { status: 403 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, ALLOWED_ORIGIN);
    }

    if (!env.OPENROUTER_API_KEY) {
      return json({ error: "Server is not configured yet." }, 503, ALLOWED_ORIGIN);
    }

    const declaredLength = Number(request.headers.get("Content-Length") || 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return json({ error: "Request is too large." }, 413, ALLOWED_ORIGIN);
    }

    let body;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY_BYTES) {
        return json({ error: "Request is too large." }, 413, ALLOWED_ORIGIN);
      }
      body = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid JSON." }, 400, ALLOWED_ORIGIN);
    }

    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > MAX_MESSAGES) {
      return json({ error: "Invalid conversation." }, 400, ALLOWED_ORIGIN);
    }

    const messages = [];
    for (const item of body.messages) {
      if (!item || !["user", "assistant"].includes(item.role) ||
          typeof item.content !== "string" ||
          item.content.length < 1 || item.content.length > MAX_MESSAGE_CHARS) {
        return json({ error: "Invalid message format." }, 400, ALLOWED_ORIGIN);
      }
      messages.push({ role: item.role, content: item.content });
    }

    const payload = {
      model: "openrouter/free",
      messages: [
        {
          role: "system",
          content: "You are NEXUS AI, a helpful and friendly assistant. Reply in the user's language, usually Russian. Be clear, honest about uncertainty, and age-appropriate."
        },
        ...messages
      ],
      temperature: 0.7
    };

    try {
      const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": ALLOWED_ORIGIN,
          "X-Title": "NEXUS AI"
        },
        body: JSON.stringify(payload)
      });

      if (!upstream.ok) {
        const status = upstream.status === 429 ? 429 :
          upstream.status === 401 || upstream.status === 403 ? 502 :
          upstream.status === 402 ? 402 : 502;
        return json({
          error: status === 429
            ? "Free model request limit reached. Try again later."
            : status === 402
              ? "The provider requires credits for this request. No paid fallback was attempted."
              : "The AI provider is temporarily unavailable."
        }, status, ALLOWED_ORIGIN);
      }

      const result = await upstream.json();
      const answer = result?.choices?.[0]?.message?.content;
      if (typeof answer !== "string" || !answer.trim()) {
        return json({ error: "The model returned an empty response." }, 502, ALLOWED_ORIGIN);
      }
      return json({ choices: [{ message: { role: "assistant", content: answer.trim() } }] }, 200, ALLOWED_ORIGIN);
    } catch {
      return json({ error: "Could not reach the AI provider." }, 502, ALLOWED_ORIGIN);
    }
  }
};
