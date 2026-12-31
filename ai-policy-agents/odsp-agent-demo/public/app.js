import { toHtml } from "./markdown.js";

const $ = (id) => document.getElementById(id);
const log = $("log"), form = $("ask"), question = $("question"), send = $("send"), count = $("count");
const buttons = [send, $("clear"), ...document.querySelectorAll(".try")];
const PER_DAY = 20;
let messages = [];
let busy = false;

// This browser's own random number, so a class on one network isn't counted
// as one person. It says nothing about who you are.
const keep = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } },
};
let browserId = keep.get("odsp-demo-browser");
if (!browserId) {
  browserId = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  keep.set("odsp-demo-browser", browserId);
}
$("code").value = keep.get("odsp-demo-code") ?? "";

function show(kind, text) {
  const div = document.createElement("div");
  div.className = "msg" + (kind === "agent" ? "" : " " + kind);
  if (kind === "agent") div.innerHTML = toHtml(text); else div.textContent = text;
  log.append(div);
  // Start a long reply at its top, not its end.
  log.scrollTop = kind === "agent" ? div.offsetTop - log.offsetTop - 12 : log.scrollHeight;
  return div;
}

function welcome() {
  log.replaceChildren();
  show("agent", "Hello. I answer questions about ODSP income support policy, from a summary students wrote using 2025 rates. I can't decide whether someone qualifies.\n\nWhat would you like to know?");
}

function setBusy(on) {
  busy = on;
  for (const b of buttons) b.disabled = on;
}

async function ask(text) {
  text = text.trim();
  if (busy || !text) return;
  if (!$("codeRow").hidden && !$("code").value.trim()) { $("code").focus(); return; }
  setBusy(true);
  const mine = show("me", text);
  const waiting = show("agent", "Reading the policy summary...");
  let data;
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [...messages, { role: "user", content: text }].slice(-21), browserId, code: $("code").value }),
    });
    data = JSON.parse(await res.text());
  } catch {
    data = { error: "The page couldn't reach the agent. Please check your connection and try again." };
  }
  waiting.remove();
  if (data.reply) {
    messages.push({ role: "user", content: text }, { role: "assistant", content: data.reply });
    show("agent", data.reply + (data.cutShort ? "\n\n*This reply was cut short. Ask for the rest.*" : ""));
    if (!$("codeRow").hidden) keep.set("odsp-demo-code", $("code").value);
    question.value = "";
  } else {
    if (data.codeNeeded) $("codeRow").hidden = false;
    mine.remove(); // it wasn't answered, so it stays in the box instead
    question.value = text;
    show("problem", data.error || "Something went wrong. Please try again.");
  }
  setBusy(false);
  question.focus();
}

form.addEventListener("submit", (e) => { e.preventDefault(); ask(question.value); });
question.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(question.value); }
});
for (const b of document.querySelectorAll(".try")) b.addEventListener("click", () => ask(b.textContent));
$("clear").addEventListener("click", () => { messages = []; question.value = ""; welcome(); question.focus(); });
count.textContent = `Up to ${PER_DAY} questions a day`;
welcome();

fetch("/api/chat").then((r) => r.json()).then((d) => { $("codeRow").hidden = !d.codeNeeded; }).catch(() => {});
