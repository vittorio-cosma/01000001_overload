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
  {
    name: "brainfarm",
    designs: 3, // one black Kubrick-cube hangar, the eight-cube square from orbit, or a sealed cube door
    draw: (r, pid) => {
      const kind = Math.floor(r() * 3);
      if (kind === 1) {
        // eight hangars in a perfect square, the hub at the centre — flat from orbit
        const xs = [40, 60, 80];
        const ys = [16, 36, 56];
        const cubes = [];
        let i = 0;
        for (let gy = 0; gy < 3; gy++)
          for (let gx = 0; gx < 3; gx++) {
            if (gx === 1 && gy === 1) continue; // the centre is the hub, not a hangar
            cubes.push(<rect key={i++} x={xs[gx] - 6} y={ys[gy] - 6} width="12" height="12" fill={INK} />);
          }
        return (
          <>
            <Sq pid={pid} />
            <path d="M60 36 H40 M60 36 H80 M60 36 V16 M60 36 V56" stroke={INK} strokeWidth="1.4" opacity="0.5" />
            {cubes}
            <circle cx="60" cy="36" r="4.5" fill={INK} />
          </>
        );
      }
      if (kind === 2) {
        // a sealed cube: thick metal door and a small wired inspection window
        return (
          <>
            <Sq pid={pid} />
            <rect x="34" y="12" width="52" height="48" fill={INK} />
            <rect x="52" y="20" width="16" height="22" fill={PAPER} />
            <rect x="55" y="23" width="10" height="16" fill={INK} />
            <path d="M57 26 H63 M57 30 H63 M57 34 H63 M59 23 V39 M62 23 V39" stroke={PAPER} strokeWidth="1" />
            <circle cx="60" cy="52" r="2.2" fill={PAPER} />
          </>
        );
      }
      // a single black cube hangar, precast beams breaking the photovoltaic coating
      return (
        <>
          <Sq pid={pid} />
          <path d="M34 54 V22 L60 10 L86 22 V54 Z" fill={INK} />
          <path d="M34 22 L60 34 L86 22 M60 34 V58" stroke={PAPER} strokeWidth="1.6" fill="none" opacity="0.8" />
          <g stroke={PAPER} strokeWidth="2" opacity="0.9">
            <path d="M42 28 V52 M50 25 V55 M70 25 V55 M78 28 V52" />
          </g>
        </>
      );
    },
  },
  {
    name: "core",
    designs: 3, // a single CBU module, a rack of cores, or a shattered one
    draw: (r, pid) => {
      const kind = Math.floor(r() * 3);
      if (kind === 1) {
        // a rack of core modules, sunk one level below
        const rows = [20, 32, 44];
        return (
          <>
            <Sq pid={pid} />
            <rect x="36" y="12" width="48" height="48" rx="3" fill="none" stroke={INK} strokeWidth="3" />
            {rows.map((y) => (
              <g key={y}>
                <rect x="40" y={y} width="40" height="8" fill={INK} />
                <circle cx="44" cy={y + 4} r="1.6" fill={PAPER} />
              </g>
            ))}
          </>
        );
      }
      if (kind === 2) {
        // a shattered core — cracked right through
        return (
          <>
            <Disc pid={pid} />
            <rect x="40" y="20" width="40" height="32" rx="4" fill={INK} />
            <path d="M52 20 L48 36 L58 40 L50 52" stroke={PAPER} strokeWidth="2.4" fill="none" strokeLinejoin="round" />
            <path d="M70 20 L74 34 L66 38 L72 52" stroke={PAPER} strokeWidth="2" fill="none" strokeLinejoin="round" />
          </>
        );
      }
      // a single CBU module — a brain glyph on a canister with contact pins
      return (
        <>
          <Disc pid={pid} />
          <rect x="40" y="18" width="40" height="34" rx="6" fill={INK} />
          <path d="M50 34 Q50 26 58 26 Q60 22 64 25 Q70 24 70 31 Q74 33 71 38 Q72 44 64 44 Q58 48 52 44 Q47 42 50 34 Z" fill={PAPER} />
          <path d="M60 27 V45 M54 33 Q58 35 60 33 M66 37 Q62 39 60 37" stroke={INK} strokeWidth="1.2" fill="none" />
          <g stroke={INK} strokeWidth="2">
            <path d="M46 52 V58 M54 52 V58 M62 52 V58 M70 52 V58" />
          </g>
        </>
      );
    },
  },
  {
    name: "antenna",
    designs: 2, // the hub monolith crowned by a mast, or a lone mast pulsing rings
    draw: (r, pid) => {
      const hub = r() < 0.5;
      if (hub) {
        return (
          <>
            <Sq pid={pid} />
            <rect x="40" y="40" width="40" height="20" fill={INK} />
            <polygon points="57 40 63 40 61 14 59 14" fill={INK} />
            <circle cx="60" cy="12" r="3" fill={INK} />
            <g stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.85">
              <path d="M52 16 A11 11 0 0 1 52 8 M68 16 A11 11 0 0 0 68 8" />
            </g>
            <rect x="46" y="47" width="6" height="6" fill={PAPER} />
            <rect x="68" y="47" width="6" height="6" fill={PAPER} />
          </>
        );
      }
      // a lone mast, slow rings pulsing off its tip
      return (
        <>
          <Disc pid={pid} />
          <polygon points="57 62 63 62 61 20 59 20" fill={INK} />
          <path d="M53 62 L60 50 L67 62" stroke={INK} strokeWidth="2.5" fill="none" />
          <circle cx="60" cy="17" r="3.5" fill={INK} />
          <g stroke={INK} fill="none">
            <circle cx="60" cy="17" r="9" strokeWidth="2.4" opacity="0.8" />
            <circle cx="60" cy="17" r="16" strokeWidth="1.8" opacity="0.5" />
            <circle cx="60" cy="17" r="23" strokeWidth="1.3" opacity="0.3" />
          </g>
        </>
      );
    },
  },
  {
    name: "bot",
    designs: 2, // a wheeled maintenance drone, or one with a raised inspection arm
    draw: (r, pid) => {
      const arm = r() < 0.5;
      const flip = r() < 0.5;
      return (
        <>
          <Sq pid={pid} />
          <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined}>
            <rect x="38" y="34" width="38" height="18" rx="3" fill={INK} />
            <rect x="52" y="22" width="4" height="12" fill={INK} />
            <rect x="44" y="14" width="22" height="12" rx="3" fill={INK} />
            <circle cx="61" cy="20" r="3.4" fill={PAPER} />
            <circle cx="61" cy="20" r="1.4" fill={INK} />
            {arm && (
              <path d="M74 38 L88 28 L86 20" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <g fill={INK}>
              <circle cx="46" cy="54" r="4.5" />
              <circle cx="60" cy="54" r="4.5" />
              <circle cx="74" cy="54" r="4.5" />
            </g>
            <g fill={PAPER}>
              <circle cx="46" cy="54" r="1.6" />
              <circle cx="60" cy="54" r="1.6" />
              <circle cx="74" cy="54" r="1.6" />
            </g>
          </g>
        </>
      );
    },
  },
  {
    name: "workbot",
    designs: 2, // the whole industrial frame, or its bus-blank head close up
    draw: (r, pid) => {
      const head = r() < 0.5;
      if (head) {
        // the stark white rectangle head: two narrow black eye-lines over a cabled neck
        return (
          <>
            <Sq pid={pid} />
            <rect x="34" y="14" width="52" height="34" rx="7" fill={PAPER} stroke={INK} strokeWidth="3" />
            <rect x="42" y="30" width="16" height="3.4" fill={INK} />
            <rect x="62" y="30" width="16" height="3.4" fill={INK} />
            <g stroke={INK} strokeWidth="3">
              <path d="M44 48 V58 M52 48 V58 M60 48 V58 M68 48 V58 M76 48 V58" />
            </g>
          </>
        );
      }
      // the whole frame — white shell head and chest over black joints
      return (
        <>
          <Sq pid={pid} />
          <rect x="48" y="8" width="24" height="16" rx="4" fill={PAPER} stroke={INK} strokeWidth="2.5" />
          <rect x="53" y="15" width="6" height="2" fill={INK} />
          <rect x="61" y="15" width="6" height="2" fill={INK} />
          <rect x="57" y="24" width="6" height="5" fill={INK} />
          <path d="M40 30 H80 L76 52 H44 Z" fill={PAPER} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <g stroke={INK} strokeWidth="4" strokeLinecap="round">
            <path d="M42 34 L32 46 M78 34 L88 46" />
          </g>
          <g fill={INK}>
            <rect x="50" y="52" width="8" height="12" rx="2" />
            <rect x="62" y="52" width="8" height="12" rx="2" />
          </g>
        </>
      );
    },
  },
  {
    name: "bin",
    designs: 2, // a lidded metal bin, or an open one spilling rubbish
    draw: (r, pid) => {
      const open = r() < 0.5;
      if (open) {
        return (
          <>
            <Sq pid={pid} />
            <path d="M42 24 L46 62 H74 L78 24 Z" fill={INK} />
            <g stroke={PAPER} strokeWidth="2" opacity="0.8">
              <path d="M50 28 V58 M60 28 V60 M70 28 V58" />
            </g>
            <g fill={INK}>
              <circle cx="46" cy="18" r="4" />
              <rect x="66" y="12" width="9" height="9" transform="rotate(20 70 16)" />
              <path d="M54 16 L60 10 L66 16 Z" />
            </g>
          </>
        );
      }
      return (
        <>
          <Sq pid={pid} />
          <rect x="40" y="18" width="40" height="6" rx="2" fill={INK} />
          <rect x="56" y="12" width="8" height="6" rx="2" fill={INK} />
          <path d="M44 24 L48 62 H72 L76 24 Z" fill={INK} />
          <g stroke={PAPER} strokeWidth="2" opacity="0.85">
            <path d="M52 30 V56 M60 30 V58 M68 30 V56" />
          </g>
        </>
      );
    },
  },
  {
    name: "boxing",
    designs: 2, // a pair of gloves, or a single raised glove
    draw: (r, pid) => {
      const pair = r() < 0.5;
      if (pair) {
        return (
          <>
            <Loz pid={pid} />
            <g fill={INK}>
              <path d="M30 44 Q20 44 20 32 Q20 20 34 20 Q48 20 48 32 L48 50 Q48 56 40 56 L34 56 Q30 56 30 50 Z" />
              <path d="M48 28 Q42 28 42 34 Q42 40 48 40" />
              <path d="M90 44 Q100 44 100 32 Q100 20 86 20 Q72 20 72 32 L72 50 Q72 56 80 56 L86 56 Q90 56 90 50 Z" />
              <path d="M72 28 Q78 28 78 34 Q78 40 72 40" />
            </g>
            <g fill={PAPER}>
              <rect x="26" y="49" width="20" height="5" />
              <rect x="74" y="49" width="20" height="5" />
            </g>
          </>
        );
      }
      return (
        <>
          <Disc pid={pid} />
          <path d="M48 52 Q34 52 34 36 Q34 18 54 18 Q74 18 74 34 L74 54 Q74 62 62 62 L54 62 Q48 62 48 54 Z" fill={INK} />
          <path d="M74 30 Q66 30 66 38 Q66 46 74 46" fill={INK} />
          <rect x="44" y="55" width="26" height="6" fill={PAPER} />
          <path d="M54 24 Q62 26 62 34" stroke={PAPER} strokeWidth="2" fill="none" />
        </>
      );
    },
  },
  {
    name: "bell",
    designs: 2, // a ringing hand bell, or a snowbound bell tower
    draw: (r, pid) => {
      const tower = r() < 0.5;
      if (tower) {
        return (
          <>
            <Sq pid={pid} />
            <path d="M48 60 V26 L60 10 L72 26 V60 Z" fill={INK} />
            <path d="M54 26 Q60 20 66 26 L66 38 Q60 34 54 38 Z" fill={PAPER} />
            <circle cx="60" cy="31" r="3" fill={INK} />
            <rect x="44" y="60" width="32" height="3" fill={INK} />
          </>
        );
      }
      // a hand bell, swung, with a clapper and a couple of sound ticks
      const swing = r() < 0.5 ? -12 : 12;
      return (
        <>
          <Disc pid={pid} />
          <g transform={`rotate(${swing} 60 16)`}>
            <path d="M48 50 Q48 24 60 20 Q72 24 72 50 Z" fill={INK} />
            <rect x="44" y="50" width="32" height="5" rx="2" fill={INK} />
            <circle cx="60" cy="58" r="3.5" fill={INK} />
            <circle cx="60" cy="16" r="3" fill={INK} />
          </g>
          <g stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8">
            <path d="M82 34 Q88 32 88 26 M84 44 Q93 43 94 35" />
          </g>
        </>
      );
    },
  },
  {
    name: "van",
    designs: 2, // a kerbside van, or one with its rear doors flung open
    draw: (r, pid) => {
      const open = r() < 0.5;
      const flip = r() < 0.5;
      return (
        <>
          <Loz pid={pid} />
          <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined}>
            <path d="M24 50 V30 Q24 24 32 24 L64 24 L76 34 L92 36 Q98 37 98 44 L98 50 Z" fill={INK} />
            <path d="M34 28 H48 V34 H34 Z M54 28 L63 28 L71 35 L54 35 Z" fill={PAPER} />
            {open ? (
              <>
                <path d="M24 28 L12 22 L12 50 L24 50 Z" fill={INK} />
                <rect x="26" y="30" width="10" height="18" fill={PAPER} opacity="0.5" />
              </>
            ) : (
              <rect x="26" y="30" width="3" height="18" fill={PAPER} opacity="0.6" />
            )}
            <g fill={PAPER}>
              <circle cx="40" cy="50" r="7" />
              <circle cx="84" cy="50" r="7" />
            </g>
            <g fill={INK}>
              <circle cx="40" cy="50" r="3.4" />
              <circle cx="84" cy="50" r="3.4" />
            </g>
          </g>
        </>
      );
    },
  },
  {
    name: "hotdog",
    designs: 2, // the street cart under its awning, or a single dog in a bun
    draw: (r, pid) => {
      const dog = r() < 0.5;
      if (dog) {
        return (
          <>
            <Loz pid={pid} />
            <path d="M24 40 Q24 32 36 32 L84 32 Q96 32 96 40 Q96 48 84 48 L36 48 Q24 48 24 40 Z" fill={INK} />
            <rect x="34" y="34" width="52" height="5" rx="2.5" fill={PAPER} />
            <path d="M36 36 Q42 33 48 36 Q54 33 60 36 Q66 33 72 36 Q78 33 84 36" stroke={INK} strokeWidth="1.6" fill="none" />
          </>
        );
      }
      // a hot-dog cart with a striped awning and a wheel
      return (
        <>
          <Sq pid={pid} />
          <path d="M30 30 H90 L84 46 H36 Z" fill={INK} />
          <path d="M30 30 L36 18 H84 L90 30 Z" fill={INK} />
          <g fill={PAPER}>
            <path d="M38 30 L42 20 H50 L46 30 Z" />
            <path d="M54 30 L58 20 H66 L62 30 Z" />
            <path d="M70 30 L74 20 H82 L78 30 Z" />
          </g>
          <rect x="44" y="46" width="32" height="10" fill={INK} />
          <rect x="58" y="12" width="3" height="8" fill={INK} />
          <circle cx="52" cy="60" r="5" fill={INK} />
          <circle cx="52" cy="60" r="2" fill={PAPER} />
        </>
      );
    },
  },
  {
    name: "typewriter",
    designs: 2, // the whole machine, or its round keys close up
    draw: (r, pid) => {
      const keys = r() < 0.5;
      if (keys)
        return (
          <>
            <Loz pid={pid} />
            <g fill={INK}>
              {[0, 1, 2, 3].map((i) => (
                <circle key={`a${i}`} cx={f1(36 + i * 16)} cy="28" r="6.4" />
              ))}
              {[0, 1, 2].map((i) => (
                <circle key={`b${i}`} cx={f1(44 + i * 16)} cy="44" r="6.4" />
              ))}
            </g>
            <g fill="none" stroke={PAPER} strokeWidth="1.4">
              {[0, 1, 2, 3].map((i) => (
                <circle key={`c${i}`} cx={f1(36 + i * 16)} cy="28" r="4" />
              ))}
              {[0, 1, 2].map((i) => (
                <circle key={`d${i}`} cx={f1(44 + i * 16)} cy="44" r="4" />
              ))}
            </g>
          </>
        );
      return (
        <>
          <Sq pid={pid} />
          <rect x="48" y="8" width="24" height="16" fill={PAPER} stroke={INK} strokeWidth="2" />
          <path d="M52 13 H68 M52 17 H64" stroke={INK} strokeWidth="1.6" />
          <rect x="37" y="22" width="46" height="7" rx="3.5" fill={INK} />
          <path d="M42 31 H78 L85 58 Q85 61 82 61 H38 Q35 61 35 58 Z" fill={INK} />
          <g fill={PAPER}>
            {[0, 1, 2, 3, 4].map((i) => (
              <circle key={`e${i}`} cx={f1(47 + i * 6.5)} cy="40" r="2" />
            ))}
            {[0, 1, 2, 3, 4].map((i) => (
              <circle key={`g${i}`} cx={f1(45 + i * 7.5)} cy="47" r="2.1" />
            ))}
            <rect x="48" y="53" width="24" height="3" rx="1.5" />
          </g>
        </>
      );
    },
  },
  {
    name: "shoe",
    designs: 2, // one shoe, standing or thrown
    draw: (r, pid) => {
      const thrown = r() < 0.5;
      return (
        <>
          <Loz pid={pid} />
          <g transform={thrown ? "translate(2 -3) rotate(-20 60 36)" : undefined}>
            <path d="M36 22 Q44 27 52 21 L64 33 Q70 37 80 38 Q88 40 88 47 H35 Q33 34 36 22 Z" fill={INK} />
            <rect x="34" y="49" width="55" height="4.5" rx="2" fill={INK} />
            <path d="M54 29 L60 24 M59 33 L65 28 M64 37 L70 32" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M52 31 L57 27 M57 35 L62 31" stroke={PAPER} strokeWidth="1.8" strokeLinecap="round" />
          </g>
          {thrown && (
            <path d="M24 38 H31 M22 45 H32 M27 52 H35" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          )}
        </>
      );
    },
  },
  {
    name: "cuffs",
    designs: 2, // open handcuffs, the left or the right one sprung
    draw: (r, pid) => {
      const flip = r() < 0.5;
      return (
        <>
          <Sq pid={pid} />
          <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined}>
            <g fill="none" stroke={INK} strokeLinecap="round">
              <circle cx="46" cy="47" r="9.5" strokeWidth="4.5" />
              <path d="M66 31 A10 10 0 0 0 82 35" strokeWidth="4.5" />
              <path d="M82 35 Q91 23 80 13" strokeWidth="4" />
              <path d="M80 17 L76 18 M83 21 L79 23 M84 26 L80 27" strokeWidth="1.8" />
            </g>
            <g fill={INK}>
              <rect x="46" y="32" width="13" height="10" rx="2" transform="rotate(-45 52.5 37)" />
              <rect x="60" y="21" width="13" height="10" rx="2" transform="rotate(-60 66.5 26)" />
              <circle cx="82" cy="35" r="3.4" />
            </g>
            <g fill="none" stroke={INK} strokeWidth="2.2">
              <ellipse cx="52" cy="29" rx="4.2" ry="2.8" transform="rotate(-70 52 29)" />
              <ellipse cx="54" cy="22" rx="4.2" ry="2.8" transform="rotate(-50 54 22)" />
              <ellipse cx="60" cy="19" rx="4.2" ry="2.8" transform="rotate(10 60 19)" />
            </g>
            <circle cx="53" cy="37" r="1.5" fill={PAPER} />
            <circle cx="67" cy="26" r="1.5" fill={PAPER} />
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
