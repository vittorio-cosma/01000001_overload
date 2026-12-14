import { mulberry32, type Rng } from "@/lib/glitch";

/**
 * INTERFERENCE — the sticker library.
 *
 * Every cutout is the same physical object: a halftone paper sticker with a
 * white die-cut border, pasted over the page. What is printed on it comes
 * from this registry — 28 motif families, each with its own discrete design
 * axes (gaze, spike count, screen content…) plus continuous seeded jitter,
 * so no two pasted stickers are ever quite the same. The discrete design
 * space alone is DESIGN_COUNT (156) distinct graphics. The ink itself can be
 * spot-coloured per paste (the engine tints the halftone dots, heat-pooled);
 * some eyes print oil-slick iridescent, straight off the source frame.
 *
 * Keep MOTIF_POOL in lib/glitch.ts in sync with FAMILIES.length here.
 * Audit the whole library at /dev/glitch-gallery (dev builds only).
 */

export const INK = "#17150f";
export const PAPER = "#f0ede3";
const STICK = "#fdfcf7";

/** The die-cut: halftone fill + fat white border behind the silhouette. */
export const sticker = (pid: string) => ({
  fill: `url(#${pid})`,
  stroke: STICK,
  strokeWidth: 7,
  strokeLinejoin: "round" as const,
  paintOrder: "stroke" as const,
});

export const ch = <T,>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
export const f1 = (n: number) => Number(n.toFixed(1));

/** Oil-slick film — the iridescent sheen on the source frame's eyes. */
const Slick = ({ id }: { id: string }) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor="#12c8c8" />
    <stop offset=".5" stopColor="#e6287d" />
    <stop offset="1" stopColor="#f0a030" />
  </linearGradient>
);

/* Sticker backings — the handful of die-cut shapes everything prints on. */
export const Disc = ({ pid, r = 31 }: { pid: string; r?: number }) => (
  <circle cx="60" cy="36" r={r} {...sticker(pid)} />
);
export const Loz = ({ pid }: { pid: string }) => (
  <rect x="10" y="14" width="100" height="44" rx="18" {...sticker(pid)} />
);
export const Sq = ({ pid }: { pid: string }) => (
  <rect x="26" y="4" width="68" height="64" rx="12" {...sticker(pid)} />
);
export const Tri = ({ pid }: { pid: string }) => (
  <path d="M60 7 L109 63 L11 63 Z" {...sticker(pid)} />
);

function starPath(spikes: number, outer: number, inner: number): string {
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const rad = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / spikes - Math.PI / 2;
    pts.push(`${f1(60 + rad * Math.cos(a))} ${f1(36 + rad * Math.sin(a))}`);
  }
  return `M${pts.join(" L")} Z`;
}

function spiralPoints(turns: number, dir: number): string {
  const out: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const t = i / 64;
    const rad = 2 + t * 25;
    const a = dir * t * turns * 2 * Math.PI;
    out.push(`${f1(60 + rad * Math.cos(a))},${f1(36 + rad * Math.sin(a))}`);
  }
  return out.join(" ");
}

type Draw = (r: Rng, pid: string) => React.ReactNode;
export type Family = { name: string; designs: number; draw: Draw };

const FAMILIES_LIST: Family[] = [
  {
    name: "eye",
    designs: 80, // 4 lids × 5 gazes × bloodshot or clear × ink or oil-slick iris
    draw: (r, pid) => {
      const lid = ch(r, [4, 10, 16, 21] as const);
      const [gx, gy] = ch(r, [[0, 0], [-9, 0], [8, 0], [0, -6], [0, 5]] as const);
      const blood = r() < 0.5;
      const slick = r() < 0.4;
      const iris = 11 + r() * 7;
      const d = `M8 36 Q60 ${lid} 112 36 Q60 ${72 - lid} 8 36 Z`;
      return (
        <>
          <clipPath id={`${pid}x`}>
            <path d={d} />
          </clipPath>
          <path d={d} {...sticker(pid)} />
          {blood && (
            <g stroke={INK} strokeWidth="1.5" opacity=".6" fill="none" clipPath={`url(#${pid}x)`}>
              <path d="M15 36q9 -4 18 -2" />
              <path d="M105 36q-9 4 -18 2" />
              <path d="M17 40q8 2 15 1" />
            </g>
          )}
          <g clipPath={`url(#${pid}x)`}>
            <circle cx={60 + gx} cy={36 + gy} r={f1(iris)} fill={INK} />
            <circle cx={60 + gx} cy={36 + gy} r={f1(iris)} fill={`url(#${pid})`} opacity=".18" />
            {slick && (
              <>
                <Slick id={`${pid}ir`} />
                <circle cx={60 + gx} cy={36 + gy} r={f1(iris)} fill={`url(#${pid}ir)`} opacity=".5" />
              </>
            )}
            <circle cx={f1(60 + gx - iris * 0.35)} cy={f1(36 + gy - iris * 0.35)} r={f1(iris * 0.26)} fill={PAPER} />
          </g>
        </>
      );
    },
  },
  {
    name: "eye shut",
    designs: 4, // 3–6 lashes
    draw: (r, pid) => {
      const n = 3 + Math.floor(r() * 4);
      const lashes = [];
      for (let i = 0; i < n; i++) {
        const t = (i + 1) / (n + 1);
        const x = 14 + 92 * t;
        const y = 36 + 36 * t * (1 - t);
        lashes.push(
          <line key={i} x1={f1(x)} y1={f1(y)} x2={f1(x + (x < 60 ? -3 : 3))} y2={f1(y + 9)} stroke={INK} strokeWidth="3" strokeLinecap="round" />,
        );
      }
      return (
        <>
          <path d="M8 36 Q60 10 112 36 Q60 62 8 36 Z" {...sticker(pid)} />
          <path d="M14 36 Q60 54 106 36" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
          {lashes}
        </>
      );
    },
  },
  {
    name: "spiral",
    designs: 4, // 2 or 3 turns × either direction
    draw: (r, pid) => {
      const turns = ch(r, [2, 3] as const);
      const dir = r() < 0.5 ? 1 : -1;
      return (
        <>
          <Disc pid={pid} />
          <polyline points={spiralPoints(turns, dir)} fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
        </>
      );
    },
  },
  {
    name: "starburst",
    designs: 12, // 4 spike counts × 3 cores
    draw: (r, pid) => {
      const spikes = ch(r, [7, 9, 11, 13] as const);
      const core = Math.floor(r() * 3);
      return (
        <>
          <path d={starPath(spikes, 33, 16)} {...sticker(pid)} />
          {core === 1 && (
            <>
              <circle cx="60" cy="36" r="9" fill={INK} />
              <circle cx="57" cy="33" r="3" fill={PAPER} />
            </>
          )}
          {core === 2 && (
            <>
              <rect x="56.8" y="20" width="6.4" height="18" rx="3" fill={INK} />
              <circle cx="60" cy="46" r="3.6" fill={INK} />
            </>
          )}
        </>
      );
    },
  },
  {
    name: "reticle",
    designs: 4, // 1 or 2 rings × dot or pupil core
    draw: (r, pid) => {
      const rings = r() < 0.5 ? 1 : 2;
      const pupil = r() < 0.5;
      return (
        <>
          <Disc pid={pid} />
          <g stroke={INK} strokeWidth="3" fill="none">
            <circle cx="60" cy="36" r="19" />
            {rings === 2 && <circle cx="60" cy="36" r="10.5" strokeWidth="2.2" />}
            <path d="M60 8 V17 M60 55 V64 M32 36 H41 M79 36 H88" />
          </g>
          {pupil ? (
            <>
              <circle cx="60" cy="36" r="6" fill={INK} />
              <circle cx="58" cy="34" r="1.8" fill={PAPER} />
            </>
          ) : (
            <circle cx="60" cy="36" r="3.2" fill={INK} />
          )}
        </>
      );
    },
  },
  {
    name: "radar",
    designs: 2, // sweep left or right
    draw: (r, pid) => {
      const flip = r() < 0.5;
      const bx = 60 - 13 - r() * 8;
      const by = 36 + 6 + r() * 10;
      return (
        <>
          <Disc pid={pid} />
          <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined}>
            <g stroke={INK} strokeWidth="2" fill="none" strokeDasharray="4 5" opacity=".8">
              <circle cx="60" cy="36" r="19" />
              <circle cx="60" cy="36" r="10" />
            </g>
            <path d="M60 36 L60 9 A27 27 0 0 1 79.1 16.9 Z" fill={INK} opacity=".85" />
            <circle cx={f1(bx)} cy={f1(by)} r="3" fill={INK} />
          </g>
        </>
      );
    },
  },
  {
    name: "mast",
    designs: 2, // 2 or 3 broadcast arcs
    draw: (r, pid) => {
      const n = 2 + Math.floor(r() * 2);
      const radii = [10, 16, 22].slice(0, n);
      return (
        <>
          <Sq pid={pid} />
          <polygon points="56.5 62 63.5 62 61.5 18 58.5 18" fill={INK} />
          <path d="M57.6 30 H62.4 M57.2 40 H62.8 M56.8 50 H63.2" stroke={INK} strokeWidth="2" />
          <circle cx="60" cy="15.5" r="3.5" fill={INK} />
          <g stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round">
            {radii.map((R) => (
              <path
                key={R}
                d={`M ${f1(60 - 0.87 * R)} ${f1(16 + 0.5 * R)} A ${R} ${R} 0 0 1 ${f1(60 - 0.87 * R)} ${f1(16 - 0.5 * R)}
                    M ${f1(60 + 0.87 * R)} ${f1(16 + 0.5 * R)} A ${R} ${R} 0 0 0 ${f1(60 + 0.87 * R)} ${f1(16 - 0.5 * R)}`}
              />
            ))}
          </g>
        </>
      );
    },
  },
  {
    name: "cctv",
    designs: 2, // facing left or right
    draw: (r, pid) => {
      const flip = r() < 0.5;
      return (
        <>
          <Loz pid={pid} />
          <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined}>
            <rect x="40" y="15.5" width="26" height="3" rx="1.5" fill={INK} />
            <rect x="48" y="18" width="4" height="8" fill={INK} />
            <rect x="36" y="25" width="32" height="18" rx="3" fill={INK} />
            <polygon points="68 29 82 33 82 39 68 43" fill={INK} />
            <circle cx="78.5" cy="36" r="2.4" fill={PAPER} />
            <circle cx="40" cy="28.5" r="1.7" fill={PAPER} />
          </g>
        </>
      );
    },
  },
  {
    name: "crt",
    designs: 3, // static, test bars, or an eye on screen
    draw: (r, pid) => {
      const screen = Math.floor(r() * 3);
      const specks = [];
      if (screen === 0) {
        for (let i = 0; i < 16; i++) {
          specks.push(
            <rect key={i} x={f1(36 + r() * 46)} y={f1(15 + r() * 30)} width="2.4" height="2.4" fill={PAPER} />,
          );
        }
      }
      return (
        <>
          <Sq pid={pid} />
          <path d="M60 12 L50 5 M60 12 L70 5" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="33" y="12" width="54" height="38" rx="5" fill={INK} />
          {screen === 0 && specks}
          {screen === 1 &&
            [0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={36 + i * 9.6} y="15" width="5.4" height="32" fill={PAPER} opacity={1 - i * 0.19} />
            ))}
          {screen === 2 && (
            <>
              <path d="M39 31 Q60 18 81 31 Q60 44 39 31 Z" fill={PAPER} />
              <circle cx="60" cy="31" r="5.5" fill={INK} />
            </>
          )}
          <path d="M46 50 L42 58 M74 50 L78 58" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        </>
      );
    },
  },
  {
    name: "mouth",
    designs: 3, // scream, grin, stitched shut
    draw: (r, pid) => {
      const kind = Math.floor(r() * 3);
      if (kind === 0)
        return (
          <>
            <Loz pid={pid} />
            <ellipse cx="60" cy="36" rx="24" ry="15" fill={INK} />
            {[48, 56, 64].map((x) => (
              <rect key={x} x={x} y="22.5" width="6.5" height="6" fill={PAPER} />
            ))}
            {[52, 60].map((x) => (
              <rect key={x} x={x} y="44" width="6.5" height="5.5" fill={PAPER} />
            ))}
          </>
        );
      if (kind === 1) {
        const d = "M18 32 Q60 46 102 32 Q60 64 18 32 Z";
        return (
          <>
            <Loz pid={pid} />
            <clipPath id={`${pid}x`}>
              <path d={d} />
            </clipPath>
            <path d={d} fill={INK} />
            <g clipPath={`url(#${pid}x)`}>
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={30 + i * 12.5} y="30" width="8" height="12" fill={PAPER} />
              ))}
            </g>
          </>
        );
      }
      return (
        <>
          <Loz pid={pid} />
          <path d="M22 36 H98" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round">
            {[32, 45, 58, 71, 84].map((x) => (
              <path key={x} d={`M${x - 4} 28 L${x + 4} 44 M${x + 4} 28 L${x - 4} 44`} />
            ))}
          </g>
        </>
      );
    },
  },
  {
    name: "hand",
    designs: 2, // pointing, either hand
    draw: (r, pid) => {
      const flip = r() < 0.5;
      return (
        <>
          <Disc pid={pid} />
          <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined} fill={INK}>
            <rect x="55" y="11" width="10" height="26" rx="5" />
            <rect x="42" y="31" width="34" height="24" rx="10" />
            <circle cx="41" cy="41" r="7" />
          </g>
        </>
      );
    },
  },
  {
    name: "bolt",
    designs: 2, // either slant
    draw: (r, pid) => {
      const flip = r() < 0.5;
      return (
        <>
          <Disc pid={pid} />
          <polygon
            points="66 9 45 40 57 40 53 63 77 31 63 31"
            fill={INK}
            transform={flip ? "translate(120 0) scale(-1 1)" : undefined}
          />
        </>
      );
    },
  },
  {
    name: "skull",
    designs: 2, // round or angry sockets
    draw: (r, pid) => {
      const angry = r() < 0.5;
      return (
        <>
          <Sq pid={pid} />
          <circle cx="60" cy="30" r="21" fill={INK} />
          <rect x="48" y="43" width="24" height="15" rx="4" fill={INK} />
          {angry ? (
            <g fill={PAPER}>
              <polygon points="44 22 58 28 46 33" />
              <polygon points="76 22 62 28 74 33" />
            </g>
          ) : (
            <g fill={PAPER}>
              <circle cx="52" cy="27" r="5.8" />
              <circle cx="68" cy="27" r="5.8" />
            </g>
          )}
          <polygon points="60 34 56.5 40 63.5 40" fill={PAPER} />
          <g stroke={PAPER} strokeWidth="1.8">
            {[52, 57, 62, 67].map((x) => (
              <line key={x} x1={x} y1="44.5" x2={x} y2="56" />
            ))}
          </g>
        </>
      );
    },
  },
  {
    name: "keyhole",
    designs: 1,
    draw: (_r, pid) => (
      <>
        <Disc pid={pid} />
        <circle cx="60" cy="27" r="10.5" fill={INK} />
        <polygon points="54.5 33 65.5 33 70 56 50 56" fill={INK} />
      </>
    ),
  },
  {
    name: "orb",
    designs: 3, // 2–4 craters
    draw: (r, pid) => {
      const n = 2 + Math.floor(r() * 3);
      const craters = [];
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2;
        const dist = r() * 18;
        craters.push(
          <circle key={i} cx={f1(60 + dist * Math.cos(a))} cy={f1(36 + dist * Math.sin(a))} r={f1(3 + r() * 4)} fill={INK} opacity=".85" />,
        );
      }
      return (
        <>
          <Disc pid={pid} />
          {craters}
        </>
      );
    },
  },
  {
    name: "arrow",
    designs: 4, // four directions
    draw: (r, pid) => {
      const rot = ch(r, [0, 90, 180, 270] as const);
      return (
        <>
          <Disc pid={pid} />
          <polygon points="34 29 60 29 60 19 86 36 60 53 60 43 34 43" fill={INK} transform={`rotate(${rot} 60 36)`} />
        </>
      );
    },
  },
  {
    name: "barcode",
    designs: 2, // dense or sparse
    draw: (r, pid) => {
      const dense = r() < 0.5;
      const bars = [];
      let x = 24;
      while (x < 94) {
        const bw = dense ? 1.5 + r() * 3 : 3 + r() * 4;
        bars.push(<rect key={x} x={f1(x)} y="19" width={f1(bw)} height="34" fill={INK} />);
        x += bw + (dense ? 2 + r() * 3.5 : 3.5 + r() * 4);
      }
      return (
        <>
          <Loz pid={pid} />
          {bars}
        </>
      );
    },
  },
  {
    name: "stamp chip",
    designs: 3, // three legends
    draw: (r, pid) => (
      <>
        <Loz pid={pid} />
        <text
          x="60"
          y="37"
          textAnchor="middle"
          dominantBaseline="central"
          fill={INK}
          style={{ font: "11px var(--pixel)", letterSpacing: ".12em" }}
        >
          {ch(r, ["01000001", "NO SIGNAL", "WATCHING"] as const)}
        </text>
      </>
    ),
  },
  {
    name: "warning",
    designs: 2, // bang or eye
    draw: (r, pid) => {
      const eye = r() < 0.5;
      return (
        <>
          <Tri pid={pid} />
          {eye ? (
            <>
              <path d="M42 46 Q60 35 78 46 Q60 57 42 46 Z" fill={INK} />
              <circle cx="60" cy="46" r="4.6" fill={PAPER} />
              <circle cx="60" cy="46" r="2" fill={INK} />
            </>
          ) : (
            <>
              <rect x="56.6" y="24" width="6.8" height="19" rx="3.2" fill={INK} />
              <circle cx="60" cy="51.5" r="3.8" fill={INK} />
            </>
          )}
        </>
      );
    },
  },
  {
    name: "planet",
    designs: 2, // ring tilt
    draw: (r, pid) => {
      const tilt = ch(r, [-16, 12] as const);
      return (
        <>
          <Disc pid={pid} />
          <circle cx="60" cy="36" r="13.5" fill={INK} />
          <g stroke={PAPER} strokeWidth="2" fill="none">
            <path d="M48 32 Q60 28 72 32" />
            <path d="M47.5 40 Q60 44 72.5 40" />
          </g>
          <ellipse cx="60" cy="36" rx="26" ry="7.5" stroke={INK} strokeWidth="3.5" fill="none" transform={`rotate(${tilt} 60 36)`} />
        </>
      );
    },
  },
  {
    name: "waveform",
    designs: 3, // smooth, spiky, flatline blip
    draw: (r, pid) => {
      const kind = Math.floor(r() * 3);
      let pts: string;
      if (kind === 0) {
        const phase = r() * 6.28;
        const out = [];
        for (let x = 20; x <= 100; x += 4) out.push(`${x},${f1(36 + 13 * Math.sin(x / 14 + phase))}`);
        pts = out.join(" ");
      } else if (kind === 1) {
        const out = [];
        for (let x = 20; x <= 100; x += 5) out.push(`${x},${f1(36 + (r() * 2 - 1) * 15)}`);
        pts = out.join(" ");
      } else {
        pts = "20,36 48,36 52,33 56,14 60,55 64,31 68,36 100,36";
      }
      return (
        <>
          <Loz pid={pid} />
          <polyline points={pts} fill="none" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" />
        </>
      );
    },
  },
  {
    name: "pixel face",
    designs: 3, // smile, frown, gone
    draw: (r, pid) => {
      const kind = Math.floor(r() * 3);
      const mouth =
        kind === 0
          ? [[42, 45], [48, 49], [54, 51], [60, 51], [66, 49], [72, 45]]
          : [[42, 52], [48, 48], [54, 46], [60, 46], [66, 48], [72, 52]];
      return (
        <>
          <Sq pid={pid} />
          {kind === 2 ? (
            <g stroke={INK} strokeWidth="3" strokeLinecap="round">
              <path d="M44 22 L51 29 M51 22 L44 29 M69 22 L76 29 M76 22 L69 29" />
            </g>
          ) : (
            <g fill={INK}>
              <rect x="44" y="22" width="7" height="7" />
              <rect x="69" y="22" width="7" height="7" />
            </g>
          )}
          {kind === 2 ? (
            <rect x="42" y="48" width="36" height="5.5" fill={INK} />
          ) : (
            <g fill={INK}>
              {mouth.map(([x, y]) => (
                <rect key={x} x={x} y={y} width="6" height="6" />
              ))}
            </g>
          )}
        </>
      );
    },
  },
  {
    name: "lock",
    designs: 2, // shut or sprung
    draw: (r, pid) => {
      const open = r() < 0.5;
      return (
        <>
          <Disc pid={pid} />
          <path
            d={open ? "M50 33 V25 a10 10 0 0 1 20 0 v1" : "M50 33 V25 a10 10 0 0 1 20 0 V33"}
            stroke={INK}
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
          <rect x="44" y="33" width="32" height="24" rx="4" fill={INK} />
          <circle cx="60" cy="42" r="3.6" fill={PAPER} />
          <rect x="58.4" y="44" width="3.2" height="7" fill={PAPER} />
        </>
      );
    },
  },
  {
    name: "hourglass",
    designs: 1,
    draw: (_r, pid) => (
      <>
        <Disc pid={pid} />
        <path d="M44 14 H76 M44 58 H76" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <path d="M47 17 L73 17 L60 36 L73 55 L47 55 L60 36 Z" stroke={INK} strokeWidth="3" fill="none" strokeLinejoin="round" />
        <polygon points="55 26 65 26 60 33" fill={INK} />
        <polygon points="52 55 68 55 60 47" fill={INK} />
      </>
    ),
  },
  {
    name: "globe",
    designs: 1,
    draw: (_r, pid) => (
      <>
        <Disc pid={pid} />
        <g stroke={INK} fill="none">
          <circle cx="60" cy="36" r="22" strokeWidth="3" />
          <ellipse cx="60" cy="36" rx="8" ry="22" strokeWidth="2" />
          <ellipse cx="60" cy="36" rx="15.5" ry="22" strokeWidth="1.4" />
          <path d="M38 36 H82" strokeWidth="2" />
          <path d="M40 27 H80 M40 45 H80" strokeWidth="1.4" />
        </g>
      </>
    ),
  },
  {
    name: "ear",
    designs: 1,
    draw: (_r, pid) => (
      <>
        <Disc pid={pid} />
        <path
          d="M50 17 Q76 13 75 33 Q74 45 66 50 Q58 54 55 48 Q53 44 57 42"
          stroke={INK}
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M58 27 Q68 24 66 34 Q65 39 60 39" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  {
    name: "punctuation",
    designs: 2, // ? or !
    draw: (r, pid) => (
      <>
        <Disc pid={pid} />
        <text
          x="60"
          y="38"
          textAnchor="middle"
          dominantBaseline="central"
          fill={INK}
          style={{ font: "32px var(--pixel)" }}
        >
          {r() < 0.5 ? "?" : "!"}
        </text>
      </>
    ),
  },
  {
    // The Anchor — the broadcast mascot: a suit with a CRT for a head.
    // Keep ANCHOR_KIND in lib/glitch.ts in sync with this index (27).
    name: "anchor",
    designs: 4, // screen: static or an eye × tie or mic pin
    draw: (r, pid) => {
      const eyeOn = r() < 0.5;
      const mic = r() < 0.5;
      const specks = [];
      if (!eyeOn) {
        for (let i = 0; i < 12; i++) {
          specks.push(
            <rect key={i} x={f1(41 + r() * 36)} y={f1(11 + r() * 22)} width="2.2" height="2.2" fill={PAPER} />,
          );
        }
      }
      return (
        <>
          <path d="M24 64 Q28 44 60 44 Q92 44 96 64 Z" {...sticker(pid)} />
          <rect x="36" y="5" width="48" height="35" rx="5" {...sticker(pid)} />
          <rect x="39" y="8" width="42" height="29" rx="3" fill={INK} />
          {eyeOn ? (
            <>
              <path d="M46 22.5 Q60 13 74 22.5 Q60 32 46 22.5 Z" fill={PAPER} />
              <circle cx="60" cy="22.5" r="4" fill={INK} />
            </>
          ) : (
            specks
          )}
          <path d="M51 46 L60 57 L69 46" stroke={INK} strokeWidth="3" fill="none" strokeLinejoin="round" />
          {mic ? (
            <circle cx="60" cy="59" r="3.2" fill={INK} />
          ) : (
            <polygon points="57.2 48 62.8 48 61.6 62 58.4 62" fill={INK} />
          )}
        </>
      );
    },
  },
];

export const FAMILIES: readonly Family[] = FAMILIES_LIST;
export const DESIGN_COUNT = FAMILIES_LIST.reduce((s, fam) => s + fam.designs, 0);

/** Print one seeded design from the library inside the caller's <svg>. */
export function CutoutArt({ kind, vs, pid }: { kind: number; vs: number; pid: string }) {
  const fam = FAMILIES_LIST[kind % FAMILIES_LIST.length];
  return <>{fam.draw(mulberry32(vs), pid)}</>;
}

/** The Watcher — the mascot eye. Same die-cut object as the library eyes,
    but its pupil sits in a .gl-iris group the engine translates toward the
    pointer, and the iris always prints oil-slick. One per visit; never
    swapped out by a burst. */
export function WatcherArt({ vs, pid }: { vs: number; pid: string }) {
  const r = mulberry32(vs);
  const blood = r() < 0.4;
  const iris = 12 + r() * 5;
  const d = "M8 36 Q60 8 112 36 Q60 64 8 36 Z";
  return (
    <>
      <clipPath id={`${pid}x`}>
        <path d={d} />
      </clipPath>
      <path d={d} {...sticker(pid)} />
      {blood && (
        <g stroke={INK} strokeWidth="1.5" opacity=".6" fill="none" clipPath={`url(#${pid}x)`}>
          <path d="M15 36q9 -4 18 -2" />
          <path d="M105 36q-9 4 -18 2" />
        </g>
      )}
      <g clipPath={`url(#${pid}x)`}>
        <g className="gl-iris">
          <circle cx="60" cy="36" r={f1(iris)} fill={INK} />
          <Slick id={`${pid}ir`} />
          <circle cx="60" cy="36" r={f1(iris)} fill={`url(#${pid}ir)`} opacity=".45" />
          <circle cx={f1(60 - iris * 0.35)} cy={f1(36 - iris * 0.35)} r={f1(iris * 0.26)} fill={PAPER} />
        </g>
      </g>
    </>
  );
}
