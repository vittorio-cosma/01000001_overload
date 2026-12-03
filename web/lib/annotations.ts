/**
 * AR annotation — engine-side, canon-safe.
 *
 * In Immersive mode the reader "sees" the Mindframe tagging charged words in
 * the prose (a HUD underline + a small chip). This is purely additive
 * decoration applied to a COPY of the parsed tree at render time — it never
 * edits the manuscript Markdown, and it is forkable: a fork drops in its own
 * term registry below.
 *
 * Guarantees:
 *   · whole-word, case-insensitive, deterministic;
 *   · only the FIRST occurrence of each term in a chapter is wrapped (no clutter);
 *   · never descends into links, code, headings, or the in-world tags — so a
 *     term inside `<alert>…</alert>` or a URL is left alone;
 *   · the output is plain `<span class="ann …"><span class="w">word</span>
 *     <span class="chip">label</span></span>` — styled (and shown/hidden per
 *     mode) entirely in CSS.
 *
 * It runs as a rehype transform AFTER rehype-raw, so the in-world tags already
 * exist as elements we can recognise and skip.
 */

export type AnnotationTerm = {
  /** Regex source for the term (word-boundaried automatically). */
  match: string;
  /** Extra class → colour: "warn" (alert), "self" (amber), or "" (accent). */
  kind: "" | "warn" | "self";
  /** The chip label shown above the word in Immersive mode. */
  chip: string;
};

// The forkable registry. Keep it small and world-flavoured; order does not
// matter (matches are taken left-to-right across the text, first use only).
export const ANNOTATIONS: AnnotationTerm[] = [
  { match: "Michael", kind: "", chip: "subject · id locked" },
  { match: "Naiads?", kind: "", chip: "ip · Naiads™ feed" },
  { match: "insurance", kind: "self", chip: "intent · ad trigger" },
  { match: "Mindframe", kind: "", chip: "sys · collective mind" },
  { match: "Coolaid", kind: "self", chip: "net · node 1001" },
  { match: "alert", kind: "warn", chip: "priority · override" },
];

// Tag names whose subtree must never be annotated.
const SKIP = new Set([
  "a", "code", "pre", "h1", "h2", "h3",
  "alert", "net", "lan", "slan", "cbu", "strm", "syslog", "syschat", "sysauth", "feed", "del",
  "ann",
]);

type HNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HNode[];
  value?: string;
};

function annSpan(term: AnnotationTerm, matched: string): HNode {
  const className = term.kind ? ["ann", term.kind] : ["ann"];
  return {
    type: "element",
    tagName: "span",
    properties: { className },
    children: [
      { type: "element", tagName: "span", properties: { className: ["w"] }, children: [{ type: "text", value: matched }] },
      { type: "element", tagName: "span", properties: { className: ["chip"] }, children: [{ type: "text", value: term.chip }] },
    ],
  };
}

/**
 * rehype plugin factory. `seen` is per-render so dedup is scoped to one chapter.
 */
export function rehypeAnnotate() {
  const seen = new Set<string>();
  const combined = new RegExp(`\\b(${ANNOTATIONS.map((t) => t.match).join("|")})\\b`, "gi");
  // Resolve which registry term a matched substring belongs to.
  const resolve = (s: string): AnnotationTerm | null => {
    for (const t of ANNOTATIONS) {
      if (new RegExp(`^(?:${t.match})$`, "i").test(s)) return t;
    }
    return null;
  };

  const splitText = (value: string): HNode[] | null => {
    combined.lastIndex = 0;
    let m: RegExpExecArray | null;
    let last = 0;
    const out: HNode[] = [];
    let wrapped = false;
    while ((m = combined.exec(value))) {
      const term = resolve(m[0]);
      const key = term ? term.match.toLowerCase() : m[0].toLowerCase();
      if (!term || seen.has(key)) continue; // only the first use of each term
      seen.add(key);
      wrapped = true;
      if (m.index > last) out.push({ type: "text", value: value.slice(last, m.index) });
      out.push(annSpan(term, m[0]));
      last = m.index + m[0].length;
    }
    if (!wrapped) return null;
    if (last < value.length) out.push({ type: "text", value: value.slice(last) });
    return out;
  };

  const walk = (node: HNode): void => {
    const kids = node.children;
    if (!kids) return;
    for (let i = 0; i < kids.length; i++) {
      const child = kids[i];
      if (child.type === "element") {
        if (child.tagName && SKIP.has(child.tagName)) continue;
        walk(child);
      } else if (child.type === "text" && child.value) {
        const parts = splitText(child.value);
        if (parts) {
          kids.splice(i, 1, ...parts);
          i += parts.length - 1; // step past the nodes we just inserted
        }
      }
    }
  };

  return (tree: HNode) => walk(tree);
}
