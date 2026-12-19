/**
 * SCENE PLATES — the van subject.
 *
 * Anatomy (always drawn): a boxy road van seen side-on, facing the way it travels
 * (left), a glazed cab at the front, a windowless load box behind, two wheels on
 * the near street, and a hard kerb shadow. Traits change the look; they never
 * remove a part that makes it a van.
 *
 * `style` is the master idiom — a plain panel van, a luton box (cargo box jutting
 * forward over the cab), a rounded transit, or a tall upright stepvan. It sets the
 * silhouette: length, body height, nose profile and roofline. The finer traits
 * modulate within whichever idiom is drawn: `panel` scores the load box with ribs,
 * `glazing` adds a cab-door side window, `wheels` are solid discs or spoked.
 *
 * SPANNING, like the monorail — but the opposite way. In the reader the van runs
 * the whole PAGE, sweeping in from beyond the right edge and out past the left
 * (the monorail runs left → right; the van, right → left), honouring the chapter:
 * the black van "merges back into the chaotic city traffic, disappearing into the
 * restless sprawl". With motion off it parks, centred, for a still audit.
 *
 * The body takes the subject role, the cab glass the window role (subjectDetail),
 * wheels and shadow the structure ink (near), and the lights the first accent.
 * All randomness is the passed draw rng; no SVG ids are emitted.
 */

import { Fragment } from "react";
import { FRAME, defineSubject } from "@/lib/scenes/types";
import { between, f1 } from "@/lib/scenes/rng";

const GROUND = 404; // wheels rest here, on the near street just below the horizon
const FLOOR = 392; // the body underside; wheels poke below it to the ground

/* --------------------------------------------------------------- style idiom */

type StyleId = "panel" | "luton" | "transit" | "stepvan";
type Metrics = {
  len: number; // overall body length
  cabH: number; // cab height
  boxH: number; // cargo-box height (>= cabH)
  cabFrac: number; // cab length as a fraction of len
  nose: "sloped" | "round" | "vertical"; // front profile
  overcab: boolean; // luton: the box roof juts forward over the cab
  roundRoof: boolean; // soften the rear roofline
  wheelR: number;
};
const STYLE: Record<StyleId, Metrics> = {
  panel: { len: 152, cabH: 44, boxH: 44, cabFrac: 0.34, nose: "sloped", overcab: false, roundRoof: false, wheelR: 12 },
  luton: { len: 150, cabH: 40, boxH: 56, cabFrac: 0.36, nose: "sloped", overcab: true, roundRoof: false, wheelR: 12 },
  transit: { len: 158, cabH: 42, boxH: 42, cabFrac: 0.44, nose: "round", overcab: false, roundRoof: true, wheelR: 12 },
  stepvan: { len: 120, cabH: 60, boxH: 60, cabFrac: 0.3, nose: "vertical", overcab: false, roundRoof: false, wheelR: 11 },
};
function metrics(style: string): Metrics {
  return STYLE[style as StyleId] ?? STYLE.panel;
}

/* ------------------------------------------------------------------- parts */

/** The body silhouette, in local coords: the nose (front) at x=0, the rear at
 *  x=len, the underside at FLOOR. Returns the path plus the roof heights the
 *  glass + ribs need. */
function bodyShape(m: Metrics): { d: string; cabW: number; cabRoofY: number; boxRoofY: number } {
  const cabW = m.len * m.cabFrac;
  const cabRoofY = FLOOR - m.cabH;
  const boxRoofY = FLOOR - m.boxH;
  const rr = m.roundRoof ? 10 : 3; // rear-top corner radius

  if (m.nose === "vertical") {
    // stepvan: a tall upright cube with a flat front face from floor to roof
    const d =
      `M0 ${f1(FLOOR)} L0 ${f1(boxRoofY + 2)} Q0 ${f1(boxRoofY)} 2 ${f1(boxRoofY)} ` +
      `L${f1(m.len - rr)} ${f1(boxRoofY)} Q${f1(m.len)} ${f1(boxRoofY)} ${f1(m.len)} ${f1(boxRoofY + rr)} ` +
      `L${f1(m.len)} ${f1(FLOOR)} Z`;
    return { d, cabW, cabRoofY: boxRoofY, boxRoofY };
  }

  if (m.overcab) {
    // luton: a lower cab at the front; the taller cargo box juts forward over it
    const overhang = cabW * 0.55;
    const boxFrontX = cabW - overhang;
    const d =
      `M0 ${f1(FLOOR)} L0 ${f1(cabRoofY + 6)} L8 ${f1(cabRoofY)} ` +
      `L${f1(boxFrontX)} ${f1(cabRoofY)} L${f1(boxFrontX)} ${f1(boxRoofY)} ` +
      `L${f1(m.len - rr)} ${f1(boxRoofY)} Q${f1(m.len)} ${f1(boxRoofY)} ${f1(m.len)} ${f1(boxRoofY + rr)} ` +
      `L${f1(m.len)} ${f1(FLOOR)} Z`;
    return { d, cabW, cabRoofY, boxRoofY };
  }

  // panel / transit: one continuous body, cab and box the same height, a sloped
  // (panel) or rounded (transit) nose sweeping up to the roof.
  const roofY = boxRoofY;
  const noseInset = m.nose === "round" ? 20 : 11;
  const noseBaseY = FLOOR - m.cabH * 0.44;
  const d =
    m.nose === "round"
      ? `M0 ${f1(FLOOR)} L0 ${f1(noseBaseY)} Q0 ${f1(roofY)} ${f1(noseInset)} ${f1(roofY)} ` +
        `L${f1(m.len - rr)} ${f1(roofY)} Q${f1(m.len)} ${f1(roofY)} ${f1(m.len)} ${f1(roofY + rr)} L${f1(m.len)} ${f1(FLOOR)} Z`
      : `M0 ${f1(FLOOR)} L0 ${f1(noseBaseY)} L${f1(noseInset)} ${f1(roofY)} ` +
        `L${f1(m.len - rr)} ${f1(roofY)} Q${f1(m.len)} ${f1(roofY)} ${f1(m.len)} ${f1(roofY + rr)} L${f1(m.len)} ${f1(FLOOR)} Z`;
  return { d, cabW, cabRoofY: roofY, boxRoofY: roofY };
}

/** Windscreen (front), plus an optional cab-door side window. */
function glass(m: Metrics, cabStrip: boolean, col: string): React.ReactNode {
  const cabW = m.len * m.cabFrac;
  const parts: React.ReactNode[] = [];
  if (m.nose === "vertical") {
    const top = FLOOR - m.boxH + 6;
    const bot = FLOOR - m.boxH * 0.44;
    parts.push(<rect key="ws" x={4} y={f1(top)} width={f1(cabW - 6)} height={f1(bot - top)} rx={2} fill={col} opacity={0.85} />);
  } else if (m.overcab) {
    const cabRoofY = FLOOR - m.cabH;
    const bot = FLOOR - m.cabH * 0.5;
    parts.push(
      <path key="ws" d={`M4 ${f1(bot)} L${f1(cabW * 0.85)} ${f1(bot)} L${f1(cabW * 0.85)} ${f1(cabRoofY + 4)} L10 ${f1(cabRoofY + 3)} Z`} fill={col} opacity={0.85} />,
    );
  } else {
    const roofY = FLOOR - m.boxH;
    const bot = FLOOR - m.cabH * 0.44;
    const noseInset = m.nose === "round" ? 20 : 11;
    parts.push(
      <path key="ws" d={`M6 ${f1(bot)} L${f1(cabW)} ${f1(bot)} L${f1(cabW)} ${f1(roofY + 4)} L${f1(noseInset)} ${f1(roofY + 4)} Z`} fill={col} opacity={0.85} />,
    );
  }
  if (cabStrip) {
    const y = FLOOR - m.cabH * 0.5;
    parts.push(<rect key="side" x={f1(cabW + 4)} y={f1(y)} width={f1(m.len * 0.12)} height={6} rx={2} fill={col} opacity={0.7} />);
  }
  return <>{parts}</>;
}

/** Vertical rib seams across the load box. */
function ribs(m: Metrics, ink: string): React.ReactNode {
  const cabW = m.len * m.cabFrac;
  const boxRoofY = FLOOR - m.boxH;
  const bx0 = Math.max(cabW + 12, m.len * 0.42);
  const n = 5;
  const step = (m.len - 10 - bx0) / n;
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < n; i++)
    nodes.push(<rect key={i} x={f1(bx0 + step * i)} y={f1(boxRoofY + 6)} width={1.5} height={f1(m.boxH - 12)} fill={ink} opacity={0.3} />);
  return <>{nodes}</>;
}

function wheel(cx: number, r: number, kind: string, ink: string, hub: string): React.ReactNode {
  const cy = GROUND - r; // the tyre rests its underside on the ground
  const parts: React.ReactNode[] = [
    <circle key="t" cx={f1(cx)} cy={f1(cy)} r={f1(r)} fill={ink} />,
    <circle key="h" cx={f1(cx)} cy={f1(cy)} r={f1(r * 0.4)} fill={hub} />,
  ];
  if (kind === "spoked") {
    const spokes: React.ReactNode[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      spokes.push(
        <line key={i} x1={f1(cx)} y1={f1(cy)} x2={f1(cx + r * 0.78 * Math.cos(a))} y2={f1(cy + r * 0.78 * Math.sin(a))} stroke={ink} strokeWidth={1.5} />,
      );
    }
    parts.push(<g key="sp">{spokes}</g>);
  }
  return <>{parts}</>;
}

export const van = defineSubject({
  key: "van",
  label: "Van",
  spanning: true, // the van runs past the text column: the reader plate draws it page-wide
  traits: {
    style: ["panel", "luton", "transit", "stepvan"],
    panel: ["plain", "ribbed"],
    glazing: ["windscreen", "cab-strip"],
    wheels: ["solid", "spoked"],
  },
  band: { yMin: 300, yMax: 420, scale: [0.94, 1.06] },
  anchors: (r) => {
    const m = metrics(String(r.style));
    // the van at its rest position, centred in the frame
    return {
      roof: [FRAME.w / 2, f1(FLOOR - m.boxH)],
      underside: [FRAME.w / 2, GROUND],
    };
  },
  render: ({ resolved, rng, palette, motion, frameW }) => {
    const fw = frameW ?? FRAME.w; // page-wide for the inline reader plate, else the frame
    const m = metrics(String(resolved.style));
    const ribbed = String(resolved.panel) === "ribbed";
    const cabStrip = String(resolved.glazing) === "cab-strip";
    const wheelKind = String(resolved.wheels);

    const body = palette.subject;
    const ink = palette.near;
    const glassCol = palette.subjectDetail;
    const light = palette.accents[0] ?? palette.glow;
    const hub = palette.subject;

    const { d, cabW } = bodyShape(m);
    const len = m.len;
    const scale = between(rng, 0.94, 1.06);

    // front (nose, leading the leftward travel) and rear wheel positions
    const frontCx = cabW * 0.62;
    const rearCx = len - m.wheelR * 2.1;
    const shadowW = len * 1.02;

    // the van, in local coords with its nose at x=0
    const vanNodes = (
      <Fragment>
        {/* hard kerb shadow, travelling with the van */}
        <ellipse cx={f1(len / 2)} cy={f1(GROUND + 5)} rx={f1(shadowW / 2)} ry={6} fill="#000" opacity={0.26} />
        {wheel(frontCx, m.wheelR, wheelKind, ink, hub)}
        {wheel(rearCx, m.wheelR, wheelKind, ink, hub)}
        <path d={d} fill={body} />
        {ribbed && ribs(m, ink)}
        {glass(m, cabStrip, glassCol)}
        {/* a seam where the rear doors meet */}
        <line x1={f1(len - 3)} y1={f1(FLOOR - m.boxH + 5)} x2={f1(len - 3)} y2={f1(FLOOR - 4)} stroke={ink} strokeWidth={1.2} opacity={0.4} />
        {/* headlight at the nose (leads the leftward travel) and a tail light at the rear */}
        <rect x={2} y={f1(FLOOR - m.cabH * 0.3)} width={3} height={5} rx={1} fill={light} opacity={0.95} />
        <rect x={f1(len - 5)} y={f1(FLOOR - m.boxH + 7)} width={4} height={8} rx={1.5} fill={light} opacity={0.75} />
      </Fragment>
    );

    // a slight scale about the van's own centre at the kerb, so wheels stay planted
    const cx = len / 2;
    const scaleM = `matrix(${f1(scale)} 0 0 ${f1(scale)} ${f1(cx * (1 - scale))} ${f1(GROUND * (1 - scale))})`;

    // rest position: centred in the (possibly page-wide) frame. Motion: sweep the
    // whole van clear across the page, RIGHT → LEFT (the mirror of the monorail):
    // in from beyond the right edge, out past the left. Speed is held constant
    // however wide the page runs.
    const margin = 90;
    const restX = f1((fw - len) / 2);
    const fromX = f1(fw + margin); // enters from off the right edge
    const toX = f1(-(len + margin)); // exits off the left edge
    const base = 8 + len / 46; // seconds to cross the frame-width frame
    const dur = f1(((fw + len + 2 * margin) * base) / (FRAME.w + len + 2 * margin));

    return (
      <g transform={motion ? undefined : `translate(${restX} 0)`}>
        {motion && (
          <animateTransform attributeName="transform" type="translate" values={`${fromX} 0;${toX} 0`} dur={`${dur}s`} repeatCount="indefinite" />
        )}
        <g transform={scaleM}>{vanNodes}</g>
      </g>
    );
  },
});
