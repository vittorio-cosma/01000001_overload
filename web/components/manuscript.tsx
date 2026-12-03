import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { rehypeAnnotate } from "@/lib/annotations";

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
const BLOCK = new Set(["strm", "syslog", "syschat"]);

type IWProps = { children?: ReactNode };

function makeTag(name: string, kind: string) {
  const as = BLOCK.has(name) ? "aside" : "span";
  function InWorld({ children }: IWProps) {
    const Tag = as;
    return (
      <Tag className="iw" data-kind={kind}>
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

export function Manuscript({ source, annotate = false }: { source: string; annotate?: boolean }) {
  // AR annotation is additive decoration applied to the parsed tree (never the
  // source). rehype-raw must run first so the in-world tags exist as elements
  // the annotator can recognise and skip. Off by default (e.g. the epigraph).
  const rehypePlugins = annotate ? [rehypeRaw, rehypeAnnotate] : [rehypeRaw];
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={rehypePlugins}
      components={COMPONENTS}
    >
      {preprocess(source)}
    </ReactMarkdown>
  );
}
