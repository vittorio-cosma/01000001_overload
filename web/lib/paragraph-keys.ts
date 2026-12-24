import { createHash } from "node:crypto";

type HNode = { type: string; tagName?: string; properties?: Record<string, unknown>; children?: HNode[]; value?: string };

const textOf = (n: HNode): string => (n.type === "text" ? (n.value ?? "") : (n.children ?? []).map(textOf).join(""));

/**
 * rehype plugin: gives each paragraph a `data-p` key made from its own words, so
 * a comment stays on its paragraph when others are added or cut around it. If
 * the paragraph itself is rewritten the key changes, and the comment falls back
 * to the quote saved with it. Runs before the annotator, on the bare prose.
 */
export function rehypeParagraphKeys() {
  return (tree: HNode) => {
    const seen = new Map<string, number>();
    const walk = (n: HNode) => {
      if (n.type === "element" && n.tagName === "p") {
        const text = textOf(n).replace(/\s+/g, " ").trim();
        if (text) {
          const key = createHash("sha256").update(text).digest("hex").slice(0, 12);
          const nth = (seen.get(key) ?? 0) + 1;
          seen.set(key, nth);
          n.properties = { ...n.properties, "data-p": nth > 1 ? `${key}-${nth}` : key };
        }
        return;
      }
      n.children?.forEach(walk);
    };
    walk(tree);
  };
}
