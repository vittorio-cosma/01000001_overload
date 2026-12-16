/**
 * FEED PLATES — the Naiads subscription board.
 *
 * The graphic that fades in as the feed dissolves: the ad narrated at the open of
 * chapter 1 — "a gothic-themed board floating before him … inviting him to accept
 * and subscribe to the new beta for Naiads: Echoes of the Abyss, the latest
 * blockbuster adventure universe."
 *
 * Canon says gothic, so every board is a gothic board — but it varies per draw so
 * no two feeds show the same card. Four independent dimensions, picked from the
 * board seed stream (board.ts): the FRAME shape, the TITLE font, the CTA button
 * shape, and the emblem LOGO. Each is emitted as a data-attribute the stylesheet
 * keys off; the logo is one of a small set of inline abyssal/water sigils. Every
 * word is drawn from the canon sentence — no invented copy. Decorative (the whole
 * plate is aria-hidden); the button is non-interactive set dressing.
 */

import type { CSSProperties } from "react";
import type { Theme, BoardSpec, BoardLogo } from "./types";
import { styles } from "./feed-styles";

const COPY = {
  kicker: "New beta",
  title: "NAIADS",
  colon: "Echoes of the Abyss",
  tag: "the latest blockbuster adventure universe",
  cta: "Accept & Subscribe",
  badge: "BETA",
} as const;

/** The emblem above the title — an abyssal / water sigil, recoloured by --glow.
 *  All on a 24×24 grid, stroke in currentColor so the board's glow carries. */
function Logo({ kind }: { kind: BoardLogo }) {
  const common = {
    className: styles.bLogo,
    viewBox: "0 0 24 24",
    "aria-hidden": true,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (kind) {
    case "trident":
      return (
        <svg {...common}>
          <path d="M12 3v18" />
          <path d="M5 7v3a7 7 0 0 0 14 0V7" />
          <path d="M5 7l-1.5 2M19 7l1.5 2M12 3l-1.6 2.2M12 3l1.6 2.2" />
          <path d="M9.5 20.5h5" />
        </svg>
      );
    case "wave":
      return (
        <svg {...common}>
          <path d="M2 9c2.5-3 4.5-3 7 0s4.5 3 7 0 4.5-3 6 0" />
          <path d="M2 15c2.5-3 4.5-3 7 0s4.5 3 7 0 4.5-3 6 0" opacity="0.65" />
        </svg>
      );
    case "crescent":
      return (
        <svg {...common}>
          <path d="M16.5 3.5a8 8 0 1 0 3.5 13 6.5 6.5 0 0 1-3.5-13z" />
          <path d="M19 4.5l.6 1.6L21 7l-1.4.7L19 9.5l-.6-1.8L17 7l1.4-.9z" />
        </svg>
      );
    case "droplet":
      return (
        <svg {...common}>
          <path d="M12 3c3.2 4 6 7 6 10a6 6 0 0 1-12 0c0-3 2.8-6 6-10z" />
          <path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5" opacity="0.7" />
        </svg>
      );
    case "sigil":
    default:
      return (
        <svg {...common}>
          <path d="M12 2l3.2 6.3L22 12l-6.8 3.7L12 22l-3.2-6.3L2 12l6.8-3.7z" />
          <circle cx="12" cy="12" r="2.4" />
        </svg>
      );
  }
}

export function AdBoard({
  glow,
  theme,
  board,
}: {
  glow: string;
  theme: Theme;
  board: BoardSpec;
}) {
  return (
    <div
      className={`${styles.board} ${styles.boardGothic}`}
      data-theme={theme}
      data-shape={board.shape}
      data-font={board.font}
      data-cta={board.cta}
      style={{ "--glow": glow } as CSSProperties}
    >
      <div className={styles.bInner}>
        <Logo kind={board.logo} />
        <span className={styles.bKicker}>{COPY.kicker}</span>
        <span className={styles.bTitle} data-text={COPY.title}>
          {COPY.title}
        </span>
        <span className={styles.bColon}>{COPY.colon}</span>
        <span className={styles.bTag}>{COPY.tag}</span>
        <span className={styles.bCta} role="presentation">
          {COPY.cta}
          <span className={styles.bBadge}>{COPY.badge}</span>
        </span>
      </div>
    </div>
  );
}
