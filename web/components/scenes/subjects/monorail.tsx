/**
 * SCENE PLATES — the monorail subject.
 *
 * Anatomy (always drawn, in every instance): an elevated beam across the frame,
 * pylons standing on the horizon, a car or train of cars riding the beam, a
 * window band, and motion along the beam. Traits change how the parts look;
 * they never remove a part that makes it a monorail.
 *
 * Colours come from the palette's subject roles (subject / subjectDetail / glow)
 * so the train reads on every backdrop and in both themes. All randomness is the
 * passed draw rng; every id derives from `pid`.
 */

import { Fragment } from "react";
import { FRAME, defineSubject } from "@/lib/scenes/types";
import { int, between, f1, type Rng } from "@/lib/scenes/rng";

const BEAM_Y = 246; // top of the beam
const BEAM_H = 5;
const CAR_TOP = 214;
const CAR_H = 30;
const CAR_BOTTOM = CAR_TOP + CAR_H;
const PYLONS = [120, 380, 640] as const;

/** Per-car width by car count, so the train always fits inside the frame. */
const CAR_W: Record<number, number> = { 1: 220, 2: 150, 3: 120 };
const GAP = 12;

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

function body(shape: string, cl: number, cw: number, fill: string): React.ReactNode {
  if (shape === "square") return <rect x={cl} y={CAR_TOP} width={cw} height={CAR_H} rx={4} fill={fill} />;
  if (shape === "futuristic")
    return (
      <path
        d={`M${f1(cl)} ${CAR_BOTTOM} L${f1(cl)} ${CAR_TOP + 5} L${f1(cl + 8)} ${CAR_TOP} L${f1(cl + cw - 12)} ${CAR_TOP} L${f1(cl + cw)} ${CAR_TOP + 13} L${f1(cl + cw)} ${CAR_BOTTOM} Z`}
        fill={fill}
      />
    );
  // round capsule (default)
  return <rect x={cl} y={CAR_TOP} width={cw} height={CAR_H} rx={CAR_H / 2} fill={fill} />;
}

function windowBand(kind: string, cl: number, cw: number, col: string, bodyCol: string, rng: Rng): React.ReactNode {
  if (kind === "portholes") {
    const inset = 16;
    const span = cw - inset * 2;
    const n = Math.max(3, Math.min(8, Math.round(span / (18 + rng() * 6))));
    const step = span / n;
    const marks: React.ReactNode[] = [];
    for (let i = 0; i < n; i++)
      marks.push(<circle key={i} cx={f1(cl + inset + step * (i + 0.5))} cy={CAR_TOP + CAR_H / 2} r={3.6} fill={col} />);
    return <>{marks}</>;
  }
  if (kind === "panoramic") {
    const inset = 10;
    const w = cw - inset * 2;
    const mull = Math.max(1, Math.round(w / 46));
    const marks: React.ReactNode[] = [
      <rect key="g" x={f1(cl + inset)} y={CAR_TOP + 6} width={f1(w)} height={16} rx={3} fill={col} />,
    ];
    for (let i = 1; i < mull; i++)
      marks.push(<rect key={i} x={f1(cl + inset + (w / mull) * i - 1)} y={CAR_TOP + 6} width={2} height={16} fill={bodyCol} />);
    return <>{marks}</>;
  }
  // strip (default)
  const inset = 18;
  return <rect x={f1(cl + inset)} y={CAR_TOP + 8} width={f1(cw - inset * 2)} height={9} rx={4} fill={col} />;
}

function livery(kind: string, cl: number, cw: number, glow: string): React.ReactNode {
  if (kind === "none") return null;
  const stripes = kind === "double" ? [CAR_TOP + 22, CAR_TOP + 26] : [CAR_TOP + 23];
  return (
    <>
      {stripes.map((y, i) => (
        <rect key={i} x={f1(cl + cw * 0.1)} y={y} width={f1(cw * 0.56)} height={kind === "double" ? 2 : 3} fill={glow} opacity={0.85} />
      ))}
    </>
  );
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
      <path
        d={`M${px} ${f1(bottom)} L${px} ${f1(fork)} L${px - 16} ${top} M${px} ${f1(fork)} L${px + 16} ${top}`}
        stroke={near}
        strokeWidth={5}
        fill="none"
      />
    );
  }
  // column (default)
  return <rect x={px - 3} y={top} width={6} height={f1(bottom - top)} fill={near} />;
}

export const monorail = defineSubject({
  key: "monorail",
  label: "Monorail",
  traits: {
    carShape: ["round", "square", "futuristic"],
    cars: [1, 2, 3],
    windows: ["strip", "portholes", "panoramic"],
    livery: ["none", "single", "double"],
    pylon: ["column", "T", "Y"],
  },
  band: { yMin: CAR_TOP, yMax: FRAME.horizon, scale: [0.94, 1.06] },
  anchors: (r) => {
    const cars = Number(r.cars) || 1;
    const cx = leadCentreX(cars);
    return { roof: [f1(cx), CAR_TOP], underside: [f1(cx), CAR_BOTTOM] };
  },
  render: ({ resolved, rng, palette, motion }) => {
    const cars = Number(resolved.cars) || 1;
    const cw = carWidth(cars);
    const len = trainLength(cars);
    const scale = between(rng, 0.94, 1.06);

    // car bodies, windows, livery — local coords with the train starting at x=0
    const carNodes: React.ReactNode[] = [];
    for (let i = 0; i < cars; i++) {
      const cl = i * (cw + GAP);
      carNodes.push(
        <Fragment key={i}>
          {body(String(resolved.carShape), cl, cw, palette.subject)}
          {windowBand(String(resolved.windows), cl, cw, palette.subjectDetail, palette.subject, rng)}
          {livery(String(resolved.livery), cl, cw, palette.glow)}
        </Fragment>,
      );
    }

    // rest position: centred; travel: slide the whole train across the beam
    const restX = f1((FRAME.w - len) / 2);
    const fromX = f1(-(len + 60));
    const toX = f1(FRAME.w + 60);
    const dur = f1(8 + len / 60);

    // a slight scale about the train's own centre (SVG matrix — no transform-origin)
    const cx = len / 2;
    const cy = CAR_TOP + CAR_H / 2;
    const scaleM = `matrix(${f1(scale)} 0 0 ${f1(scale)} ${f1(cx * (1 - scale))} ${f1(cy * (1 - scale))})`;

    // nudge the middle pylon a pixel so stations never feel stamped
    const jitter = int(rng, -1, 1);

    return (
      <g>
        {/* beam + pylons sit in frame coords and never move */}
        <rect x={0} y={BEAM_Y} width={FRAME.w} height={BEAM_H} fill={palette.near} />
        {PYLONS.map((px, i) => (
          <Fragment key={i}>{pylon(String(resolved.pylon), px + (i === 1 ? jitter : 0), palette.near)}</Fragment>
        ))}
        {/* the train — parked at centre, or running the beam when motion is on */}
        <g transform={motion ? undefined : `translate(${restX} 0)`}>
          {motion && (
            <animateTransform
              attributeName="transform"
              type="translate"
              values={`${fromX} 0;${toX} 0`}
              dur={`${dur}s`}
              repeatCount="indefinite"
            />
          )}
          <g transform={scaleM}>{carNodes}</g>
        </g>
      </g>
    );
  },
});
