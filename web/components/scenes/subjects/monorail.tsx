/**
 * SCENE PLATES — the monorail subject.
 *
 * Anatomy (always drawn, in every instance): an elevated beam across the frame,
 * pylons standing on the horizon, a car or train of cars riding the beam, a
 * window band, and motion along the beam. Traits change how the parts look;
 * they never remove a part that makes it a monorail.
 *
 * `style` is the master idiom — clean transit, panoramic pod, retro-futurist, or
 * freight-brutalist — setting proportions, roofline, under-car structure and the
 * glass area. The finer traits (carShape, windows, livery, pylon, cars) still
 * modulate within whichever idiom is drawn.
 *
 * Colours come from the palette's subject roles (subject / subjectDetail / glow)
 * and the structure ink (near), so the train reads on every backdrop and in both
 * themes. All randomness is the passed draw rng; no SVG ids are emitted.
 */

import { Fragment } from "react";
import { FRAME, defineSubject } from "@/lib/scenes/types";
import { int, between, f1, type Rng } from "@/lib/scenes/rng";

const BEAM_Y = 246; // top of the beam
const BEAM_H = 5;
const CAR_BOTTOM = 244; // every car rests its underside here, on the beam
const PYLONS = [120, 380, 640] as const;

/** Per-car width by car count, so the train always fits inside the frame. */
const CAR_W: Record<number, number> = { 1: 220, 2: 150, 3: 120 };
const GAP = 12;

/* --------------------------------------------------------------- style idiom */

type StyleId = "clean" | "pod" | "retro" | "freight";
type Metrics = {
  carH: number; // car height; the car grows upward from CAR_BOTTOM
  inset: number; // window band horizontal inset
  bandH: number; // window band height — the glassiness of the idiom
  roof: "round" | "fin" | "ridge";
  underframe: "thin" | "truss" | "none";
  panels: boolean; // vertical panel seams on the body
};
const STYLE: Record<StyleId, Metrics> = {
  clean: { carH: 26, inset: 18, bandH: 9, roof: "round", underframe: "thin", panels: false },
  pod: { carH: 34, inset: 10, bandH: 18, roof: "round", underframe: "thin", panels: false },
  retro: { carH: 30, inset: 16, bandH: 12, roof: "fin", underframe: "none", panels: true },
  freight: { carH: 36, inset: 22, bandH: 8, roof: "ridge", underframe: "truss", panels: true },
};
function metrics(style: string): Metrics {
  return STYLE[style as StyleId] ?? STYLE.clean;
}

function carWidth(cars: number): number {
  return CAR_W[cars] ?? 220;
}
function trainLength(cars: number): number {
  return cars * carWidth(cars) + (cars - 1) * GAP;
}
/** The lead (frontmost) car's centre when the train rests at frame centre. */
function leadCentreX(cars: number): number {
  const len = trainLength(cars);
  const left = (FRAME.w - len) / 2;
  return left + len - carWidth(cars) / 2;
}

/* ------------------------------------------------------------------- parts */

function body(shape: string, cl: number, cw: number, top: number, h: number, fill: string): React.ReactNode {
  const bottom = top + h;
  if (shape === "square") return <rect x={cl} y={top} width={cw} height={h} rx={4} fill={fill} />;
  if (shape === "futuristic")
    return (
      <path
        d={`M${f1(cl)} ${f1(bottom)} L${f1(cl)} ${f1(top + 5)} L${f1(cl + 8)} ${f1(top)} L${f1(cl + cw - 12)} ${f1(top)} L${f1(cl + cw)} ${f1(top + 13)} L${f1(cl + cw)} ${f1(bottom)} Z`}
        fill={fill}
      />
    );
  // round capsule (default)
  return <rect x={cl} y={top} width={cw} height={h} rx={Math.min(h / 2, 16)} fill={fill} />;
}

function roofline(kind: string, cl: number, cw: number, top: number, ink: string): React.ReactNode {
  if (kind === "fin")
    return <path d={`M${f1(cl + cw / 2 - 10)} ${f1(top)} L${f1(cl + cw / 2)} ${f1(top - 7)} L${f1(cl + cw / 2 + 10)} ${f1(top)} Z`} fill={ink} />;
  if (kind === "ridge") return <rect x={f1(cl + cw * 0.18)} y={f1(top - 3)} width={f1(cw * 0.64)} height={3} rx={1} fill={ink} />;
  return null; // round: a clean roof
}

function windowBand(kind: string, cl: number, cw: number, m: Metrics, top: number, col: string, bodyCol: string, rng: Rng): React.ReactNode {
  const inset = m.inset;
  const bandY = top + Math.max(4, (m.carH - m.bandH) / 2);
  const w = cw - inset * 2;
  if (kind === "portholes") {
    const n = Math.max(3, Math.min(10, Math.round(w / (18 + rng() * 6))));
    const step = w / n;
    const cy = bandY + m.bandH / 2;
    const r = Math.min(m.bandH / 2, 4);
    const marks: React.ReactNode[] = [];
    for (let i = 0; i < n; i++) marks.push(<circle key={i} cx={f1(cl + inset + step * (i + 0.5))} cy={f1(cy)} r={f1(r)} fill={col} />);
    return <>{marks}</>;
  }
  if (kind === "panoramic") {
    const mull = Math.max(1, Math.round(w / 46));
    const marks: React.ReactNode[] = [<rect key="g" x={f1(cl + inset)} y={f1(bandY)} width={f1(w)} height={f1(m.bandH)} rx={3} fill={col} />];
    for (let i = 1; i < mull; i++) marks.push(<rect key={i} x={f1(cl + inset + (w / mull) * i - 1)} y={f1(bandY)} width={2} height={f1(m.bandH)} fill={bodyCol} />);
    return <>{marks}</>;
  }
  // strip (default) — one glass band; its height follows the idiom
  return <rect x={f1(cl + inset)} y={f1(bandY)} width={f1(w)} height={f1(m.bandH)} rx={Math.min(m.bandH / 2, 4)} fill={col} />;
}

function livery(kind: string, cl: number, cw: number, top: number, h: number, glow: string): React.ReactNode {
  if (kind === "none") return null;
  const base = top + h * 0.72;
  const stripes = kind === "double" ? [base, base + 4] : [base + 2];
  return (
    <>
      {stripes.map((y, i) => (
        <rect key={i} x={f1(cl + cw * 0.1)} y={f1(y)} width={f1(cw * 0.56)} height={kind === "double" ? 2 : 3} fill={glow} opacity={0.85} />
      ))}
    </>
  );
}

function underframe(kind: string, cl: number, cw: number, ink: string): React.ReactNode {
  if (kind === "none") return null;
  const sill = CAR_BOTTOM - 2;
  if (kind === "truss") {
    const nodes: React.ReactNode[] = [<rect key="s" x={f1(cl + 4)} y={f1(sill)} width={f1(cw - 8)} height={3} fill={ink} />];
    const rivets = Math.max(3, Math.round(cw / 26));
    for (let i = 0; i < rivets; i++)
      nodes.push(<rect key={`r${i}`} x={f1(cl + 8 + ((cw - 16) / (rivets - 1)) * i)} y={f1(sill - 5)} width={2} height={5} fill={ink} opacity={0.8} />);
    return <>{nodes}</>;
  }
  // thin
  return <rect x={f1(cl + 10)} y={f1(sill + 1)} width={f1(cw - 20)} height={1.5} fill={ink} opacity={0.7} />;
}

function panels(cl: number, cw: number, top: number, h: number, ink: string): React.ReactNode {
  const n = Math.max(2, Math.round(cw / 44));
  const step = cw / (n + 1);
  const nodes: React.ReactNode[] = [];
  for (let i = 1; i <= n; i++) nodes.push(<rect key={i} x={f1(cl + step * i)} y={f1(top + 4)} width={1} height={f1(h - 10)} fill={ink} opacity={0.28} />);
  return <>{nodes}</>;
}

function pylon(kind: string, px: number, near: string): React.ReactNode {
  const bottom = FRAME.horizon;
  const top = BEAM_Y + BEAM_H;
  if (kind === "T")
    return (
      <Fragment>
        <rect x={px - 3} y={top} width={6} height={f1(bottom - top)} fill={near} />
        <rect x={px - 15} y={top} width={30} height={6} fill={near} />
      </Fragment>
    );
  if (kind === "Y") {
    const fork = top + (bottom - top) * 0.42;
    return (
      <path d={`M${px} ${f1(bottom)} L${px} ${f1(fork)} L${px - 16} ${top} M${px} ${f1(fork)} L${px + 16} ${top}`} stroke={near} strokeWidth={5} fill="none" />
    );
  }
  // column (default)
  return <rect x={px - 3} y={top} width={6} height={f1(bottom - top)} fill={near} />;
}

export const monorail = defineSubject({
  key: "monorail",
  label: "Monorail",
  spanning: true, // the beam + train run past the text column: the reader plate draws it page-wide
  traits: {
    style: ["clean", "pod", "retro", "freight"],
    carShape: ["round", "square", "futuristic"],
    cars: [1, 2, 3],
    windows: ["strip", "portholes", "panoramic"],
    livery: ["none", "single", "double"],
    pylon: ["column", "T", "Y"],
  },
  band: { yMin: 200, yMax: FRAME.horizon, scale: [0.94, 1.06] },
  anchors: (r) => {
    const cars = Number(r.cars) || 1;
    const cx = leadCentreX(cars);
    const h = metrics(String(r.style)).carH;
    return {
      roof: [f1(cx), f1(CAR_BOTTOM - h)],
      underside: [f1(cx), CAR_BOTTOM],
      // the left pylon's head at the rail: a fixed, off-centre point that does not
      // ride away with the train, so a rail-height readout can measure it here.
      pylon: [PYLONS[0], BEAM_Y],
    };
  },
  render: ({ resolved, rng, palette, motion, frameW, frameVW }) => {
    const fw = frameW ?? FRAME.w; // page-wide for the inline reader plate, else the frame
    const cars = Number(resolved.cars) || 1;
    const cw = carWidth(cars);
    const len = trainLength(cars);
    const m = metrics(String(resolved.style));
    const h = m.carH;
    const top = CAR_BOTTOM - h;
    const scale = between(rng, 0.94, 1.06);

    // car bodies, windows, livery — local coords with the train starting at x=0
    const carNodes: React.ReactNode[] = [];
    for (let i = 0; i < cars; i++) {
      const cl = i * (cw + GAP);
      carNodes.push(
        <Fragment key={i}>
          {body(String(resolved.carShape), cl, cw, top, h, palette.subject)}
          {m.panels && panels(cl, cw, top, h, palette.near)}
          {windowBand(String(resolved.windows), cl, cw, m, top, palette.subjectDetail, palette.subject, rng)}
          {livery(String(resolved.livery), cl, cw, top, h, palette.glow)}
          {underframe(m.underframe, cl, cw, palette.near)}
          {roofline(m.roof, cl, cw, top, palette.near)}
        </Fragment>,
      );
    }

    // The illustration is the text column (FRAME.w units, centred in the band).
    // The beam and pylons belong to it, not to the whole page: the beam runs the
    // column's width plus a 30px overhang each side, and the pylons stand within
    // the column. The train keeps its own page-wide run (below), independent of
    // this — it still sweeps in from the website edge and out the far side.
    const colLeft = (fw - FRAME.w) / 2;
    const colRight = (fw + FRAME.w) / 2;
    const pad = frameVW ? (30 * fw) / frameVW : 0; // 30 CSS px past the column, in band units
    const beamStart = colLeft - pad;
    const beamEnd = colRight + pad;
    const beamW = beamEnd - beamStart;

    // rest position: centred in the (possibly page-wide) frame; travel: slide the
    // whole train clear across the page, entering and leaving well off the edges.
    // This is the original page-wide run — unchanged, and independent of the
    // column-bound beam above.
    const restX = f1((fw - len) / 2);
    const fromX = f1(-(len + 60));
    const toX = f1(fw + 60);
    // keep the train's speed constant however wide the page runs (reduces to the
    // frame-width 8 + len/60 when fw === FRAME.w).
    const dur = f1(((fw + len + 120) * (8 + len / 60)) / (FRAME.w + len + 120));

    // a slight scale about the train's own centre (SVG matrix — no transform-origin)
    const cx = len / 2;
    const cy = top + h / 2;
    const scaleM = `matrix(${f1(scale)} 0 0 ${f1(scale)} ${f1(cx * (1 - scale))} ${f1(cy * (1 - scale))})`;

    // pylons stand within the column at the classic pitch — [120, 380, 640],
    // offset to wherever the column sits in the band.
    const pylonXs: number[] = [];
    for (let x = PYLONS[0]; x <= FRAME.w - PYLONS[0]; x += PYLONS[1] - PYLONS[0]) pylonXs.push(colLeft + x);
    const midIdx = Math.floor(pylonXs.length / 2);
    // nudge the middle pylon a pixel so stations never feel stamped
    const jitter = int(rng, -1, 1);

    return (
      <g>
        {/* beam + pylons sit in frame coords and never move. The beam spans the
            text column plus a 30px overhang each side — not the whole page. */}
        <rect x={f1(beamStart)} y={BEAM_Y} width={f1(beamW)} height={BEAM_H} fill={palette.near} />
        {pylonXs.map((px, i) => (
          <Fragment key={i}>{pylon(String(resolved.pylon), px + (i === midIdx ? jitter : 0), palette.near)}</Fragment>
        ))}
        {/* the train — parked at centre, or running the beam when motion is on */}
        <g transform={motion ? undefined : `translate(${restX} 0)`}>
          {motion && (
            <animateTransform attributeName="transform" type="translate" values={`${fromX} 0;${toX} 0`} dur={`${dur}s`} repeatCount="indefinite" />
          )}
          <g transform={scaleM}>{carNodes}</g>
        </g>
      </g>
    );
  },
});
