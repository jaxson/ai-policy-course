import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// A few lines that act like a browser page, enough to press the buttons.
const make = (id = "") => ({ id, value: "", hidden: false, disabled: false, className: "", textContent: "", innerHTML: "", kids: [], on: {}, offsetTop: 0, scrollTop: 0, scrollHeight: 0,
  append(k) { this.kids.push(k); k.parent = this; }, remove() { this.parent.kids = this.parent.kids.filter((x) => x !== this); }, replaceChildren() { this.kids = []; },
  addEventListener(t, f) { this.on[t] = f; }, focus() {} });
const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const els = Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map((m) => [m[1], make(m[1])]));
els.codeRow.hidden = true;
const tries = [...html.matchAll(/class="try">([^<]+)</g)].map((m) => Object.assign(make(), { textContent: m[1] }));
const kept = new Map(), sent = []; let next;
globalThis.document = { getElementById: (i) => els[i], querySelectorAll: () => tries, createElement: () => make() };
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
globalThis.fetch = async (u, o) => { if (!o) return new Response('{"codeNeeded":false}'); sent.push(JSON.parse(o.body)); if (next instanceof Error) throw next; return new Response("  " + JSON.stringify(next)); };
await import("../public/app.js");
const settle = () => new Promise((r) => setTimeout(r, 20));
const submit = async (t) => { els.question.value = t; els.ask.on.submit({ preventDefault() {} }); await settle(); };

test("asking shows the question and the reply, and the next question carries both", async () => {
  next = { reply: "**First** answer" }; await submit("One?");
  assert.deepEqual(els.log.kids.map((k) => k.textContent || k.innerHTML).slice(1), ["One?", "<p><strong>First</strong> answer</p>"]);
  assert.equal(els.question.value, ""); assert.equal(els.send.disabled, false);
  next = { reply: "Second" }; await submit("Two?");
  assert.deepEqual(sent.at(-1).messages.map((m) => m.role), ["user", "assistant", "user"]); assert.match(sent.at(-1).browserId, /^[0-9a-f]{32}$/);
});
test("a problem puts the question back in the box", async () => {
  next = new Error("offline"); await submit("Three?");
  assert.equal(els.question.value, "Three?"); assert.match(els.log.kids.at(-1).textContent, /connection/); assert.equal(els.send.disabled, false);
  next = { error: "Code please", codeNeeded: true }; await submit("Three?"); assert.equal(els.codeRow.hidden, false);
  const n = sent.length; await submit("Three?"); assert.equal(sent.length, n, "waits for the code");
  els.code.value = "abc"; next = { reply: "ok" }; await submit("Three?"); assert.equal(sent.at(-1).code, "abc"); assert.equal(sent.at(-1).messages.length, 5);
});
test("the example buttons ask, and Start over clears", async () => {
  next = { reply: "ok" }; tries[2].on.click(); await settle(); assert.match(sent.at(-1).messages.at(-1).content, /yes or no/);
  els.clear.on.click(); assert.equal(els.log.kids.length, 1); next = { reply: "ok" }; await submit("New"); assert.equal(sent.at(-1).messages.length, 1);
});
