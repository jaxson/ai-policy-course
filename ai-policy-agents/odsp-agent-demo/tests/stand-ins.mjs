// Swaps the two packages for stand-ins, so the tests need no key, no network
// and no installed packages.
import { register } from "node:module";
register(`data:text/javascript,${encodeURIComponent(`
const map = { "@anthropic-ai/sdk": "fake-claude.mjs", "@netlify/blobs": "fake-blobs.mjs" };
export async function resolve(s, c, next) {
  return map[s] ? { url: new URL(map[s], ${JSON.stringify(new URL("./", import.meta.url).href)}).href, shortCircuit: true } : next(s, c);
}`)}`);
