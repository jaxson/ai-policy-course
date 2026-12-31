// Stands in for Netlify Blobs, following its documented rules for conditional
// writes: onlyIfNew, onlyIfMatch, and { modified, etag } as the result.
export const blobs = { data: new Map(), down: null, n: 0, slow: 4 };
const wait = () => new Promise((r) => setTimeout(r, Math.random() * blobs.slow));
const check = (op) => { if (blobs.down === "all" || blobs.down === op) throw new Error("store is down"); };
export function getStore() {
  return {
    async get(k) { await wait(); check("read"); return blobs.data.get(k)?.value ?? null; },
    async getWithMetadata(k) {
      await wait(); check("read");
      const e = blobs.data.get(k); const copy = e && { data: e.value, etag: e.etag, metadata: {} };
      await wait(); return copy ?? null;
    },
    async set(k, value, o = {}) {
      await wait(); check("write");
      const e = blobs.data.get(k);
      if ((o.onlyIfNew && e) || (o.onlyIfMatch && e?.etag !== o.onlyIfMatch)) return { modified: false };
      const etag = `"${++blobs.n}"`; blobs.data.set(k, { value, etag }); return { modified: true, etag };
    },
    async delete(k) { check("write"); blobs.data.delete(k); },
    async list({ prefix }) { check("read"); return { blobs: [...blobs.data.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
  };
}
