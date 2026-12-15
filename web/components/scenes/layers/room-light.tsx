/**
 * SCENE PLATES - the room-light layer.
 *
 * An interior has no sky. In the sky slot the plate draws this instead: the
 * ambient light of a room, set by the light source - a ceiling strip, a caged
 * lamp, or the cold glow of the screens themselves - and a darkness level (how
 * little of the room that light reaches). Drawn first, behind the setting's
 * walls, racks and the subject.
 *
 * Light source and darkness are the interior setting's own traits, so canon can
 * lock them and the gallery can audit them; the finer glow jitter is this
 * layer's draw stream. Colours are palette roles; every id derives from `pid`.
 */

import { FRAME, type PaletteRoles, type ResolvedSetting, type Theme } from "@/lib/scenes/types";
import { mix } from "@/lib/scenes/palette";
import { f1, between, type Rng } from "@/lib/scenes/rng";

export type RoomLightProps = { setting: ResolvedSetting; rng: Rng; pid: string; palette: PaletteRoles; theme: Theme };

/** How dark the room reads, by level: 0 = fully lit, 1 = near black. */
const DARK: Record<string, number> = { low: 0.28, mid: 0.56, high: 0.82 };

export function renderRoomLight(p: RoomLightProps, motion: boolean): React.ReactNode {
  const { setting, rng, pid, palette } = p;
  const source = String(setting.traits.light ?? "strip");
  const dark = DARK[String(setting.traits.darkness ?? "mid")] ?? DARK.mid;

  const gradId = `${pid}room`;
  const glowId = `${pid}roomglow`;
  const vigId = `${pid}roomvig`;

  const light = palette.glow;
  const ink = palette.near;
  // the room wash: a ceiling-to-floor fade that deepens toward the ink as the
  // darkness level climbs, so a dim room still reads as an enclosed box.
  const top = mix(palette.bg, light, 0.12 * (1 - dark));
  const floor = mix(palette.bg, ink, 0.45 + 0.45 * dark);
  // the glow reads strongest against a dark room - the one lamp doing the work.
  const glowOp = Math.min(0.9, 0.34 + 0.5 * dark);

  // a little jitter so the fixture never feels stamped; bounded to stay inside.
  const lx = f1(FRAME.w / 2 + between(rng, -110, 110));

  const fixture: React.ReactNode[] = [];
  if (source === "strip") {
    // a ceiling strip light with a wide, soft downward wash
    const sy = 30;
    fixture.push(
      <ellipse key="g" cx={lx} cy={f1(sy + 150)} rx={430} ry={190} fill={`url(#${glowId})`} opacity={glowOp} />,
      <rect key="bar" x={f1(lx - 230)} y={sy} width={460} height={7} rx={3} fill={mix(light, "#ffffff", 0.5)} />,
      <rect key="cap1" x={f1(lx - 240)} y={f1(sy - 2)} width={12} height={11} rx={2} fill={ink} />,
      <rect key="cap2" x={f1(lx + 228)} y={f1(sy - 2)} width={12} height={11} rx={2} fill={ink} />,
    );
  } else if (source === "cage-lamp") {
    // a single caged bulb on a short cord, a tight radial glow around it
    const by = f1(68 + between(rng, -6, 10));
    const r = 15;
    const bulb = mix(light, "#ffffff", 0.55);
    const cage: React.ReactNode[] = [];
    for (let i = -2; i <= 2; i++)
      cage.push(<line key={`c${i}`} x1={f1(lx + i * 6)} y1={f1(by - r)} x2={f1(lx + i * 6)} y2={f1(by + r)} stroke={ink} strokeWidth={1.3} opacity={0.8} />);
    cage.push(<circle key="ring" cx={lx} cy={by} r={f1(r + 3)} fill="none" stroke={ink} strokeWidth={1.3} opacity={0.8} />);
    fixture.push(
      <ellipse key="g" cx={lx} cy={by} rx={210} ry={210} fill={`url(#${glowId})`} opacity={glowOp} />,
      <line key="cord" x1={lx} y1={0} x2={lx} y2={f1(by - r - 3)} stroke={ink} strokeWidth={2} />,
      <circle key="bulb" cx={lx} cy={by} r={r}>
        <animate
          attributeName="fill"
          values={motion ? `${bulb};${mix(bulb, ink, 0.25)};${bulb}` : `${bulb};${bulb}`}
          dur="2.3s"
          repeatCount="indefinite"
        />
      </circle>,
      <g key="cage">{cage}</g>,
    );
  } else {
    // screen-glow: no fixture, just the cold diffuse wash the terminals throw,
    // rising low from the wall-screen side; cooler than a lamp, and dimmer.
    const cool = mix(light, palette.day, 0.45);
    fixture.push(
      <ellipse key="g" cx={f1(lx * 0.4 + 80)} cy={f1(FRAME.horizon - 40)} rx={360} ry={280} fill={cool} opacity={glowOp * 0.6}>
        {motion && (
          <animate attributeName="opacity" values={`${f1(glowOp * 0.6)};${f1(glowOp * 0.42)};${f1(glowOp * 0.6)}`} dur="3.7s" repeatCount="indefinite" />
        )}
      </ellipse>,
    );
  }

  return (
    <>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.58" stopColor={mix(top, floor, 0.6)} />
          <stop offset="1" stopColor={floor} />
        </linearGradient>
        <radialGradient id={glowId}>
          <stop offset="0" stopColor={mix(light, "#ffffff", 0.3)} stopOpacity={0.95} />
          <stop offset="0.5" stopColor={light} stopOpacity={0.3} />
          <stop offset="1" stopColor={light} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={vigId} cx="0.5" cy="0.44" r="0.75">
          <stop offset="0.55" stopColor="#000000" stopOpacity={0} />
          <stop offset="1" stopColor="#000000" stopOpacity={1} />
        </radialGradient>
      </defs>
      <rect width={FRAME.w} height={FRAME.h} fill={`url(#${gradId})`} />
      {fixture}
      {/* a vignette that deepens the corners - the cage closing in at high darkness */}
      <rect width={FRAME.w} height={FRAME.h} fill={`url(#${vigId})`} opacity={f1(0.18 + 0.5 * dark)} />
    </>
  );
}
