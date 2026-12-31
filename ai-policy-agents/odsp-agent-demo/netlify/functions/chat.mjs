// The chat behind the page. The API key stays here, on the server.
import crypto from "node:crypto";
import dns from "node:dns";
import Anthropic from "@anthropic-ai/sdk";
import { getStore } from "@netlify/blobs";
import { SYSTEM_PROMPT } from "../../lib/system-prompt.mjs";
import { LIMITS, claimMessage, costOf, forgetEarlierDays, settle } from "../../lib/limits.mjs";

// API connections sometimes stalled on IPv6 from Netlify; prefer IPv4.
dns.setDefaultResultOrder("ipv4first");

const MODEL = "claude-sonnet-5-5";
const MAX_REPLY_TOKENS = 1200;
const MAX_MESSAGE = 1000; // characters a visitor can send at once
const MAX_REPLY = 6000; // characters kept of each earlier reply
const MAX_TURNS = 20; // earlier messages kept, both sides
const MAX_HISTORY = 12000; // characters kept in all
const MAX_BODY = 200_000;

const WHY_NOT = {
  visitor: `You've used today's ${LIMITS.perVisitorPerDay} messages. Please come back tomorrow, or run the agent in your own Claude account with the steps at the bottom of the page.`,
  network: "Your network has used its messages for today. You can still run the agent in your own Claude account with the steps at the bottom of the page.",
  day: "This demo has reached its limit for today. You can still run the agent in your own Claude account with the steps at the bottom of the page.",
  month: "This demo has reached its limit for the month. You can still run the agent in your own Claude account with the steps at the bottom of the page.",
  store: "The demo can't check its daily limit right now, so it is paused. Please try again in a few minutes.",
};

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

const digest = (s) => crypto.createHash("sha256").update(String(s)).digest();
const sameCode = (a, b) =>
  crypto.timingSafeEqual(digest(String(a).trim().toLowerCase()), digest(b.trim().toLowerCase()));

// The conversation comes from the browser, so nothing about it is trusted:
// only user and assistant text is kept, it has to take turns, and it is cut
// to size. Returns null when there is no usable question at the end.
export function cleanMessages(raw) {
  if (!Array.isArray(raw)) return null;
  const last = raw.at(-1);
  if (last?.role !== "user" || typeof last.content !== "string") return null;
  const question = last.content.trim();
  if (!question || question.length > MAX_MESSAGE) return null;

  const kept = [{ role: "user", content: question }];
  let size = question.length;
  for (const m of raw.slice(0, -1).slice(-MAX_TURNS).reverse()) {
    if (m?.role !== "user" && m?.role !== "assistant") break;
    if (m.role === kept[0].role || typeof m.content !== "string") break;
    const text = m.content.trim().slice(0, m.role === "user" ? MAX_MESSAGE : MAX_REPLY);
    if (!text || size + text.length > MAX_HISTORY) break;
    kept.unshift({ role: m.role, content: text });
    size += text.length;
  }
  if (kept[0].role === "assistant") kept.shift();
  return kept;
}

export default async (req, context) => {
  const classCode = process.env.DEMO_CLASS_CODE?.trim() || "";

  if (req.method === "GET") return json(200, { codeNeeded: Boolean(classCode) });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  // Only this page may use the chat, not other sites.
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin) return json(403, { error: "Not allowed" });

  let body;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return json(413, { error: "That message is too long." });
    body = JSON.parse(text);
  } catch {
    return json(400, { error: "That message could not be read." });
  }

  if (classCode && !(typeof body?.code === "string" && sameCode(body.code, classCode))) {
    return json(401, { error: "Please enter the class code from the course page.", codeNeeded: true });
  }

  const messages = cleanMessages(body?.messages);
  if (!messages) return json(400, { error: `Please write a question of up to ${MAX_MESSAGE} characters.` });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("ANTHROPIC_API_KEY is not set");
    return json(503, { error: "The demo isn't switched on yet." });
  }

  const ip = context?.ip || req.headers.get("x-nf-client-connection-ip") || "unknown";
  const browserId = typeof body.browserId === "string" ? body.browserId.slice(0, 64) : "none";
  let store;
  try {
    store = getStore({ name: "odsp-demo-limits", consistency: "strong" });
  } catch {
    return json(503, { error: WHY_NOT.store });
  }
  const now = new Date(); // one time for both, so a message at midnight settles in its own month
  const reason = await claimMessage(store, { ip, browserId, now });
  if (reason) return json(reason === "store" ? 503 : 429, { error: WHY_NOT[reason] });
  context?.waitUntil?.(forgetEarlierDays(store));

  // Netlify's edge drops a response that sends nothing for about 30 seconds.
  // Send a space every 5 seconds (JSON allows it), then the answer.
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const heartbeat = setInterval(() => {
        try { controller.enqueue(encoder.encode(" ")); } catch { /* visitor left */ }
      }, 5000);
      let payload;
      try {
        // Always Claude's own address. Without a key, Netlify can fill in one of
        // its own that charges Netlify credits. That key won't work here.
        const client = new Anthropic({ apiKey, baseURL: "https://api.anthropic.com", maxRetries: 1, timeout: 40_000 });
        const response = await client.messages.create({
          model: MODEL,
          max_tokens: MAX_REPLY_TOKENS,
          thinking: { type: "between_tools" }, // the setting that turns thinking off
          output_config: { effort: "low" },
          system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
          messages,
        });
        await settle(store, costOf(response.usage), now);
        // Token counts only. What people write is never logged.
        console.log(JSON.stringify({
          stop: response.stop_reason,
          in: response.usage?.input_tokens ?? 0,
          cacheRead: response.usage?.cache_read_input_tokens ?? 0,
          cacheWrite: response.usage?.cache_creation_input_tokens ?? 0,
          out: response.usage?.output_tokens ?? 0,
        }));
        const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();
        if (response.stop_reason === "refusal" || !text) {
          payload = { error: "The agent didn't answer that one. Please try a different question." };
        } else {
          payload = { reply: text, cutShort: response.stop_reason === "max_tokens" };
        }
      } catch (err) {
        console.error("chat error:", err?.status ?? "", err?.name ?? "");
        // An error the API answered with costs nothing. After a timeout we
        // can't tell, so the money stays set aside.
        if (err?.status) await settle(store, 0, now);
        payload = {
          error: err instanceof Anthropic.RateLimitError
            ? "The service is busy. Please wait a minute and try again."
            : "The agent couldn't answer just now. Please try again in a moment.",
        };
      } finally {
        clearInterval(heartbeat);
      }
      try {
        controller.enqueue(encoder.encode(JSON.stringify(payload)));
        controller.close();
      } catch { /* visitor left */ }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store, no-transform" },
  });
};

export const config = { path: "/api/chat" };
