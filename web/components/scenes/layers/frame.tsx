/**
 * SCENE PLATES — the frame layer.
 *
 * None, viewfinder corners with a recording dot, or letterbox bars. Drawn last,
 * on the very top. The recording dot blinks only when motion is on.
 */

import { FRAME, type FrameKind, type PaletteRoles, type Theme } from "@/lib/scenes/types";

export type FrameProps = { resolved: FrameKind; pid: string; palette: PaletteRoles; theme: Theme };

export function renderFrame(p: FrameProps, motion: boolean): React.ReactNode {
  const { resolved, palette, theme } = p;
  if (resolved === "none") return null;
  const c = theme === "light" ? palette.near : palette.subject;

  if (resolved === "viewfinder")
    return (
      <>
        <path
          d="M30 30h46M30 30v46M770 30h-46M770 30v46M30 470h46M30 470v-46M770 470h-46M770 470v-46"
          stroke={c}
          strokeWidth={3}
          fill="none"
          opacity={0.75}
        />
        <circle cx={752} cy={52} r={5} fill={palette.accents[0]}>
          {motion && <animate attributeName="opacity" values="1;.1;1" dur="1.4s" repeatCount="indefinite" />}
        </circle>
      </>
    );

  // letterbox
  return (
    <>
      <rect width={FRAME.w} height={38} fill={palette.near} />
      <rect y={FRAME.h - 38} width={FRAME.w} height={38} fill={palette.near} />
    </>
  );
}
