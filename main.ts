// Fridge Raid Breakfast — entry program.
// Writes one complete student breakfast recipe to the entry file
// (/output/entry.txt, or $MAKEFUN_OUTPUT / $MAKEFUN_OUTPUT_DIR when set),
// enforcing the competition gate: UTF-8 text, 1-1000 characters, not
// only whitespace. The recipe itself is checked for the parts the
// brief requires — a name, amounts, numbered steps, a protein figure —
// before anything is written, and the written file is read back and
// compared so a partial write can never pass silently.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const RECIPE = `The 9-Minute Fridge-Raid Melt

One pan, one plate, zero washing-up regrets. Crispy toast, jammy eggs, garlicky spinach and a cool yogurt drizzle — breakfast that tastes like you actually tried.

Serves 1 · 9 minutes · ~28 g protein · about $1.30

Ingredients
- 2 eggs
- 2 slices bread
- 40 g frozen spinach (a good handful)
- 30 g grated cheddar (or whatever cheese is going sad in the drawer)
- 2 tbsp Greek yogurt
- 1 tsp butter or oil
- Salt, pepper and chilli flakes

Steps
1. Melt the butter in a pan over medium heat. Tip in the spinach and cook 2 minutes, stirring, until wilted and dry.
2. Push the spinach to one side, crack in the eggs and season with salt and pepper. Fry 2 minutes until the whites set.
3. Scatter the cheese over the eggs, cover with a lid or plate and cook 1 minute until melted and gooey.
4. Toast the bread while the eggs finish. Slide the eggs and spinach onto the toast.
5. Dollop the yogurt on top, add chilli flakes and eat straight away.`;

function entryPath(): string {
  // $MAKEFUN_OUTPUT_DIR names a directory outright (the harness-style
  // override); $MAKEFUN_OUTPUT names a file, or a directory when it
  // ends in a slash or already exists as one.
  const dirOverride = process.env.MAKEFUN_OUTPUT_DIR;
  if (dirOverride && dirOverride.trim() !== "") {
    return resolve(dirOverride, "entry.txt");
  }
  const override = process.env.MAKEFUN_OUTPUT;
  if (override && override.trim() !== "") {
    const isExistingDir = existsSync(override) && statSync(override).isDirectory();
    // A bare name with no file extension (e.g. "out") is a directory;
    // a dotted name (e.g. "entry.txt") is the file itself.
    const base = override.split("/").pop() ?? "";
    const looksLikeDir = override.endsWith("/") || isExistingDir || !base.includes(".");
    return looksLikeDir ? resolve(override, "entry.txt") : resolve(override);
  }
  return "/output/entry.txt";
}

// The brief's non-negotiables: a catchy name, an ingredient list with
// amounts, numbered steps in order, and a protein figure per serving.
function checkRecipe(text: string): void {
  const problems: string[] = [];
  if (!/^The .+$/m.test(text)) problems.push("missing recipe name");
  if (!/^Ingredients$/m.test(text)) problems.push("missing Ingredients section");
  if (!/^Steps$/m.test(text)) problems.push("missing Steps section");
  if (!/^\d+\. /m.test(text)) problems.push("no numbered steps");
  if (!/\d+ g protein/.test(text)) problems.push("no protein figure per serving");
  if (!/minutes/.test(text)) problems.push("no cooking time");
  if (problems.length > 0) {
    throw new Error(`recipe fails brief checks: ${problems.join("; ")}`);
  }
}

function main(): void {
  const text = RECIPE.trim() + "\n";
  checkRecipe(text);
  if (text.length < 1 || text.length > 1000) {
    throw new Error(`entry is ${text.length} chars, outside the 1-1000 gate`);
  }
  if (text.trim() === "") {
    throw new Error("entry is only whitespace");
  }
  const target = entryPath();
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, text, "utf8");
  const roundTrip = readFileSync(target, "utf8");
  if (roundTrip !== text) {
    throw new Error("written entry does not match the recipe (round-trip mismatch)");
  }
  console.log(`wrote ${text.length} chars to ${target}`);
}

main();
