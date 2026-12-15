/**
 * SCENE PLATES — the texture layer.
 *
 * Clean, scanlines or grain, full bleed, drawn after the subject. The scene
 * spec says whether texture is allowed and which kind; the exact grain is a
 * feature. Scanlines use a pid-scoped pattern so many plates can share a page.
 */

import { FRAME, type TextureKind } from "@/lib/scenes/types";
import { f1, type Rng } from "@/lib/scenes/rng";

export type TextureProps = { resolved: TextureKind; rng: Rng; pid: string };

export function renderTexture(p: TextureProps): React.ReactNode {
  const { resolved, rng, pid } = p;
  if (resolved === "clean") return null;

  if (resolved === "scanlines") {
    const scanId = `${pid}scan`;
    return (
      <>
        <defs>
          <pattern id={scanId} width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="4" height="1" fill="#000" opacity="0.22" />
          </pattern>
        </defs>
        <rect width={FRAME.w} height={FRAME.h} fill={`url(#${scanId})`} />
      </>
    );
  }

  // grain
  const specks: React.ReactNode[] = [];
  for (let i = 0; i < 700; i++)
    specks.push(
      <rect key={i} x={f1(rng() * FRAME.w)} y={f1(rng() * FRAME.h)} width={1.6} height={1.6} fill={rng() < 0.5 ? "#000" : "#fff"} opacity={0.16} />,
    );
  return <>{specks}</>;
}
