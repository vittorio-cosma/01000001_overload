/**
 * BOT PLATES — where a chapter's c41n3 portrait plate sits.
 *
 * Unlike the inline / floating / reveal / strike scenes (each matched to a
 * paragraph's opening text), the bot plate closes a chapter: it lands at the
 * very END, after the last paragraph, so the page renders it after the
 * manuscript rather than threading it through the paragraph matcher.
 *
 * Pure data; append-only. At most one plate per chapter. The bot number pins
 * which Robot frame set the plate decodes — canon holds every set is c41n3, so
 * the choice is presentation, not a different character.
 */

/** A resolved bot-plate placement: a stable key + which Robot frame set. */
export type BotPlacement = { revealKey: string; bot: number };

const PLACEMENTS: Record<string, BotPlacement> = {
  // Chapter 2 — c41n3 closes the chapter (Robot2 frame set).
  "01000002-meteorite-strike": { revealKey: "end", bot: 2 },
};

/** The bot plate to close a chapter with, or null if the chapter has none. */
export function botPlateFor(slug: string): BotPlacement | null {
  return PLACEMENTS[slug] ?? null;
}
