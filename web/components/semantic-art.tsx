import { mulberry32 } from "@/lib/glitch";
import { Disc, Loz, Sq, sticker, f1, INK, PAPER, type Family } from "@/components/cutout-art";

/**
 * SEMANTIC INTERFERENCE — the chapter-motif sticker shelf.
 *
 * Same physical object as the generic library (cutout-art.tsx): a halftone
 * paper sticker with a white die-cut border. What is printed here is not
 * generic noise but the chapter's own furniture — the Naiad's ears, the
 * monorail, the horse, the coffee dispenser — drawn loose enough to stay
 * collage, never illustration. Which motif appears where is declared per
 * chapter in lib/semantics.ts (kind = index into SEM_FAMILIES here).
 *
 * Contract (identical to the generic library): viewBox "0 0 120 72", seeded
 * Rng only, every generated id derived from the per-instance pid (this file
 * creates none), discrete `designs` axes declared per family.
 * Audit at /dev/glitch-gallery (dev builds only).
 */

const SEM_LIST: Family[] = [
  {
    name: "elf",
    designs: 4, // eyes open or sleepy × two ear tilts
    draw: (r, pid) => {
      const awake = r() < 0.5;
      const tilt = r() < 0.5;
      const earL = tilt ? "M34 28 L10 10 L40 16 Z" : "M34 30 L8 18 L38 18 Z";
      const earR = tilt ? "M86 28 L110 10 L80 16 Z" : "M86 30 L112 18 L82 18 Z";
      return (
        <>
          <path d={earL} {...sticker(pid)} />
          <path d={earR} {...sticker(pid)} />
          <Disc pid={pid} r={26} />
          <path
            d="M36 28 Q40 16 52 14 Q60 8 68 14 Q80 16 84 28 Q76 20 68 22 Q60 16 52 22 Q44 20 36 28 Z"
            fill={INK}
          />
          <circle cx="38" cy="30" r="4" fill={INK} />
          <circle cx="82" cy="30" r="4" fill={INK} />
          {awake ? (
            <g fill={INK}>
              <circle cx="51" cy="38" r="3.4" />
              <circle cx="69" cy="38" r="3.4" />
            </g>
          ) : (
            <g stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round">
              <path d="M46 38 Q51 42 56 38" />
              <path d="M64 38 Q69 42 74 38" />
            </g>
          )}
          <path d="M55 48 Q60 51 65 48" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </>
      );
    },
  },
  {
    name: "game",
    designs: 5, // controller, pixel heart, or health bar at three fills
    draw: (r, pid) => {
      const kind = Math.floor(r() * 3);
      if (kind === 0)
        return (
          <>
            <Loz pid={pid} />
            <g fill={INK}>
              <rect x="34" y="30" width="22" height="7.5" rx="2" />
              <rect x="41.2" y="22.8" width="7.5" height="22" rx="2" />
            </g>
            <circle cx="78" cy="30" r="5" fill={INK} />
            <circle cx="88" cy="40" r="5" fill={INK} />
          </>
        );
      if (kind === 1) {
        const px = [
          [48, 22], [54, 22], [66, 22], [72, 22],
          [42, 28], [48, 28], [54, 28], [60, 28], [66, 28], [72, 28], [78, 28],
          [42, 34], [48, 34], [54, 34], [60, 34], [66, 34], [72, 34], [78, 34],
          [48, 40], [54, 40], [60, 40], [66, 40], [72, 40],
          [54, 46], [60, 46], [66, 46],
          [60, 52],
        ];
        return (
          <>
            <Sq pid={pid} />
            <g fill={INK}>
              {px.map(([x, y], i) => (
                <rect key={i} x={x} y={y} width="6" height="6" />
              ))}
            </g>
          </>
        );
      }
      const fill = 1 + Math.floor(r() * 3);
      return (
        <>
          <Loz pid={pid} />
          <rect x="26" y="28" width="68" height="16" rx="3" fill="none" stroke={INK} strokeWidth="3" />
          {[0, 1, 2].map((i) =>
            i < fill ? <rect key={i} x={30 + i * 21.5} y="32" width="17.5" height="8" fill={INK} /> : null,
          )}
        </>
      );
    },
  },
  {
    name: "samurai",
    designs: 2, // crescent or horned crest
    draw: (r, pid) => {
      const crescent = r() < 0.5;
      return (
        <>
          <Disc pid={pid} />
          <path d="M36 40 Q36 18 60 16 Q84 18 84 40 Z" fill={INK} />
          <path d="M34 40 L28 52 L44 46 Z M86 40 L92 52 L76 46 Z" fill={INK} />
          <rect x="44" y="40" width="32" height="6" rx="2" fill={INK} />
          <path d="M48 52 H72" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          {crescent ? (
            <path d="M44 20 Q60 2 76 20 Q60 12 44 20 Z" fill={INK} />
          ) : (
            <g fill={INK}>
              <path d="M52 20 Q46 8 38 6 Q50 4 56 16 Z" />
              <path d="M68 20 Q74 8 82 6 Q70 4 64 16 Z" />
            </g>
          )}
        </>
      );
    },
  },
  {
    name: "metro",
    designs: 3, // monorail front, tunnel mouth, route map
    draw: (r, pid) => {
      const kind = Math.floor(r() * 3);
      if (kind === 0)
        return (
          <>
            <Sq pid={pid} />
            <rect x="38" y="12" width="44" height="34" rx="10" fill={INK} />
            <rect x="44" y="18" width="32" height="12" rx="4" fill={PAPER} />
            <circle cx="50" cy="40" r="2.6" fill={PAPER} />
            <circle cx="70" cy="40" r="2.6" fill={PAPER} />
            <rect x="56" y="46" width="8" height="8" fill={INK} />
            <rect x="34" y="54" width="52" height="5" rx="2.5" fill={INK} />
          </>
        );
      if (kind === 1)
        return (
          <>
            <Disc pid={pid} />
            <path d="M38 56 V34 Q38 12 60 12 Q82 12 82 34 V56 Z" fill={INK} />
            <path d="M50 56 L56 30 M70 56 L64 30" stroke={PAPER} strokeWidth="2.5" />
            <path d="M57 32 H63 M55 40 H65 M52 49 H68" stroke={PAPER} strokeWidth="2" />
          </>
        );
      const stops = 3 + Math.floor(r() * 2);
      const line: string[] = [];
      const dots = [];
      for (let i = 0; i < stops; i++) {
        const x = 28 + (64 / (stops - 1)) * i;
        const y = 36 + (i % 2 === 0 ? -8 : 8);
        line.push(`${f1(x)},${f1(y)}`);
        dots.push(<circle key={i} cx={f1(x)} cy={f1(y)} r="4" fill={PAPER} stroke={INK} strokeWidth="2.5" />);
      }
      return (
        <>
          <Loz pid={pid} />
          <polyline
            points={line.join(" ")}
            fill="none"
            stroke={INK}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {dots}
        </>
      );
    },
  },
  {
    name: "horse",
    designs: 2, // facing either way
    draw: (r, pid) => {
      const flip = r() < 0.5;
      return (
        <>
          <Disc pid={pid} />
          <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined}>
            <path
              d="M46 62 Q44 44 36 38 Q30 34 32 28 Q34 24 42 26 L48 14 L54 22 L62 12 L66 24 Q78 28 80 42 L80 62 Z"
              fill={INK}
            />
            <circle cx="44" cy="30" r="1.8" fill={PAPER} />
            <circle cx="56" cy="28" r="2" fill={PAPER} />
          </g>
        </>
      );
    },
  },
  {
    name: "chicken",
    designs: 3, // hen either way, or the drumstick
    draw: (r, pid) => {
      const kind = Math.floor(r() * 3);
      if (kind === 2)
        return (
          <>
            <Loz pid={pid} />
            <path
              d="M34 44 Q30 30 44 24 Q58 18 70 28 Q80 36 74 46 Q64 54 50 50 Z"
              fill={INK}
              transform="rotate(-18 60 36)"
            />
            <path d="M72 46 L86 56" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            <circle cx="88" cy="58" r="4.5" fill={INK} />
            <circle cx="93" cy="54" r="4.5" fill={INK} />
          </>
        );
      const flip = kind === 1;
      return (
        <>
          <Disc pid={pid} />
          <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined}>
            <path
              d="M42 38 Q42 24 56 24 Q60 14 68 16 Q66 22 64 24 Q80 26 80 38 Q80 52 60 52 Q42 52 42 38 Z"
              fill={INK}
            />
            <path d="M56 52 V58 M64 52 V58" stroke={INK} strokeWidth="2.6" />
            <path d="M53 58 H59 M61 58 H67" stroke={INK} strokeWidth="2.2" />
            <polygon points="68 16 76 18 68 21" fill={INK} />
            <circle cx="66" cy="19" r="1.4" fill={PAPER} />
            <path d="M60 13 Q62 9 65 12 Q67 9 69 13" fill={INK} />
          </g>
        </>
      );
    },
  },
  {
    name: "compass",
    designs: 2, // the two arrows, never at right angles
    draw: (r, pid) => {
      const alt = r() < 0.5;
      const a1 = alt ? -58 : -32;
      const a2 = alt ? 97 : 124;
      const tip = (deg: number, len: number) => {
        const rad = (deg * Math.PI) / 180;
        return { x: f1(60 + len * Math.cos(rad)), y: f1(36 + len * Math.sin(rad)) };
      };
      const p1 = tip(a1, 24);
      const p2 = tip(a2, 20);
      return (
        <>
          <Disc pid={pid} />
          <circle cx="60" cy="36" r="24" fill="none" stroke={INK} strokeWidth="2.5" />
          <g stroke={INK} strokeWidth="2">
            <path d="M60 10 V15 M60 57 V62 M34 36 H39 M81 36 H86" />
          </g>
          <path d={`M60 36 L${p1.x} ${p1.y}`} stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx={p1.x} cy={p1.y} r="3.4" fill={INK} />
          <path
            d={`M60 36 L${p2.x} ${p2.y}`}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="4 3"
          />
          <circle cx="60" cy="36" r="3.2" fill={INK} />
        </>
      );
    },
  },
  {
    name: "bicycle",
    designs: 2, // facing either way
    draw: (r, pid) => {
      const flip = r() < 0.5;
      return (
        <>
          <Loz pid={pid} />
          <g
            transform={flip ? "translate(120 0) scale(-1 1)" : undefined}
            stroke={INK}
            fill="none"
            strokeWidth="3"
          >
            <circle cx="38" cy="44" r="12" />
            <circle cx="82" cy="44" r="12" />
            <path d="M38 44 L54 24 L76 24 L82 44 M54 24 L58 44 L38 44 M58 44 L76 24" strokeLinejoin="round" />
            <path d="M50 22 H58 M76 24 L74 16 L82 14" strokeLinecap="round" />
          </g>
        </>
      );
    },
  },
  {
    name: "ant",
    designs: 2, // marching either way
    draw: (r, pid) => {
      const flip = r() < 0.5;
      return (
        <>
          <Loz pid={pid} />
          <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined}>
            <ellipse cx="40" cy="38" rx="12" ry="9" fill={INK} />
            <ellipse cx="58" cy="36" rx="8" ry="7" fill={INK} />
            <circle cx="74" cy="32" r="7.5" fill={INK} />
            <g stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round">
              <path d="M52 42 L46 54 M58 43 L58 55 M64 41 L70 53" />
              <path d="M77 26 Q80 18 86 16 M71 26 Q70 18 64 15" />
            </g>
            <circle cx="77" cy="30" r="1.6" fill={PAPER} />
          </g>
        </>
      );
    },
  },
  {
    name: "armchair",
    designs: 2, // with or without headrest — wheels always
    draw: (r, pid) => {
      const head = r() < 0.5;
      return (
        <>
          <Sq pid={pid} />
          {head && <rect x="47" y="8" width="26" height="9" rx="4" fill={INK} />}
          <rect x="44" y="18" width="32" height="24" rx="5" fill={INK} />
          <rect x="38" y="34" width="44" height="10" rx="4" fill={INK} />
          <path d="M38 36 Q34 36 34 28 M82 36 Q86 36 86 28" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M60 44 V52" stroke={INK} strokeWidth="4" />
          <path d="M46 58 L60 52 L74 58 M60 52 V58" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          <g fill={INK}>
            <circle cx="46" cy="60" r="2.6" />
            <circle cx="60" cy="61" r="2.6" />
            <circle cx="74" cy="60" r="2.6" />
          </g>
        </>
      );
    },
  },
  {
    name: "coffee",
    designs: 2, // cup or the dispenser
    draw: (r, pid) => {
      const cup = r() < 0.5;
      if (cup)
        return (
          <>
            <Disc pid={pid} />
            <path d="M42 30 H74 L71 52 Q70 56 66 56 H50 Q46 56 45 52 Z" fill={INK} />
            <path d="M74 33 Q84 33 84 40 Q84 47 72 46" stroke={INK} strokeWidth="3.5" fill="none" />
            <ellipse cx="58" cy="30" rx="16" ry="3.4" fill={PAPER} stroke={INK} strokeWidth="2" />
            <g stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round">
              <path d="M50 24 Q48 20 51 16" />
              <path d="M58 25 Q56 20 59 15" />
              <path d="M66 24 Q64 20 67 16" />
            </g>
          </>
        );
      return (
        <>
          <Sq pid={pid} />
          <rect x="38" y="10" width="44" height="48" rx="4" fill="none" stroke={INK} strokeWidth="3.5" />
          <rect x="38" y="10" width="44" height="12" fill={INK} />
          <rect x="56" y="26" width="8" height="6" fill={INK} />
          <path d="M52 44 H68 L66 52 H54 Z" fill={INK} />
          <path d="M58 33 V40 M62 33 V40" stroke={INK} strokeWidth="2" />
          <circle cx="76" cy="30" r="1.8" fill={INK} />
        </>
      );
    },
  },
  {
    name: "faraday",
    designs: 2, // the server-room door, or broadcast struck out
    draw: (r, pid) => {
      const door = r() < 0.5;
      if (door)
        return (
          <>
            <Sq pid={pid} />
            <rect x="42" y="10" width="36" height="52" rx="2" fill={INK} />
            <rect x="50" y="18" width="20" height="16" fill={PAPER} />
            <g stroke={INK} strokeWidth="1.6">
              <path d="M50 22 H70 M50 26 H70 M50 30 H70" />
              <path d="M54 18 V34 M59 18 V34 M64 18 V34" />
            </g>
            <rect x="68" y="42" width="6" height="3" rx="1.5" fill={PAPER} />
          </>
        );
      return (
        <>
          <Disc pid={pid} />
          <circle cx="60" cy="40" r="4" fill={INK} />
          <g stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round">
            <path d="M50 30 Q60 22 70 30 M44 22 Q60 8 76 22" />
          </g>
          <path d="M38 58 L82 14" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        </>
      );
    },
  },
  {
    name: "bag",
    designs: 2, // plain, or flashing its lost stripes
    draw: (r, pid) => {
      const lost = r() < 0.5;
      return (
        <>
          <Loz pid={pid} />
          <path
            d="M34 30 Q34 24 40 24 L80 24 Q86 24 86 30 L86 48 Q86 52 82 52 L38 52 Q34 52 34 48 Z"
            fill={INK}
          />
          <path d="M48 24 Q48 14 60 14 Q72 14 72 24" stroke={INK} strokeWidth="4" fill="none" />
          {lost ? (
            <g fill={PAPER}>
              <rect x="40" y="30" width="40" height="4" transform="rotate(-6 60 32)" />
              <rect x="40" y="38" width="40" height="4" transform="rotate(-6 60 40)" />
              <rect x="40" y="46" width="40" height="4" transform="rotate(-6 60 48)" />
            </g>
          ) : (
            <rect x="52" y="34" width="16" height="10" rx="2" fill={PAPER} />
          )}
        </>
      );
    },
  },
  {
    name: "asteroids",
    designs: 2, // the swarm alone, or bearing down on the moon's edge
    draw: (r, pid) => {
      const moon = r() < 0.5;
      const rocks = [];
      for (let i = 0; i < 4; i++) {
        const cx = 34 + r() * 28 + i * 3;
        const cy = 18 + r() * 28;
        const rr = 3 + r() * 4.5;
        rocks.push(
          <g key={i}>
            <circle cx={f1(cx)} cy={f1(cy)} r={f1(rr)} fill={INK} />
            <path
              d={`M${f1(cx - rr - 10)} ${f1(cy - 3)} h6 M${f1(cx - rr - 8)} ${f1(cy + 2)} h5`}
              stroke={INK}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>,
        );
      }
      return (
        <>
          <Disc pid={pid} />
          {moon && (
            <>
              <path d="M82 14 Q94 36 82 58 Q90 36 82 14 Z" fill={INK} />
              <circle cx="85" cy="28" r="1.8" fill={INK} />
              <circle cx="84" cy="44" r="2.2" fill={INK} />
            </>
          )}
          {rocks}
        </>
      );
    },
  },
  {
    name: "ad",
    designs: 4, // floating product card, subscribe prompt, NEW! burst, price tag
    draw: (r, pid) => {
      const kind = Math.floor(r() * 4);
      if (kind === 0)
        return (
          <>
            <Sq pid={pid} />
            <rect x="34" y="14" width="52" height="44" rx="4" fill={INK} />
            <rect x="39" y="19" width="42" height="18" rx="2" fill={PAPER} />
            <g fill={PAPER}>
              <rect x="39" y="41" width="30" height="3.5" rx="1.75" />
              <rect x="39" y="48" width="22" height="3.5" rx="1.75" />
            </g>
            <rect x="63" y="46" width="18" height="9" rx="2.5" fill={PAPER} />
          </>
        );
      if (kind === 1)
        return (
          <>
            <Loz pid={pid} />
            <rect x="28" y="20" width="48" height="18" rx="9" fill={INK} />
            <rect x="35" y="27" width="20" height="4" rx="2" fill={PAPER} />
            <path d="M60 24 l7 5 l-7 5 Z" fill={PAPER} />
            <path d="M64 40 L64 60 L69 55 L72 61 L75.5 59 L72.5 53 L79 53 Z" fill={INK} />
          </>
        );
      if (kind === 2) {
        const pts: string[] = [];
        for (let i = 0; i < 24; i++) {
          const ang = (Math.PI / 12) * i;
          const rad = i % 2 === 0 ? 26 : 18;
          pts.push(`${f1(60 + rad * Math.cos(ang))},${f1(36 + rad * Math.sin(ang))}`);
        }
        return (
          <>
            <Disc pid={pid} r={28} />
            <polygon points={pts.join(" ")} fill={INK} />
            <g fill={PAPER}>
              <rect x="49" y="33.5" width="22" height="4" rx="2" />
              <rect x="53" y="27" width="14" height="3" rx="1.5" />
            </g>
          </>
        );
      }
      return (
        <>
          <Loz pid={pid} />
          <path d="M32 36 L54 20 L86 30 L78 56 L46 54 Z" fill={INK} />
          <circle cx="52" cy="29" r="4" fill={PAPER} />
          <g fill={PAPER}>
            <rect x="54" y="38" width="22" height="4.5" rx="2" />
            <rect x="54" y="46" width="13" height="3" rx="1.5" />
          </g>
        </>
      );
    },
  },
];

export const SEM_FAMILIES: readonly Family[] = SEM_LIST;
export const SEM_COUNT = SEM_LIST.reduce((s, fam) => s + fam.designs, 0);

/** Print one seeded chapter-motif design inside the caller's <svg>. */
export function SemanticArt({ kind, vs, pid }: { kind: number; vs: number; pid: string }) {
  const fam = SEM_LIST[kind % SEM_LIST.length];
  return <>{fam.draw(mulberry32(vs), pid)}</>;
}
