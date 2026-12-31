// Joins the instructions and the policy text into one module for the server,
// and one text file that visitors can download. Run after editing either:
//   node lib/build-prompt.mjs
import fs from "node:fs";
const at = (p) => new URL(p, import.meta.url);
const prompt = fs.readFileSync(at("./prompt.txt"), "utf8") + "\n" + fs.readFileSync(at("../public/policy-text.txt"), "utf8");
fs.writeFileSync(at("./system-prompt.mjs"),
  "// Made by lib/build-prompt.mjs. Edit prompt.txt or public/policy-text.txt instead.\n" +
  `export const SYSTEM_PROMPT = ${JSON.stringify(prompt)};\n`);
fs.writeFileSync(at("../public/run-it-yourself.txt"), prompt);
console.log(`${prompt.length} characters`);
