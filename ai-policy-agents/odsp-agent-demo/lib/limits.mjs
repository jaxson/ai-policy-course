// Daily and monthly limits, kept in Netlify Blobs.
//
// Two rules matter here:
// 1. Each count goes up with a conditional write, so two people pressing Send
//    at the same moment can't slip past a limit.
// 2. If the counts can't be read or written, the answer is no. A demo that
//    stops is better than a demo that spends without a limit.
import crypto from "node:crypto";

export const LIMITS = {
  perVisitorPerDay: 20,
  perNetworkPerDay: 250, // a whole class can share one campus address
  totalPerDay: 300,
  totalPerMonth: 1500,
};

// The most the demo may spend in a calendar month, in US dollars, whichever
// API key it runs on. Money is counted in millionths of a dollar.
export const MONTHLY_BUDGET_USD = 20;
const BUDGET = MONTHLY_BUDGET_USD * 1_000_000;

// Set aside before each message and corrected afterwards. More than one
// message can cost, so the budget holds even when many arrive together.
export const SET_ASIDE = 140_000; // $0.14

// Claude Sonnet 5.5, in millionths of a dollar per token.
// Update these if the model in chat.mjs changes.
const PRICE = { input: 2, cacheWrite: 2.5, cacheRead: 0.1, output: 10 };

export const costOf = (usage) => Math.ceil(
  (usage?.input_tokens ?? 0) * PRICE.input +
  (usage?.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite +
  (usage?.cache_read_input_tokens ?? 0) * PRICE.cacheRead +
  (usage?.output_tokens ?? 0) * PRICE.output);

const TRIES = 40;
const DEADLINE_MS = 8000;

export class StoreDown extends Error {}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function torontoDay(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}

// Adds to a count unless that would pass its limit. True if it counted.
async function claim(store, key, limit, deadline, amount = 1) {
  for (let i = 0; i < TRIES && Date.now() < deadline; i++) {
    const entry = await store.getWithMetadata(key, { consistency: "strong" });
    let result;
    if (entry === null) {
      if (amount > limit) return false;
      result = await store.set(key, String(Math.max(0, amount)), { onlyIfNew: true });
    } else {
      const used = Number(entry.data);
      if (!Number.isInteger(used) || used < 0 || !entry.etag) throw new StoreDown("bad count");
      if (used + amount > limit) return false;
      result = await store.set(key, String(Math.max(0, used + amount)), { onlyIfMatch: entry.etag });
    }
    if (result?.modified === true) return true;
    await sleep(10 + Math.random() * 40 * Math.min(i + 1, 5));
  }
  throw new StoreDown("could not write the count");
}

// A random secret for the day, so that the stored codes can't be turned back
// into network addresses by trying them all once the day's entries are gone.
async function daySalt(store, day) {
  const key = `salt/${day}`;
  const have = await store.get(key, { consistency: "strong" });
  if (have) return have;
  const fresh = crypto.randomBytes(32).toString("hex");
  const made = await store.set(key, fresh, { onlyIfNew: true });
  if (made?.modified === true) return fresh;
  const other = await store.get(key, { consistency: "strong" });
  if (!other) throw new StoreDown("no salt");
  return other;
}

const spendKey = (month) => `month/${month}/spend`;

// Replaces the money set aside with what the message really cost. If this
// can't be saved, the larger amount stays, so the demo stops early, not late.
export async function settle(store, cost, now) {
  try {
    await claim(store, spendKey(torontoDay(now).slice(0, 7)), Infinity, Date.now() + DEADLINE_MS, cost - SET_ASIDE);
  } catch (err) {
    console.error("cost not settled:", err?.message ?? "");
  }
}

// Returns null when the message may go ahead, or the reason it may not.
export async function claimMessage(store, { ip, browserId, now = new Date(), limits = LIMITS }) {
  const deadline = Date.now() + DEADLINE_MS;
  const day = torontoDay(now);
  const month = day.slice(0, 7);
  try {
    const salt = await daySalt(store, day);
    const code = (...parts) =>
      crypto.createHmac("sha256", salt).update(parts.join("|")).digest("hex").slice(0, 32);
    const steps = [
      ["visitor", `day/${day}/visitor/${code(ip, browserId)}`, limits.perVisitorPerDay],
      ["network", `day/${day}/network/${code(ip)}`, limits.perNetworkPerDay],
      ["day", `day/${day}/total`, limits.totalPerDay],
      ["month", `month/${month}`, limits.totalPerMonth],
    ];
    for (const [name, key, limit] of steps) {
      if (!(await claim(store, key, limit, deadline))) return name;
    }
    if (!(await claim(store, spendKey(month), BUDGET, deadline, SET_ASIDE))) return "month";
    return null;
  } catch (err) {
    console.error("limits unavailable:", err?.message ?? "");
    return "store";
  }
}

// Removes earlier days' entries. Safe to run at any time.
export async function forgetEarlierDays(store, now = new Date()) {
  const day = torontoDay(now);
  try {
    for (const prefix of ["day/", "salt/"]) {
      const { blobs } = await store.list({ prefix });
      const old = blobs.map((b) => b.key).filter((k) => k.split("/")[1] < day);
      for (let i = 0; i < old.length; i += 20) {
        await Promise.all(old.slice(i, i + 20).map((k) => store.delete(k)));
      }
    }
  } catch (err) {
    console.error("cleanup skipped:", err?.message ?? "");
  }
}
