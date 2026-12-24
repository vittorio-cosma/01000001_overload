/**
 * Turns spam into a blacked-out ad. Emails, links, phone numbers and @handles
 * are always hidden. Capitalised words are hidden too, since any of them may be
 * a name: that hides too much, which on an ad looks right. The author can show
 * or hide single words before the ad goes up, but never reveal a contact detail.
 */

export type Piece = {
  text: string;
  /** space: never hidden · word: the author may toggle it · contact: always hidden */
  kind: "space" | "word" | "contact";
  hidden: boolean;
};

const CONTACT = new RegExp(
  [
    "[^\\s@<>()]+@[^\\s@<>()]+\\.[^\\s@<>()]+", // email
    "(?:https?:\\/\\/|www\\.)\\S+", // link
    "(?:[\\p{L}\\p{N}-]+\\.)+[\\p{L}]{2,}(?:\\/\\S*)?", // bare domain
    "@[\\p{L}\\p{N}_.]+", // handle
    "\\+?\\d(?:[\\s().-]{0,2}\\d){5,}", // phone, account or card number
  ].join("|"),
  "giu",
);
const WORD = /[\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*/gu;

// Common words that open a sentence, so a capital alone doesn't make them a name.
const PLAIN = new Set(
  ("a an and are as at be best but buy can cheap click contact do for free from get good great hello hey hi how i i'm i’m i've i’ve if in is it it's it’s " +
    "just make my need no not now of offer on or order our please sell so thank thanks that the their them then there these they this to today try " +
    "up us visit want was we we're we’re what when where which who why will win with write yes you your").split(" "),
);

function looksLikeName(word: string, sender: Set<string>): boolean {
  const lower = word.toLowerCase();
  if (sender.has(lower)) return true;
  if (/\p{Lo}/u.test(word)) return true; // scripts without capitals: hide it all
  return /\p{Lu}/u.test(word) && !PLAIN.has(lower);
}

export function pieces(text: string, senderName?: string | null): Piece[] {
  const sender = new Set((senderName ?? "").toLowerCase().match(WORD) ?? []);
  const out: Piece[] = [];
  const plain = (s: string) => {
    let last = 0;
    for (const m of s.matchAll(WORD)) {
      if (m.index > last) out.push({ text: s.slice(last, m.index), kind: "space", hidden: false });
      out.push({ text: m[0], kind: "word", hidden: looksLikeName(m[0], sender) });
      last = m.index + m[0].length;
    }
    if (last < s.length) out.push({ text: s.slice(last), kind: "space", hidden: false });
  };
  let last = 0;
  for (const m of text.matchAll(CONTACT)) {
    if (m.index > last) plain(text.slice(last, m.index));
    out.push({ text: m[0], kind: "contact", hidden: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) plain(text.slice(last));
  return out;
}

/** A bar whose length gives nothing exact away. */
export const bar = (text: string) => "█".repeat(Math.min(8, Math.max(3, text.length)));

/** The public text. `hidden` is the author's choice of word positions, if made. */
export function censor(text: string, senderName?: string | null, hidden?: number[]): string {
  const chosen = hidden && new Set(hidden);
  return pieces(text, senderName)
    .map((p, i) => {
      const hide = p.kind === "contact" || (p.kind === "word" && (chosen ? chosen.has(i) : p.hidden));
      return hide ? bar(p.text) : p.text;
    })
    .join("")
    .slice(0, 4000);
}

/** Keeps mail apps from turning links and addresses into something to click. */
export const unlink = (text: string) => text.replace(CONTACT, (m) => m.replace(/[.:@]/g, "$&\u200b"));

/** How many links a text carries. Two or more hold it for the author. */
export function countLinks(text: string): number {
  // Links run together with commas or brackets are still several links.
  const apart = text.replace(/https?:\/\//gi, " $&").replace(/[,;|<>()[\]"]/g, " ");
  return [...apart.matchAll(CONTACT)].filter((m) => !/^[^/]*@/.test(m[0]) && /\p{L}/u.test(m[0])).length;
}
