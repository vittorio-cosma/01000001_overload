"use client";

/**
 * FEED PLATES — the stage compositor.
 *
 * Stacks one feed plate, back to front:
 *   clip → neon grade (filter + tint) → FINISH → static flash → shade →
 *   generated light → vignette → dim → intro wipe → board
 *
 * Two distinct treatments make a plate read as a stylised feed, not raw footage:
 *
 *  · FINISH — a PERSISTENT film treatment that makes the clip sensibly different:
 *    a per-plate random 1–2 of {gritty grain, horizontal stripes, halftone} plus
 *    a constant slight chromatic aberration. Always on.
 *  · STATIC FLASH — a TRANSIENT composite burst on top of the video (screen-
 *    blended, the clip shows through), a fraction of a second, here and there, at
 *    seeded random moments (static-flash.tsx).
 *
 * The seed only chooses specifics — clip, grade, which finish, where the light
 * and flashes fall. The board beat rides a shared ~13s CSS cycle (--cycle): the
 * feed plays, dims, and the gothic board fades in at the end. Gating follows the
 * house rules: the clip + canvases run only when on-screen AND motion is on;
 * motion off freezes everything and shows the board (reduced-motion / Faraday).
 */

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { describePlate } from "./plate";
import { posterFor } from "./clips";
import { FeedFX } from "./feed-fx";
import { StaticFlash } from "./static-flash";
import { AdBoard } from "./ad-board";
import type { FeedStageProps, FxMotif, SoloKey } from "./types";
import { styles } from "./feed-styles";

const MOTIFS: readonly FxMotif[] = ["flare", "wisp", "ember", "caustic"];
const isMotif = (s: SoloKey): s is FxMotif => (MOTIFS as readonly string[]).includes(s);

export function FeedStage({ seed, theme, motion, pid, solo, hold, cycle }: FeedStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  // deterministic draw — the single source of truth for what this seed renders,
  // shared with the dev captions so a plate's label always matches its pixels.
  const { clip, grade, finish: finishPicks, grain, board } = describePlate(seed);

  // only run while on-screen — idle cells cost nothing.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => setVisible(e.isIntersecting)),
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // play/pause the clip with visibility + motion. iOS WebKit only lets an
  // unprompted play() through when the element is muted AT THAT MOMENT, so pin
  // muted on (property + attribute) right before each attempt; and a play() that
  // lands before enough data is buffered can be dropped, so retry once data
  // arrives. A refused play (e.g. iOS Low Power Mode) still shows the poster.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (!(motion && visible)) {
      v.pause();
      return;
    }
    const tryPlay = () => {
      v.muted = true;
      v.defaultMuted = true;
      v.setAttribute("muted", "");
      void v.play().catch(() => {});
    };
    tryPlay();
    v.addEventListener("loadeddata", tryPlay);
    v.addEventListener("canplay", tryPlay);
    return () => {
      v.removeEventListener("loadeddata", tryPlay);
      v.removeEventListener("canplay", tryPlay);
    };
  }, [motion, visible, clip]);

  const playing = motion && visible;

  // isolation mode: which layers to render. Full composite when solo is unset.
  const full = !solo;
  const motifSolo = solo ? isMotif(solo) : false;
  // "finish" shows the clip wearing its whole picked finish combo + aberration,
  // no grade / light / board — the per-plate noise treatment on its own.
  const finishSolo = solo === "finish";
  const finishView = full || finishSolo;
  const applyFilter = full || solo === "grade";
  const showTint = full || solo === "grade";
  const showGrain = finishView ? finishPicks.includes("grain") : solo === "grain";
  const showNoise = finishView ? finishPicks.includes("noise") : solo === "noise";
  const showStripes = finishView ? finishPicks.includes("stripes") : solo === "stripes";
  const showHalftone = finishView ? finishPicks.includes("halftone") : solo === "halftone";
  const showAberration = full || finishSolo || solo === "aberration";
  const showFlash = full || solo === "flash";
  const flashMode = solo === "flash" ? "solid" : "flash";
  const showShade = full || solo === "shade";
  const showFx = full || solo === "light" || motifSolo;
  const fxOnly = motifSolo ? (solo as FxMotif) : undefined;
  const showVignette = full || solo === "vignette";
  // the global grain overlay is ALWAYS on in the composite (its own isolation key
  // for the dev breakdown) — the heavy top grit, above everything incl. the board.
  const showOverlay = full || solo === "overlay";
  const showBoard = full || solo === "board";

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      data-motion={motion ? "on" : "off"}
      data-theme={theme}
      data-solo={solo}
      data-hold={hold}
      aria-hidden
      style={{ "--glow": grade.glow, "--cycle": cycle ?? "13s" } as CSSProperties}
    >
      {/* the grade filter sits on a wrapper, NOT on the <video>: iOS WebKit can
          drop a CSS-filtered video layer entirely (frame stays empty while every
          overlay still draws). The poster gives a frame before the clip has
          buffered, or if autoplay is refused. */}
      <div className={styles.videoGrade} style={{ filter: applyFilter ? grade.filter : "none" }}>
        <video
          ref={videoRef}
          className={styles.video}
          src={clip}
          poster={posterFor(clip)}
          muted
          loop
          playsInline
          disablePictureInPicture
          preload="auto"
        />
      </div>
      {showTint && (
        <div className={styles.tint} style={{ backgroundImage: grade.tint, mixBlendMode: grade.blend }} />
      )}
      {showGrain && <div className={styles.fGrain} />}
      {showNoise && <div className={styles.fNoise} />}
      {showStripes && <div className={styles.fStripes} />}
      {showHalftone && <div className={styles.fHalftone} />}
      {showAberration && <div className={styles.fAberration} />}
      {showFlash && (playing || solo === "flash") && (
        <StaticFlash seed={seed} active={playing} mode={flashMode} />
      )}
      {showShade && <div className={styles.shades} />}
      {showFx && playing && <FeedFX seed={seed} color={grade.glow} active={playing} only={fxOnly} />}
      {showVignette && <div className={styles.vignette} />}
      {full && <div className={styles.dim} />}
      {full && <div className={styles.wipe} />}
      {/* heavy grain UNDER the board — the board's panel shields it, so the feed
          stays gritty while the board reads cleanly. */}
      {showOverlay && (
        <div
          className={styles.grainOverlay}
          data-grain={grain.coarse ? "coarse" : "fine"}
          style={{ "--grain-op": grain.opacity, "--grain-scale": `${grain.scale}px` } as CSSProperties}
        />
      )}
      {showBoard && (
        <div className={styles.boardWrap}>
          <AdBoard glow={grade.glow} theme={theme} board={board} />
        </div>
      )}
      {/* light veil OVER the board — faint grain so it belongs to the same frame. */}
      {showOverlay && <div className={styles.grainVeil} />}
      <span className={styles.pid} data-pid={pid} hidden />
    </div>
  );
}
