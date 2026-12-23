// sync-content — copy the manuscript into the app before build/dev.
//
// The story is the author's source of truth at the repo root (../chapters).
// We copy the top-level Markdown into web/content/chapters (gitignored) so the
// reader reads from a statically-scoped folder inside the app. This keeps the
// engine/content split clean, keeps the deploy bundle small, and avoids tracing
// the whole repo (only the published chapters ship).
//
// old-drafts/ and other subfolders are intentionally NOT copied — only canon.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
// Mirrors story.config.ts `contentDir`. If a fork keeps chapters elsewhere,
// change this one path (and contentDir) to match.
const SRC = path.resolve(root, "../chapters");
const DEST = path.resolve(root, "content/chapters");

// Private planning notes that may sit beside the chapters on the author's
// machine. Never copy them into the app.
const SKIP = new Set(["beat-sheet.md"]);

if (!fs.existsSync(SRC)) {
  console.error(`[sync-content] source not found: ${SRC}`);
  process.exit(1);
}

fs.rmSync(DEST, { recursive: true, force: true });
fs.mkdirSync(DEST, { recursive: true });

const files = fs
  .readdirSync(SRC, { withFileTypes: true })
  .filter((d) => d.isFile() && d.name.endsWith(".md") && !SKIP.has(d.name))
  .map((d) => d.name);

for (const name of files) {
  fs.copyFileSync(path.join(SRC, name), path.join(DEST, name));
}

console.log(`[sync-content] copied ${files.length} manuscript file(s) → content/chapters`);
