/**
 * SCENE PLATES — the van subject.
 *
 * Anatomy (always drawn): a boxy delivery van pulled up at the kerb, cab to one
 * side, a long windowless load box, two wheels on the ground, a dark glazed cab
 * and a single tail light. Traits change the look; they never remove a part that
 * makes it a van.
 *
 * `shape` is boxy or rounded (a softened roofline and nose); `panel` leaves the
 * load box plain or scores it with ribs; `glazing` is a lone windscreen or a
 * windscreen plus a short cab-door strip; `wheels` are solid discs or spoked.
 *
 * The body takes the subject role, the cab glass the window role (subjectDetail),
 * wheels and shadow the structure ink (near), and the tail light the first accent.
 * All randomness is the passed draw rng; no SVG ids are emitted.
 */

import { FRAME, defineSubject } from "@/lib/scenes/types";
import { f1 } from "@/lib/scenes/rng";

const CX = FRAME.w / 2; // the van sits centred in the scene column
const GROUND = 404; // wheels rest just below the horizon, on the near street

function wheel(cx: number, cy: number, r: number, kind: string, ink: string, hub: string): React.ReactNode {
  const parts: React.ReactNode[] = [
    <circle key="t" cx={f1(cx)} cy={f1(cy)} r={f1(r)} fill={ink} />,
    <circle key="h" cx={f1(cx)} cy={f1(cy)} r={f1(r * 0.4)} fill={hub} />,
  ];
  if (kind === "spoked") {
    const spokes: React.ReactNode[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      spokes.push(
        <line key={i} x1={f1(cx)} y1={f1(cy)} x2={f1(cx + r * 0.78 * Math.cos(a))} y2={f1(cy + r * 0.78 * Math.sin(a))} stroke={ink} strokeWidth={2} />,
      );
    }
    parts.push(
      <g key="sp">
        {spokes}
      </g>,
    );
  }
  return <>{parts}</>;
}

export const van = defineSubject({
  key: "van",
  label: "Van",
  traits: {
    shape: ["boxy", "rounded"],
    panel: ["plain", "ribbed"],
    glazing: ["windscreen", "cab-strip"],
    wheels: ["solid", "spoked"],
  },
  band: { yMin: 300, yMax: 420, scale: [0.92, 1.08] },
  anchors: () => ({
    roof: [CX, 300],
    underside: [CX, GROUND],
  }),
  render: ({ resolved, rng, palette }) => {
    const rounded = String(resolved.shape) === "rounded";
    const ribbed = String(resolved.panel) === "ribbed";
    const cabStrip = String(resolved.glazing) === "cab-strip";
    const wheelKind = String(resolved.wheels);

    const body = palette.subject;
    const ink = palette.near;
    const glass = palette.subjectDetail;
    const light = palette.accents[0] ?? palette.glow;
    const hub = palette.subject;

    const w = 300;
    const left = CX - w / 2;
    const right = CX + w / 2;
    const roofY = 306;
    const floorY = 398;
    const h = floorY - roofY;
    const nose = left; // cab nose at the left
    const cabW = w * 0.26;

    // body outline — a load box with a stepped-down cab at the nose
    const rNose = rounded ? 16 : 4;
    const rRoof = rounded ? 14 : 3;
    const bodyPath =
      `M${f1(nose)} ${f1(floorY)} ` +
      `L${f1(nose)} ${f1(roofY + h * 0.34 + rNose)} ` +
      `Q${f1(nose)} ${f1(roofY + h * 0.34)} ${f1(nose + rNose)} ${f1(roofY + h * 0.34)} ` +
      `L${f1(nose + cabW - 6)} ${f1(roofY + h * 0.34)} ` +
      `L${f1(nose + cabW + 4)} ${f1(roofY + rRoof)} ` +
      `Q${f1(nose + cabW + 10)} ${f1(roofY)} ${f1(nose + cabW + 18)} ${f1(roofY)} ` +
      `L${f1(right - rRoof)} ${f1(roofY)} ` +
      `Q${f1(right)} ${f1(roofY)} ${f1(right)} ${f1(roofY + rRoof)} ` +
      `L${f1(right)} ${f1(floorY)} Z`;

    // ribs across the load box
    const ribs: React.ReactNode[] = [];
    if (ribbed) {
      const bx0 = nose + cabW + 26;
      const n = 5;
      const step = (right - 14 - bx0) / n;
      for (let i = 0; i < n; i++)
        ribs.push(<rect key={i} x={f1(bx0 + step * i)} y={f1(roofY + 10)} width={2} height={f1(h - 16)} fill={ink} opacity={0.3} />);
    }

    const shadowW = w * 1.08;
    const jitter = f1((rng() - 0.5) * 8); // a touch of kerb-side jitter, like the other subjects
    return (
      <g transform={`translate(${jitter} 0)`}>
        {/* hard kerb shadow under the van */}
        <ellipse cx={f1(CX)} cy={f1(GROUND + 6)} rx={f1(shadowW / 2)} ry={10} fill="#000" opacity={0.28} />
        <path d={bodyPath} fill={body} />
        {ribs}
        {/* cab windscreen, dark */}
        <path d={`M${f1(nose + 8)} ${f1(roofY + h * 0.34 + 4)} L${f1(nose + cabW - 8)} ${f1(roofY + h * 0.34 + 4)} L${f1(nose + cabW - 2)} ${f1(roofY + h * 0.34 - 14)} L${f1(nose + cabW * 0.5)} ${f1(roofY + h * 0.34 - 16)} Z`} fill={glass} opacity={0.85} />
        {/* an optional cab-door strip of glass */}
        {cabStrip && <rect x={f1(nose + 6)} y={f1(roofY + h * 0.34 + 10)} width={f1(cabW - 14)} height={6} rx={2} fill={glass} opacity={0.7} />}
        {/* a hint of seam where the rear doors meet */}
        <line x1={f1(right - 2)} y1={f1(roofY + 6)} x2={f1(right - 2)} y2={f1(floorY - 4)} stroke={ink} strokeWidth={1.5} opacity={0.4} />
        <line x1={f1((nose + cabW + right) / 2)} y1={f1(roofY + 6)} x2={f1((nose + cabW + right) / 2)} y2={f1(floorY - 4)} stroke={ink} strokeWidth={1.5} opacity={0.3} />
        {/* tail light at the rear */}
        <rect x={f1(right - 8)} y={f1(floorY - 26)} width={5} height={10} rx={1.5} fill={light} opacity={0.9} />
        {/* wheels tucked under the body */}
        {wheel(nose + cabW * 0.8, floorY + 2, 22, wheelKind, ink, hub)}
        {wheel(right - 48, floorY + 2, 22, wheelKind, ink, hub)}
      </g>
    );
  },
});
