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

const TRIES = 40;
const DEADLINE_MS = 8000;

export class StoreDown extends Error {}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function torontoDay(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}

// Adds one to a count unless it is already at its limit. True if it counted.
async function claim(store, key, limit, deadline) {
  for (let i = 0; i < TRIES && Date.now() < deadline; i++) {
    const entry = await store.getWithMetadata(key, { consistency: "strong" });
    let result;
    if (entry === null) {
      if (limit < 1) return false;
      result = await store.set(key, "1", { onlyIfNew: true });
    } else {
      const used = Number(entry.data);
      if (!Number.isInteger(used) || used < 0 || !entry.etag) throw new StoreDown("bad count");
      if (used >= limit) return false;
      result = await store.set(key, String(used + 1), { onlyIfMatch: entry.etag });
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
