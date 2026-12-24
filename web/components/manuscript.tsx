import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { rehypeAnnotate } from "@/lib/annotations";
import { rehypeParagraphKeys } from "@/lib/paragraph-keys";
import { InlinePlate } from "@/components/scenes/inline-plate";
import { FloatingPlate } from "@/components/scenes/floating/floating-plate";
import { FeedReveal } from "@/components/scenes/feed/feed-reveal";
import { MeteoriteStrike } from "@/components/scenes/strike/meteorite-strike";
import type { InlinePlacement } from "@/lib/scenes/inline";
import type { FloatingPlacement } from "@/lib/scenes/floating";
import type { FeedRevealPlacement } from "@/lib/scenes/reveals";
import type { StrikePlacement } from "@/lib/scenes/strikes";

/**
 * In-world markup renderer.
 *
 * The manuscript embeds the novel's diegetic AR/HUD tags as literal text:
 *   <alert …>…</alert>, <net …>…</net>, <lan …>, <slan …>, <cbu …>,
 *   <strm>, <sys_log>, <sys_chat>, <sys_auth>
 * plus free-form synth "feed-speech": <did you turn your public feed on?>.
 *
 * These are intentional in-world markup, NOT HTML. Many carry malformed
 * attributes (unquoted colons/semicolons/spaces) or underscores in the tag
 * name — both of which CommonMark's inline-HTML grammar rejects, so without
 * help they'd leak as literal `<alert …>` text on the page.
 *
 * We never touch the source files; we transform a copy at render time:
 *   1. preprocess() rewrites each in-world tag into VALID HTML — underscores
 *      removed, raw attributes parked in a single quoted data-meta — and wraps
 *      free-form feed-speech. CommonMark then accepts them, keeping inner
 *      Markdown formatting intact.
 *   2. react-markdown + rehype-raw parse the result (parse5).
 *   3. the components map turns each tag into a quiet, styled wrapper.
 *      Faraday / Focus keeps them calm; Immersive will make them glow later.
 */

// Tag names CommonMark will accept (letters only) → our render "kind".
// sys_log / sys_chat / sys_auth are renamed here because `_` is illegal in a
// CommonMark tag name.
const TAG_KINDS: Record<string, string> = {
  alert: "alert",
  net: "net",
  lan: "lan",
  slan: "slan",
  cbu: "cbu",
  strm: "strm",
  syslog: "sys",
  syschat: "sys",
  sysauth: "sys",
};

// Which kinds render as block (<aside>) vs inline (<span>).
const BLOCK = new Set(["strm", "syslog", "syschat", "sysauth"]);

type IWProps = { children?: ReactNode; "data-meta"?: string };

function makeTag(name: string, kind: string) {
  const as = BLOCK.has(name) ? "aside" : "span";
  // data-meta must reach the DOM: pseudocode-motion.tsx reads what the tag DOES
  // from it (sever, query, scatter, priority), and Faraday's notation CSS keys
  // off it to tell a message from a described action.
  function InWorld({ children, "data-meta": meta }: IWProps) {
    const Tag = as;
    return (
      <Tag className="iw" data-kind={kind} data-meta={meta}>
        {children}
      </Tag>
    );
  }
  InWorld.displayName = `InWorld_${name}`;
  return InWorld;
}

// The author's struck-through edit marks stay visible but clearly "cut".
function Struck(props: ComponentPropsWithoutRef<"del">) {
  return <del className="struck" {...props} />;
}

const COMPONENTS = {
  ...Object.fromEntries(
    Object.entries(TAG_KINDS).map(([name, kind]) => [name, makeTag(name, kind)]),
  ),
  feed: makeTag("feed", "feed"),
  del: Struck,
} as unknown as Components;

// The leading plain text of a rendered node — enough to recognise which
// paragraph this is, so a scene plate can be dropped in just before it.
function leadText(node: ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) {
    for (const c of node) {
      const t = leadText(c);
      if (t) return t;
    }
    return "";
  }
  if (node && typeof node === "object" && "props" in node) {
    return leadText((node as { props?: { children?: ReactNode } }).props?.children);
  }
  return "";
}

// A <p> renderer that drops a chapter's scene plates in just before the matching
// paragraph (match = the paragraph's text starts with a placement's anchor).
// Three kinds: an inline plate (a block always between paragraphs), a floating
// plate (rides the gutter beside the paragraph), and a feed reveal (a collapsed
// block that opens once when scrolled into view), all anchored the same way.
function makeParagraph(
  plates: InlinePlacement[],
  floats: FloatingPlacement[],
  reveals: FeedRevealPlacement[],
  strikes: StrikePlacement[],
  slug: string,
) {
  function Paragraph({ children, ...props }: ComponentPropsWithoutRef<"p"> & { node?: unknown }) {
    // react-markdown passes a hast `node` we must not spread onto the DOM <p>.
    const rest = { ...props };
    delete (rest as { node?: unknown }).node;
    const lead = leadText(children as ReactNode).replace(/^\s+/, "");
    const hit = plates.find((pl) => lead.startsWith(pl.anchor));
    const floatHit = floats.find((fl) => lead.startsWith(fl.anchor));
    const revealHit = reveals.find((rv) => lead.startsWith(rv.anchor));
    const strikeHit = strikes.find((st) => lead.startsWith(st.anchor));
    return (
      <>
        {hit && <InlinePlate spec={hit.spec} slug={slug} />}
        {floatHit && <FloatingPlate slug={slug} anchorKey={floatHit.anchorKey} />}
        {/* last before the <p>, so the reveal's / strike's next sibling is this
            paragraph — its scroll reference for the one-shot trigger. */}
        {revealHit && <FeedReveal slug={slug} revealKey={revealHit.revealKey} />}
        {strikeHit && <MeteoriteStrike slug={slug} strikeKey={strikeHit.strikeKey} />}
        <p {...rest}>{children}</p>
      </>
    );
  }
  Paragraph.displayName = "ProseParagraph";
  return Paragraph;
}

const KNOWN_NAMES = Object.keys(TAG_KINDS);
const OPEN_TAG = new RegExp(`<(${KNOWN_NAMES.join("|")})\\b([^>]*?)(\\/?)>`, "gi");

export function preprocess(src: string): string {
  let s = src;

  // 1. Rename underscore tag names (CommonMark forbids `_` in tag names).
  s = s
    .replace(/<(\/?)sys_log\b/gi, "<$1syslog")
    .replace(/<(\/?)sys_chat\b/gi, "<$1syschat")
    .replace(/<(\/?)sys_auth\b/gi, "<$1sysauth");

  // 2. Park each in-world tag's raw (often malformed) attributes in a single
  //    quoted data-meta, so CommonMark accepts the tag as HTML. Closing tags
  //    (</alert> etc.) are already valid and left untouched.
  s = s.replace(OPEN_TAG, (_m, tag: string, attrs: string, slash: string) => {
    const meta = attrs.trim();
    const close = slash ? " /" : "";
    if (!meta) return `<${tag}${close}>`;
    return `<${tag} data-meta="${meta.replace(/"/g, "&quot;")}"${close}>`;
  });

  // 3. Wrap free-form synth feed-speech — a bracketed sentence ending in `?`/`!`,
  //    e.g. `<did you turn your public feed on?>`. The terminal `?`/`!` + an
  //    interior space means this never matches the structured tags above.
  s = s.replace(/<([a-z][a-z0-9]*\s[^<>]*[?!])>/gi, "<feed>$1</feed>");

  return s;
}

export function Manuscript({
  source,
  annotate = false,
  plates,
  floats,
  reveals,
  strikes,
  slug,
}: {
  source: string;
  annotate?: boolean;
  /** scene plates to drop inline, each before its anchored paragraph */
  plates?: InlinePlacement[];
  /** scene plates that float in the gutter, each beside its anchored paragraph */
  floats?: FloatingPlacement[];
  /** one-shot feed reveals, each opening once before its anchored paragraph */
  reveals?: FeedRevealPlacement[];
  /** one-shot meteorite strikes, each firing once as its anchored paragraph scrolls in */
  strikes?: StrikePlacement[];
  slug?: string;
}) {
  // AR annotation is additive decoration applied to the parsed tree (never the
  // source). rehype-raw must run first so the in-world tags exist as elements
  // the annotator can recognise and skip. Off by default (e.g. the epigraph).
  const rehypePlugins = annotate ? [rehypeRaw, rehypeParagraphKeys, rehypeAnnotate] : [rehypeRaw];
  const hasPlates =
    (plates?.length ?? 0) + (floats?.length ?? 0) + (reveals?.length ?? 0) + (strikes?.length ?? 0) > 0;
  const components =
    hasPlates && slug
      ? ({
          ...COMPONENTS,
          p: makeParagraph(plates ?? [], floats ?? [], reveals ?? [], strikes ?? [], slug),
        } as unknown as Components)
      : COMPONENTS;
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={rehypePlugins}
      components={components}
    >
      {preprocess(source)}
    </ReactMarkdown>
  );
}
