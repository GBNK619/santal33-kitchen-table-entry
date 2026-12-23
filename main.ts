import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const text = `Santal 33 at the Kitchen Table (100 g, beginner)
Original inspired-by blend, not the proprietary formula. Use fragrance oils for sandalwood, iris, violet, leather and papyrus; home extraction is impractical.
Ingredients:
84.5 g perfumer's alcohol
6.0 g sandalwood oil
2.5 g cedar oil
1.5 g papyrus oil
1.5 g iris oil
1.2 g cardamom oil
1.0 g violet oil
1.0 g leather oil
0.8 g ambroxan
Total: 100.0 g
Method:
1. Use a 0.1 g scale and clean glass bottle. Weigh alcohol first.
2. Add sandalwood, cedar, papyrus and leather. Swirl gently.
3. Add iris, violet and ambroxan. Swirl again.
4. Add cardamom last, seal, label and date the bottle.
5. Macerate and cure 4 weeks in a cool dark place. Shake gently daily for week 1, then twice weekly.
6. Smell on a paper strip at weeks 2 and 4; rest longer if still harsh.
Safety: Patch test first: 1 drop on inner elbow, wait 24 hours, stop if irritation. Keep away from flame, eyes and children. Do not ingest.`;

function validate(value: string): void {
  if (value.length < 1 || value.length > 1000) {
    throw new Error(`Length must be 1-1000 characters, got ${value.length}`);
  }
  if (value !== value.trim()) {
    throw new Error("Text must not have leading or trailing whitespace");
  }
  if (value.includes("\u2014")) {
    throw new Error("Text must not contain an em dash");
  }
  const notes = [
    "sandalwood",
    "cardamom",
    "iris",
    "violet",
    "ambrox",
    "leather",
    "papyrus",
    "cedar",
  ];
  const lower = value.toLowerCase();
  for (const note of notes) {
    if (!lower.includes(note)) throw new Error(`Missing note: ${note}`);
  }
  const amounts = [...value.matchAll(/^(\d+(?:\.\d+)?) g /gm)].map((m) =>
    Number(m[1]),
  );
  if (amounts.length !== 9 || amounts.some((n) => !(n > 0))) {
    throw new Error(`Expected 9 positive ingredient amounts, got ${amounts.length}`);
  }
  const total = amounts.reduce((sum, n) => sum + n, 0);
  if (Math.abs(total - 100) > 1e-9) {
    throw new Error(`Gram amounts must sum to 100.0, got ${total.toFixed(2)}`);
  }
  // Alcohol is the carrier and sandalwood the largest fragrance component.
  if (amounts[0] < 80 || amounts[1] !== Math.max(...amounts.slice(1))) {
    throw new Error("Alcohol must dominate and sandalwood must lead the fragrance");
  }
  const required = [
    "patch test",
    "1 drop on inner elbow",
    "wait 24 hours",
    "stop if irritation",
    "macerate",
    "cure 4 weeks",
    "cool dark",
    "paper strip",
    "cardamom last",
    "do not ingest",
  ];
  for (const phrase of required) {
    if (!lower.includes(phrase)) throw new Error(`Missing required phrase: ${phrase}`);
  }
  // Mixing order: woody base before iris/violet, cardamom after both.
  const baseAt = lower.indexOf("add sandalwood");
  const heartAt = lower.indexOf("add iris");
  const cardamomAt = lower.indexOf("add cardamom last");
  if (!(baseAt < heartAt && heartAt < cardamomAt)) {
    throw new Error("Mixing steps must run base, then heart, then cardamom last");
  }
}

validate(text);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), text, "utf8");
console.log(`Wrote ${text.length} characters to ${join(outDir, "entry.txt")}`);
