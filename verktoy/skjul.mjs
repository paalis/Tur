#!/usr/bin/env node
// Gjør hemmelig tekst uleselig i kildekoden (tilsløring, ikke ekte kryptering).
//   node verktoy/skjul.mjs "Vi skal til ..."      -> kodet streng
//   node verktoy/skjul.mjs --vis "kodet streng"   -> klartekst
//   node verktoy/skjul.mjs --vis-alt              -> vis alt skjult innhold i js/innhold.js
import { readFileSync } from "node:fs";

const NOKKEL = "julegave-2026";

function xor(bytes) {
  const k = new TextEncoder().encode(NOKKEL);
  return bytes.map((b, i) => b ^ k[i % k.length]);
}
const skjul = (t) => Buffer.from(xor(new TextEncoder().encode(t))).toString("base64");
const vis = (s) => new TextDecoder().decode(xor(new Uint8Array(Buffer.from(s, "base64"))));

const [arg, verdi] = process.argv.slice(2);
if (arg === "--vis") console.log(vis(verdi));
else if (arg === "--vis-alt") {
  const src = readFileSync(new URL("../js/innhold.js", import.meta.url), "utf8");
  for (const m of src.matchAll(/s\("([A-Za-z0-9+/=]+)"\)/g)) console.log("•", vis(m[1]));
} else if (arg) console.log(`s("${skjul(arg)}")`);
else console.log('Bruk: node verktoy/skjul.mjs "tekst"  |  --vis "kode"  |  --vis-alt');
