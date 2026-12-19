/**
 * SCENE PLATES — the brainfarm complex subject.
 *
 * Anatomy (always drawn): eight black cubic hangars standing on the plain in two
 * rows around a central transmission hub, the hub crowned by an antenna whose tip
 * pulses slow red light. Each hangar carries a small lit inspection window. Traits
 * change the look of the parts; they never remove a part that makes it the Fermi
 * complex — eight cubes, a central hub, the pulsing mast.
 *
 * `hangarForm` is cube or stepped (a setback cap); `beams` exposes the precast
 * beams that break the black coating, or leaves the façade flush; `hub` is a
 * monolith or a low dome; `antenna` is a plain mast or a lattice tower.
 *
 * Bodies take the structure ink (near); windows and beams the window role
 * (subjectDetail); the slow pulse the first accent (red in the core palettes).
 * All randomness is the passed draw rng; no SVG ids are emitted.
 */

import { Fragment } from "react";
import { FRAME, defineSubject, type PaletteRoles } from "@/lib/scenes/types";
import { f1, type Rng } from "@/lib/scenes/rng";
import { mix } from "@/lib/scenes/palette";

const CX = FRAME.w / 2; // the complex is centred on the plain
const H = FRAME.horizon;

/* ----------------------------------------------------------------- hangar */

function hangar(
  cx: number,
  baseY: number,
  w: number,
  form: string,
  beams: boolean,
  body: string,
  detail: string,
  glow: string,
  rng: Rng,
): React.ReactNode {
  const h = w * 0.82;
  const top = baseY - h;
  const left = cx - w / 2;
  const right = cx + w / 2;
  const parts: React.ReactNode[] = [<rect key="b" x={f1(left)} y={f1(top)} width={f1(w)} height={f1(h)} fill={body} />];

  if (form === "stepped") {
    const sw = w * 0.6;
    parts.push(<rect key="cap" x={f1(cx - sw / 2)} y={f1(top - h * 0.22)} width={f1(sw)} height={f1(h * 0.22)} fill={body} />);
  }

  if (beams) {
    const n = Math.max(2, Math.round(w / 22));
    const step = w / (n + 1);
    for (let i = 1; i <= n; i++)
      parts.push(<rect key={`bm${i}`} x={f1(left + step * i)} y={f1(top)} width={1.5} height={f1(h)} fill={detail} opacity={0.5} />);
  }

  // a single small lit inspection window near the base, off-centre
  const wx = left + w * (0.3 + rng() * 0.3);
  const wy = baseY - h * 0.28;
  parts.push(<rect key="win" x={f1(wx)} y={f1(wy)} width={f1(w * 0.12)} height={f1(h * 0.1)} fill={glow} opacity={0.9} />);

  // a hard shadow puddled at the foot, cast short to one side
  parts.unshift(
    <polygon
      key="sh"
      points={`${f1(left)},${f1(baseY)} ${f1(right)},${f1(baseY)} ${f1(right + w * 0.4)},${f1(baseY + 10)} ${f1(left + w * 0.4)},${f1(baseY + 10)}`}
      fill="#000"
      opacity={0.28}
    />,
  );
  return <>{parts}</>;
}

/* -------------------------------------------------------------------- hub */

function hub(form: string, antenna: string, palette: PaletteRoles, motion: boolean): React.ReactNode {
  const baseY = H - 6;
  const hubW = 70;
  const hubH = 54;
  const left = CX - hubW / 2;
  const body = palette.near;
  const pulse = palette.accents[0] ?? palette.glow;
  const nodes: React.ReactNode[] = [];

  if (form === "dome") {
    nodes.push(<path key="d" d={`M${f1(left)} ${f1(baseY)} L${f1(left)} ${f1(baseY - hubH * 0.5)} Q${CX} ${f1(baseY - hubH)} ${f1(left + hubW)} ${f1(baseY - hubH * 0.5)} L${f1(left + hubW)} ${f1(baseY)} Z`} fill={body} />);
  } else {
    nodes.push(<rect key="m" x={f1(left)} y={f1(baseY - hubH)} width={f1(hubW)} height={f1(hubH)} fill={body} />);
  }

  // the mast
  const mastTop = 172;
  const mastBase = baseY - hubH + 4;
  if (antenna === "lattice") {
    nodes.push(
      <g key="lat" stroke={body} strokeWidth={3} fill="none">
        <path d={`M${CX - 12} ${f1(mastBase)} L${CX - 3} ${f1(mastTop)} M${CX + 12} ${f1(mastBase)} L${CX + 3} ${f1(mastTop)}`} />
        <path d={`M${CX - 9} ${f1(mastBase - (mastBase - mastTop) * 0.33)} L${CX + 9} ${f1(mastBase - (mastBase - mastTop) * 0.33)} M${CX - 6} ${f1(mastBase - (mastBase - mastTop) * 0.66)} L${CX + 6} ${f1(mastBase - (mastBase - mastTop) * 0.66)}`} strokeWidth={2} />
      </g>,
    );
  } else {
    nodes.push(<rect key="mast" x={CX - 2.5} y={f1(mastTop)} width={5} height={f1(mastBase - mastTop)} fill={body} />);
  }

  // the pulsing red tip + slow rings
  nodes.push(
    <g key="pulse">
      <circle cx={CX} cy={f1(mastTop)} r={5} fill={pulse}>
        {motion && <animate attributeName="opacity" values="1;0.2;1" dur="3.2s" repeatCount="indefinite" />}
      </circle>
      <circle cx={CX} cy={f1(mastTop)} r={13} fill="none" stroke={pulse} strokeWidth={2} opacity={0.4}>
        {motion && <animate attributeName="opacity" values="0.5;0;0.5" dur="3.2s" repeatCount="indefinite" />}
      </circle>
    </g>,
  );
  return <>{nodes}</>;
}

export const brainfarm = defineSubject({
  key: "brainfarm",
  label: "Brainfarm",
  traits: {
    hangarForm: ["cube", "stepped"],
    beams: ["exposed", "flush"],
    hub: ["monolith", "dome"],
    antenna: ["mast", "lattice"],
  },
  band: { yMin: 230, yMax: FRAME.horizon, scale: [0.92, 1.08] },
  anchors: () => ({
    antennaTip: [CX, 172],
    hub: [CX, 320],
  }),
  render: ({ resolved, rng, palette, motion }) => {
    const form = String(resolved.hangarForm);
    const beams = String(resolved.beams) === "exposed";
    const body = palette.near;
    const backBody = mix(palette.near, palette.far, 0.45); // the far row reads hazier
    const detail = palette.subjectDetail;
    const glow = palette.glow;

    // buried conduits fanning out from the hub to the plain
    const conduits: React.ReactNode[] = [];
    for (let i = -2; i <= 2; i++)
      conduits.push(
        <path
          key={i}
          d={`M${CX} ${f1(H - 10)} L${f1(CX + i * 150)} ${f1(H + 36)}`}
          stroke={mix(palette.near, palette.mid, 0.5)}
          strokeWidth={2}
          opacity={0.35}
        />,
      );

    // back row: four hangars further off, smaller and hazier
    const back: React.ReactNode[] = [];
    const backY = 330;
    for (let i = 0; i < 4; i++) {
      const cx = CX + (i - 1.5) * 150;
      back.push(<Fragment key={i}>{hangar(cx, backY, 66, form, beams, backBody, detail, glow, rng)}</Fragment>);
    }

    // front row: four hangars on the horizon, full size
    const front: React.ReactNode[] = [];
    for (let i = 0; i < 4; i++) {
      const cx = CX + (i - 1.5) * 190;
      front.push(<Fragment key={i}>{hangar(cx, H, 96, form, beams, body, detail, glow, rng)}</Fragment>);
    }

    return (
      <g>
        {conduits}
        {back}
        {hub(String(resolved.hub), String(resolved.antenna), palette, motion)}
        {front}
      </g>
    );
  },
});
