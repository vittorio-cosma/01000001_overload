"use client";

import { closeComments, paintMode, toggleComments, useCommentsOpen } from "@/components/comments/view";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Reader chrome (client) for both modes.
 *
 *  · FARADAY   — the calm reader: top bar + Aa panel + navigation only.
 *  · IMMERSIVE — layers the telemetry HUD, AR annotation (see manuscript.tsx),
 *                a binary-decode boot on every chapter load, and — under the
 *                phosphor palette on dark — scanlines.
 *
 * Three orthogonal axes live on <html>: data-theme × data-mode × data-palette,
 * plus data-font / data-width and the --fs / --lh vars. Everything persists in
 * the reader's browser (no backend): settings under `faraday`, per-chapter
 * scroll under `faraday:pos`, the last chapter under `faraday:last`. The prose
 * is CANON and never touched here.
 *
 * Navigation is device-aware: a bottom DOCK in the thumb zone on portrait
 * phones, one slim auto-hiding top band on landscape phones, the
 * top-right cluster + an anchored Contents popover on tablet/desktop. Vertical
 * scroll is the page-turn — there is no horizontal swipe (it stays Back).
 */

type ChapRef = { slug: string; order: number; title: string; code: string | null };
type NavRef = { slug: string; title: string } | null;

type Settings = {
  themeMode: "system" | "light" | "dark";
  mode: "faraday" | "immersive";
  palette: string;
  font: string;
  width: string;
  fs: number;
  lh: string;
};

const DEFAULTS: Settings = {
  themeMode: "system",
  mode: "immersive",
  palette: "neutral",
  font: "serif",
  width: "normal",
  fs: 1.18,
  lh: "1.8",
};

const KEY = "faraday";
const POS = "faraday:pos";
const LAST = "faraday:last";
const BOOT_END = "overload:bootend";

const PALETTES = [
  { v: "neutral", label: "Neutral", a: "#1f6f8f", b: "#b23a2e" },
  { v: "phosphor", label: "Phosphor", a: "#46f09a", b: "#ff6b5a" },
  { v: "sepia", label: "Sepia", a: "#9a4a1f", b: "#a8371f" },
  { v: "contrast", label: "High contrast", a: "#0b4f9c", b: "#c00000" },
  { v: "cb-deuteran", label: "Deuteran · cb", a: "#0072b2", b: "#d55e00" },
  { v: "cb-tritan", label: "Tritan · cb", a: "#005ab5", b: "#dc3220" },
];
const PAL_VALUES = PALETTES.map((p) => p.v);
const THEME_MODES = [
  { v: "system", label: "System" },
  { v: "light", label: "Light" },
  { v: "dark", label: "Dark" },
] as const;
const LINE_HEIGHTS = [
  { v: "1.55", label: "Tight" },
  { v: "1.8", label: "Normal" },
  { v: "2.1", label: "Loose" },
];
const FONTS = [
  { v: "serif", label: "Serif" },
  { v: "sans", label: "Sans" },
  { v: "dys", label: "Dyslexia" },
];
const WIDTHS = [
  { v: "narrow", label: "Narrow" },
  { v: "normal", label: "Normal" },
  { v: "wide", label: "Wide" },
];
const FS_MIN = 0.92;
const FS_MAX = 1.7;
const FS_STEP = 0.06;

const THOUGHTS = [
  "…running late…", "…coffee…", "…did I lock the door…", "is it monday", "NAIADS beta",
  "…switch providers…", "i need a break", "the stop!", "…insurance…", "buy milk",
  "cognitive load rising", "…the bag…", "where am i", "eat shit", "another ad",
  "…just a few thoughts away…", "neural uplink stable", "34 other readers here", "who is watching",
];
const HOT = /NAIADS|eat shit|the stop|the bag|insurance/i;

function migrate(raw: Record<string, unknown>): Record<string, unknown> {
  // Legacy shape was { theme: light|sepia|dark, font, width, fs, lh }.
  if (raw.theme && !raw.palette && !raw.themeMode) {
    if (raw.theme === "dark") return { ...raw, themeMode: "dark" };
    if (raw.theme === "sepia") return { ...raw, themeMode: "light", palette: "sepia" };
    return { ...raw, themeMode: "light" };
  }
  return raw;
}

const BUBBLE = (
  <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
    <path d="M2 3h12v8.2H7.6L4.4 14v-2.8H2z" />
  </svg>
);

export function ReaderChrome({
  slug,
  chapters,
  prev,
  next,
}: {
  slug: string;
  chapters: ChapRef[];
  prev: NavRef;
  next: NavRef;
}) {
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [panelOpen, setPanelOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [resume, setResume] = useState<number | null>(null);
  const commentsOpen = useCommentsOpen();
  const [scraps, setScraps] = useState<string[]>([]);

  const resumeRef = useRef<number | null>(null);
  const ticking = useRef(false);
  const lastY = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chromeShown = useRef(true);

  const aaRef = useRef<HTMLButtonElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const scrubRef = useRef<HTMLDivElement>(null);
  const scrubFillRef = useRef<HTMLSpanElement>(null);
  const tocHereRef = useRef<HTMLAnchorElement>(null);
  const bootRef = useRef<HTMLDivElement>(null);
  const bitsRef = useRef<HTMLDivElement>(null);
  const glyphRef = useRef<HTMLDivElement>(null);
  // telemetry
  const loadFill = useRef<HTMLSpanElement>(null);
  const loadPct = useRef<HTMLSpanElement>(null);
  const loadState = useRef<HTMLSpanElement>(null);
  const capture = useRef<HTMLSpanElement>(null);
  const flags = useRef<HTMLSpanElement>(null);
  const bids = useRef<HTMLSpanElement>(null);
  const uplink = useRef<HTMLSpanElement>(null);
  const rec = useRef<HTMLSpanElement>(null);
  const carrier = useRef<HTMLSpanElement>(null);

  const phone = () =>
    typeof window !== "undefined" && window.matchMedia("(max-width:640px), (orientation:landscape) and (max-height:500px)").matches;
  const reduced = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  const systemTheme = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  const resolvedTheme = useCallback(
    (m: Settings["themeMode"]) => (m === "system" ? systemTheme() : m),
    [],
  );

  const syncMeta = useCallback(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      try {
        meta.setAttribute("content", getComputedStyle(document.body).backgroundColor);
      } catch {}
    }
  }, []);

  // Apply settings to <html> and persist. Pure DOM + storage; React state is
  // the source of truth for the panel's pressed states + the mode label.
  const apply = useCallback(
    (patch: Partial<Settings>) => {
      setS((prev) => {
        const next = { ...prev, ...patch };
        const H = document.documentElement;
        H.dataset.theme = resolvedTheme(next.themeMode);
        paintMode(next.mode);
        H.dataset.palette = next.palette;
        H.dataset.font = next.font;
        H.dataset.width = next.width;
        H.style.setProperty("--fs", next.fs.toFixed(2) + "rem");
        H.style.setProperty("--lh", next.lh);
        try {
          localStorage.setItem(KEY, JSON.stringify(next));
        } catch {}
        syncMeta();
        return next;
      });
    },
    [resolvedTheme, syncMeta],
  );

  // Hydrate from storage + resume position (client only).
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
      const m = migrate(raw);
      const next: Settings = {
        themeMode: ["system", "light", "dark"].includes(m.themeMode as string)
          ? (m.themeMode as Settings["themeMode"])
          : DEFAULTS.themeMode,
        mode: m.mode === "faraday" ? "faraday" : "immersive",
        palette: PAL_VALUES.includes(m.palette as string) ? (m.palette as string) : DEFAULTS.palette,
        font: FONTS.some((f) => f.v === m.font) ? (m.font as string) : DEFAULTS.font,
        width: WIDTHS.some((w) => w.v === m.width) ? (m.width as string) : DEFAULTS.width,
        fs: Number(m.fs) || DEFAULTS.fs,
        lh: typeof m.lh === "string" ? (m.lh as string) : DEFAULTS.lh,
      };
      // Hydrating from localStorage after mount legitimately needs setState in
      // an effect (SSR can't read storage at init without a hydration mismatch).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setS(next);
      const H = document.documentElement;
      H.dataset.theme = resolvedTheme(next.themeMode);
      paintMode(next.mode);
      H.dataset.palette = next.palette;
      H.dataset.font = next.font;
      H.dataset.width = next.width;
      H.style.setProperty("--fs", next.fs.toFixed(2) + "rem");
      H.style.setProperty("--lh", next.lh);
    } catch {}
    syncMeta();
    try {
      const map = JSON.parse(localStorage.getItem(POS) || "{}");
      const r = Number(map[slug]);
      if (r > 0.02 && r < 0.985) {
        resumeRef.current = r;
        setResume(r);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Live-follow the OS scheme while themeMode is "system".
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (s.themeMode === "system") document.documentElement.dataset.theme = systemTheme();
      syncMeta();
    };
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, [s.themeMode, syncMeta]);

  const setChrome = useCallback((show: boolean) => {
    chromeShown.current = show;
    document.documentElement.dataset.chrome = show ? "shown" : "hidden";
  }, []);

  // Scroll → progress hairline + scrubber + per-chapter progress + persisted
  // position + direction-based chrome hide (phone).
  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        const y = window.scrollY;
        const ratio = h > 0 ? Math.min(1, Math.max(0, y / h)) : 0;
        const pctN = ratio * 100;
        if (progressRef.current) progressRef.current.style.width = pctN.toFixed(1) + "%";
        if (scrubFillRef.current) scrubFillRef.current.style.width = pctN.toFixed(1) + "%";
        if (scrubRef.current) scrubRef.current.setAttribute("aria-valuenow", String(Math.round(pctN)));
        if (tocHereRef.current) {
          tocHereRef.current.style.setProperty("--read", Math.round(pctN) + "%");
          tocHereRef.current.setAttribute("data-read", ratio >= 0.99 ? "done" : "reading");
        }
        if (resumeRef.current != null && ratio >= resumeRef.current - 0.001) {
          resumeRef.current = null;
          setResume(null);
        }
        try {
          const map = JSON.parse(localStorage.getItem(POS) || "{}");
          map[slug] = ratio;
          localStorage.setItem(POS, JSON.stringify(map));
          localStorage.setItem(LAST, JSON.stringify({ slug, label: chapters.find((c) => c.slug === slug)?.title ?? "" }));
        } catch {}
        if (phone() && !panelOpen && !sheetOpen) {
          if (y > lastY.current + 6 && y > 120) {
            if (chromeShown.current) setChrome(false);
          } else if (y < lastY.current - 6) {
            setChrome(true);
          }
        }
        lastY.current = y;
        ticking.current = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug, chapters, panelOpen, sheetOpen, setChrome]);

  // The boot "register" decodes to THIS chapter's title initial. The 8-bit
  // ASCII of the letter genuinely decodes to it: ch1 "A Monotonous Life" →
  // 01000001 → A (the book's monogram, unchanged); ch2 "Meteorite Strike" →
  // 01001101 → M; and so on for every current and future chapter.
  const bootInitial = (chapters.find((c) => c.slug === slug)?.title ?? "").trim().charAt(0).toUpperCase() || "A";
  const bootBits = bootInitial.charCodeAt(0).toString(2).padStart(8, "0");

  // Decode boot — the opening animation. Plays on EVERY chapter load (from the
  // cover, between chapters, or straight to the URL), in whatever palette/theme.
  // Skipped in Faraday and under reduced-motion. The overlay is rendered in the
  // "pre" state, which CSS already shows, so the chapter never flashes before
  // the decode; a layout effect takes over from there. Keyed on the slug because
  // two chapters can share an initial.
  useLayoutEffect(() => {
    const boot = bootRef.current;
    if (!boot) return;
    const end = () => {
      if (boot.dataset.boot === "off") return;
      boot.dataset.boot = "off";
      boot.dispatchEvent(new Event(BOOT_END));
    };
    // On a very slow load the CSS cover has already given up and the reader is
    // reading: never cover the page a second time.
    const gaveUp = boot.dataset.boot === "pre" && getComputedStyle(boot).visibility === "hidden";
    if (document.documentElement.dataset.mode !== "immersive" || reduced() || gaveUp) {
      end();
      return;
    }
    const bits = bitsRef.current;
    const glyph = glyphRef.current;
    const draw = (frame: number) => {
      let str = "";
      for (let i = 0; i < 8; i++) str += frame > i * 2 ? bootBits[i] : Math.random() < 0.5 ? "0" : "1";
      if (bits) bits.textContent = str;
    };
    let frames = 0;
    let endT: ReturnType<typeof setTimeout> | undefined;
    glyph?.classList.remove("on");
    draw(0);
    boot.dataset.boot = "on";
    // tune-in: a breath of static before the decode locks (styles in globals)
    boot.classList.add("tune");
    const tuneT = setTimeout(() => boot.classList.remove("tune"), 520);
    const iv = setInterval(() => {
      draw(++frames);
      if (frames >= 18) {
        clearInterval(iv);
        glyph?.classList.add("on");
        endT = setTimeout(end, 760);
      }
    }, 70);
    const failsafe = setTimeout(end, 3200);
    return () => {
      clearInterval(iv);
      clearTimeout(endT);
      clearTimeout(failsafe);
      clearTimeout(tuneT);
    };
  }, [slug, bootBits]);

  // AR annotation — charged words "ping" ONE AT A TIME. Each pops a readable
  // chip the first time it scrolls into view, holds, then fades; the next
  // follows. Never two chips at once. Tap a word to replay its chip. Immersive
  // + motion only; Faraday/reduced-motion get a plain static reveal (no pop).
  useEffect(() => {
    if (s.mode !== "immersive") return;
    const anns = Array.from(document.querySelectorAll<HTMLElement>(".ann"));
    if (!anns.length) return;
    const hasIO = "IntersectionObserver" in window;

    // Reduced-motion / no IO: reveal statically on scroll-in, no pop, no hide.
    if (reduced() || !hasIO) {
      if (!hasIO) {
        anns.forEach((a) => a.classList.add("show", "pinged"));
        return;
      }
      const io = new IntersectionObserver(
        (ents) =>
          ents.forEach((e) => {
            if (e.isIntersecting) {
              (e.target as HTMLElement).classList.add("show", "pinged");
              io.unobserve(e.target);
            }
          }),
        { rootMargin: "-8% 0px -14% 0px" },
      );
      anns.forEach((a) => io.observe(a));
      return () => io.disconnect();
    }

    // Motion: a single-slot queue so only one chip is ever visible.
    const queue: HTMLElement[] = [];
    let showing: HTMLElement | null = null;
    let holdT: ReturnType<typeof setTimeout> | null = null;
    let gapT: ReturnType<typeof setTimeout> | null = null;
    const HOLD = 2300; // chip visible
    const GAP = 300; // breath between chips (covers the exit transition)

    const clearTimers = () => {
      if (holdT) clearTimeout(holdT);
      if (gapT) clearTimeout(gapT);
      holdT = gapT = null;
    };
    const next = () => {
      if (showing || !queue.length) return;
      present(queue.shift()!);
    };
    const present = (el: HTMLElement) => {
      showing = el;
      el.classList.add("show", "pinged");
      holdT = setTimeout(() => {
        el.classList.remove("show");
        gapT = setTimeout(() => {
          showing = null;
          next();
        }, GAP);
      }, HOLD);
    };
    const enqueue = (el: HTMLElement) => {
      if (el === showing || queue.includes(el)) return;
      queue.push(el);
      next();
    };
    // Tap a word → show its chip now (cut any current chip short first).
    const replay = (e: Event) => {
      const el = e.currentTarget as HTMLElement;
      if (el === showing) return;
      const qi = queue.indexOf(el);
      if (qi >= 0) queue.splice(qi, 1);
      clearTimers();
      if (showing) showing.classList.remove("show");
      showing = null;
      gapT = setTimeout(() => present(el), 220);
    };

    const io = new IntersectionObserver(
      (ents) =>
        ents.forEach((e) => {
          if (e.isIntersecting) {
            enqueue(e.target as HTMLElement);
            io.unobserve(e.target); // queue once from scrolling
          }
        }),
      // No threshold: fire as soon as the word enters the central reading band
      // so a fast scroll never skips one (a short inline span rarely hits a high
      // ratio between scroll steps).
      { rootMargin: "-10% 0px -15% 0px" },
    );
    anns.forEach((a) => a.addEventListener("click", replay));
    // Wait for the boot overlay to lift, or the first chip plays out behind it.
    const boot = bootRef.current;
    const watch = () => anns.forEach((a) => io.observe(a));
    if (boot?.dataset.boot === "on") boot.addEventListener(BOOT_END, watch, { once: true });
    else watch();

    return () => {
      boot?.removeEventListener(BOOT_END, watch);
      io.disconnect();
      clearTimers();
      anns.forEach((a) => a.removeEventListener("click", replay));
    };
  }, [slug, s.mode]);

  // Telemetry — Immersive only; paused when hidden; cleaned up. The Cognitive
  // Load gauge reports *reading position*, so it must fill as you scroll even
  // under reduced-motion (it's an indicator, not a flourish). Under motion it
  // eases toward the scroll target with an ambient ripple + the fake ad-tech
  // readouts churn on a timer; under reduced-motion it snaps straight to the
  // scroll position on each scroll and the ambient churn is suppressed.
  useEffect(() => {
    if (s.mode !== "immersive") return;
    const motion = !reduced();
    let tick = 0;
    let load = 20;
    const run = () => {
      if (document.hidden) return;
      tick++;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
      // Scroll-dominant: ~20% at the top climbing to ~90% by the chapter's end,
      // so the bar visibly "loads up" as you read (OVERLOAD lands near the finish).
      const target = 20 + p * 0.68 + (motion ? Math.sin(tick / 4) * 4 : 0);
      load += (target - load) * (motion ? 0.4 : 1);
      const lv = Math.round(Math.max(12, Math.min(96, load)));
      if (loadFill.current) {
        loadFill.current.style.width = lv + "%";
        loadFill.current.classList.toggle("hot", lv > 74);
      }
      if (loadPct.current) loadPct.current.textContent = String(lv);
      if (loadState.current) loadState.current.textContent = lv > 74 ? "OVERLOAD" : lv > 52 ? "ELEVATED" : "NOMINAL";
      // HEAT — the gauge gates the interference colour (lib/glitch.ts keeps a
      // pure twin of this maths). An indicator, so it tracks under
      // reduced-motion too; globals.css only maps it to static colour.
      document.documentElement.dataset.heat = lv > 74 ? "overload" : lv > 52 ? "elevated" : "nominal";
      if (carrier.current) {
        const c = document.documentElement.dataset.carrier;
        carrier.current.textContent = c ? `${c} · LOCK` : "SCANNING";
      }
      if (flags.current) flags.current.textContent = String(document.querySelectorAll(".ann.pinged").length);
      if (!motion) return; // reduced-motion: gauge tracks scroll, but no ambient churn
      if (capture.current) capture.current.textContent = 12 + ((tick * 7) % 40) + "/min";
      if (bids.current) bids.current.textContent = 300 + ((tick * 13) % 90) + "/s";
      if (uplink.current) uplink.current.textContent = (97 + (Math.sin(tick / 5) + 1)).toFixed(1) + "%";
      if (rec.current) {
        const sec = Math.round(tick * 0.7);
        const p2 = (n: number) => String(n).padStart(2, "0");
        rec.current.textContent = `${p2(Math.floor(sec / 60))}:${p2(sec % 60)}`;
      }
    };
    run();
    if (motion) {
      const iv = setInterval(run, 700);
      return () => {
        clearInterval(iv);
        delete document.documentElement.dataset.heat;
      };
    }
    // Reduced-motion: no polling/animation — repaint the gauge as the reader
    // scrolls (rAF-throttled so we never thrash layout on a fast scroll).
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        run();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
      delete document.documentElement.dataset.heat;
    };
  }, [s.mode]);

  // Panel/sheet: Escape unwinds sheet → panel; a tap on the page toggles chrome
  // or dismisses an open layer. Vertical scroll is the page-turn (no h-swipe).
  const closePanel = useCallback(() => {
    setPanelOpen(false);
    aaRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (sheetOpen) setSheetOpen(false);
      else if (panelOpen) closePanel();
      else closeComments();
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("a,button,.panel,.sheet,.dock,header.bar,.ann,.cmt")) return;
      if (window.getSelection && String(window.getSelection())) return;
      if (panelOpen) return setPanelOpen(false);
      if (sheetOpen) return setSheetOpen(false);
      if (document.documentElement.dataset.comments) return; // a tap picks a passage
      const show = !chromeShown.current;
      setChrome(show);
      if (show && phone()) {
        if (hideTimer.current) clearTimeout(hideTimer.current);
        hideTimer.current = setTimeout(() => {
          if (!panelOpen && !sheetOpen) setChrome(false);
        }, 3200);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [panelOpen, sheetOpen, closePanel, setChrome]);

  // Opening a layer forces the chrome visible and closes the other layer.
  useEffect(() => {
    if (panelOpen || sheetOpen) setChrome(true);
  }, [panelOpen, sheetOpen, setChrome]);

  // Scrubber seek (dock): tap/drag to move through the chapter.
  useEffect(() => {
    const el = scrubRef.current;
    if (!el) return;
    let seeking = false;
    const seek = (clientX: number) => {
      const r = el.getBoundingClientRect();
      const frac = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      window.scrollTo(0, frac * (document.documentElement.scrollHeight - window.innerHeight));
    };
    const down = (e: PointerEvent) => {
      seeking = true;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      seek(e.clientX);
    };
    const move = (e: PointerEvent) => seeking && seek(e.clientX);
    const up = () => (seeking = false);
    const key = (e: KeyboardEvent) => {
      const step = (document.documentElement.scrollHeight - window.innerHeight) * 0.06;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        window.scrollTo(0, window.scrollY + step);
        e.preventDefault();
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        window.scrollTo(0, window.scrollY - step);
        e.preventDefault();
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("keydown", key);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("keydown", key);
    };
  }, []);

  // Caught spam, blacked out, drifts by in the ticker (shown on wide screens only).
  useEffect(() => {
    if (s.mode !== "immersive" || !window.matchMedia("(min-width:1100px)").matches) return;
    let on = true;
    fetch("/api/ads")
      .then((r) => (r.ok ? r.json() : null))
      .then((r) => on && Array.isArray(r?.scraps) && setScraps(r.scraps))
      .catch(() => {});
    return () => {
      on = false;
    };
  }, [s.mode]);

  const toggleMode = () => apply({ mode: s.mode === "immersive" ? "faraday" : "immersive" });

  const doResume = () => {
    const r = resumeRef.current;
    resumeRef.current = null;
    setResume(null);
    if (r == null) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: r * h, behavior: "smooth" });
  };
  const startOver = () => {
    resumeRef.current = null;
    setResume(null);
    try {
      const map = JSON.parse(localStorage.getItem(POS) || "{}");
      delete map[slug];
      localStorage.setItem(POS, JSON.stringify(map));
    } catch {}
    window.scrollTo({ top: 0 });
  };

  const modeLabel = s.mode === "immersive" ? "Immersive" : "Faraday";
  const chNo = chapters.find((c) => c.slug === slug)?.order;

  return (
    <>
      <div className="boot" id="boot" role="status" aria-label="Decoding register" data-boot="pre" ref={bootRef}>
        <div className="bits" ref={bitsRef}>{bootBits}</div>
        <div className="glyph" ref={glyphRef}>{bootInitial}</div>
        <div className="cap">decoding register · {bootBits} → {bootInitial}</div>
      </div>

      <div className="progress" ref={progressRef} aria-hidden />
      <div className="scan" aria-hidden />

      <header className="bar">
        <span className="wordmark">
          <span className="dot" />
          <span className="sys">MINDFRAME</span><span className="num">&nbsp;· rdr#01000001</span>
        </span>
        <div className="ctl-group" role="group" aria-label="Reader controls">
          <button
            className="ctl"
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
            aria-label="Contents"
            onClick={() => setSheetOpen((o) => !o)}
          >
            <span className="ico">☰</span>
          </button>
          <button
            ref={aaRef}
            className="ctl aa"
            aria-expanded={panelOpen}
            aria-label="Reading settings"
            onClick={() => setPanelOpen((o) => !o)}
          >
            Aa
          </button>
          <button
            className="ctl mode"
            aria-pressed={s.mode === "immersive"}
            aria-label="Toggle Faraday or Immersive mode"
            onClick={toggleMode}
          >
            <span className="ico">◎</span>
            <span className="state">{modeLabel}</span>
          </button>
          <button className="ctl" aria-pressed={commentsOpen} aria-label="Comments" title="Comments" onClick={() => toggleComments()}>
            <span className="ico">{BUBBLE}</span>
          </button>
        </div>
      </header>

      {panelOpen && (
        <div className="panel" role="dialog" aria-label="Reading settings" tabIndex={-1}>
          <h3>Theme</h3>
          <div className="row">
            {THEME_MODES.map((t) => (
              <button key={t.v} className="seg" aria-pressed={s.themeMode === t.v} onClick={() => apply({ themeMode: t.v })}>
                {t.label}
              </button>
            ))}
          </div>

          <h3>Palette</h3>
          <p className="hint">includes colour-blind-safe sets · default is neutral</p>
          <div className="row pals">
            {PALETTES.map((p) => (
              <button key={p.v} className="seg pal" aria-pressed={s.palette === p.v} onClick={() => apply({ palette: p.v })}>
                <span className="nm">{p.label}</span>
                <span className="dots">
                  <i style={{ background: p.a }} />
                  <i style={{ background: p.b }} />
                </span>
              </button>
            ))}
          </div>

          <h3>Text size</h3>
          <div className="row">
            <button className="seg" aria-label="Smaller text" onClick={() => apply({ fs: Math.max(FS_MIN, +(s.fs - FS_STEP).toFixed(2)) })}>
              A−
            </button>
            <button className="seg" aria-label="Bigger text" onClick={() => apply({ fs: Math.min(FS_MAX, +(s.fs + FS_STEP).toFixed(2)) })}>
              A+
            </button>
          </div>

          <h3>Line spacing</h3>
          <div className="row">
            {LINE_HEIGHTS.map((l) => (
              <button key={l.v} className="seg" aria-pressed={s.lh === l.v} onClick={() => apply({ lh: l.v })}>
                {l.label}
              </button>
            ))}
          </div>

          <h3>Font</h3>
          <div className="row">
            {FONTS.map((f) => (
              <button key={f.v} className="seg" aria-pressed={s.font === f.v} onClick={() => apply({ font: f.v })}>
                {f.label}
              </button>
            ))}
          </div>

          <h3>Width</h3>
          <div className="row">
            {WIDTHS.map((w) => (
              <button key={w.v} className="seg" aria-pressed={s.width === w.v} onClick={() => apply({ width: w.v })}>
                {w.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TELEMETRY HUD — Immersive (CSS hides it in Faraday). pointer-events off. */}
      <div className="hud" aria-hidden>
        <div className="frame" />
        <i className="reg tl" /><i className="reg tr" /><i className="reg bl" /><i className="reg br" />
        <div className="readout tl">
          <span className="ln"><span className="d" /><span className="k">SUBJECT</span> <span className="v">M. — rdr#01000001</span>{chNo != null && <> · <span className="k">CH</span> <span className="v">{String(chNo).padStart(2, "0")}</span></>}</span>
          <span className="ln"><span className="k">UPLINK</span> <span className="v" ref={uplink}>98.2%</span> · <span className="k">CAPTURE</span> <span className="v" ref={capture}>—</span></span>
        </div>
        <div className="readout bl">
          <span className="ln"><span className="k">AD BIDS</span> <span className="v" ref={bids}>317/s</span></span>
          <span className="ln extra"><span className="k">PROVIDER</span> <span className="v">insura49</span> · <span className="k">FLAGS</span> <span className="v" ref={flags}>0</span></span>
          <span className="ln"><span className="k">REC ●</span> <span className="v" ref={rec}>00:00</span> · <span className="k">CARRIER λ</span> <span className="v" ref={carrier}>SCANNING</span></span>
        </div>
        <div className="ticker">
          <div className="track">
            {[0, 1].map((pass) =>
              [...THOUGHTS, ...scraps].map((t, i) => (
                <span key={`${pass}-${i}`} className={HOT.test(t) ? "hot" : undefined}>
                  {t}
                </span>
              )),
            )}
          </div>
        </div>
      </div>

      {/* COGNITIVE LOAD — the one telemetry instrument kept at every width. A
          peripheral gauge in the gutter on desktop; a compact strip docked into
          the top chrome band on tablet/phone (all in CSS). A sibling of the HUD
          so it can paint above the bar when it docks; still aria-hidden telemetry
          theatre. The refs below drive it from the scroll effect — unchanged. */}
      <div className="gauge" aria-hidden>
        <div className="lbl">Cognitive Load</div>
        <div className="bar"><span className="fill" ref={loadFill} /></div>
        <div className="pct"><span ref={loadPct}>34</span>% · <b ref={loadState}>NOMINAL</b></div>
      </div>

      {/* BOTTOM DOCK — phone thumb-zone controls (CSS shows it <640px). */}
      <nav className="dock" aria-label="Reader navigation">
        <div className="scrub" ref={scrubRef} role="progressbar" aria-label="Reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} tabIndex={0}>
          <span className="fill" ref={scrubFillRef} />
        </div>
        <div className="row2">
          <button aria-haspopup="dialog" aria-expanded={sheetOpen} onClick={() => setSheetOpen((o) => !o)}>
            <span className="ico">☰</span>
            <span className="lbl">Contents</span>
          </button>
          {prev ? (
            <Link href={`/read/${prev.slug}`} className="dock-link">
              <span className="ico">‹</span>
              <span className="lbl">Prev</span>
            </Link>
          ) : (
            <Link href="/" className="dock-link">
              <span className="ico">‹</span>
              <span className="lbl">Cover</span>
            </Link>
          )}
          {next ? (
            <Link href={`/read/${next.slug}`} className="dock-link">
              <span className="ico">›</span>
              <span className="lbl">Next</span>
            </Link>
          ) : (
            <button disabled aria-label="No next chapter">
              <span className="ico">›</span>
              <span className="lbl">End</span>
            </button>
          )}
          <button aria-expanded={panelOpen} onClick={() => setPanelOpen((o) => !o)}>
            <span className="ico aa">Aa</span>
            <span className="lbl">Reading</span>
          </button>
          <button className="mode" aria-pressed={s.mode === "immersive"} onClick={toggleMode}>
            <span className="ico">◎</span>
            <span className="lbl">{modeLabel}</span>
          </button>
          <button aria-pressed={commentsOpen} onClick={() => toggleComments()}>
            <span className="ico">{BUBBLE}</span>
            <span className="lbl">Comments</span>
          </button>
        </div>
      </nav>

      {/* CONTENTS SHEET — chapter hub + Home (bottom sheet / popover). */}
      {sheetOpen && (
        <div className="sheet open" role="dialog" aria-modal="true" aria-label="Contents">
          <div className="scrim" onClick={() => setSheetOpen(false)} />
          <div className="card">
            <div className="grab" />
            <h3>Contents</h3>
            <ul className="chaps">
              <li>
                <Link className="home" href="/" onClick={() => setSheetOpen(false)}>
                  <span className="n">↑</span>
                  <span className="t">Cover · all chapters</span>
                  <span className="meta">home</span>
                </Link>
              </li>
              {chapters.map((c) => {
                const here = c.slug === slug;
                return (
                  <li key={c.slug}>
                    <Link
                      href={`/read/${c.slug}`}
                      aria-current={here ? "true" : undefined}
                      ref={here ? tocHereRef : undefined}
                      onClick={() => setSheetOpen(false)}
                    >
                      <span className="n">{String(c.order).padStart(2, "0")}</span>
                      <span className="t">{c.title}</span>
                      <span className="meta">{here ? "reading" : ""}</span>
                    </Link>
                  </li>
                );
              })}
              {[["/board", "Discussion"], ["/credits", "Credits"]].map(([href, label]) => (
                <li key={href}>
                  <Link className="home" href={href} onClick={() => setSheetOpen(false)}>
                    <span className="n">·</span>
                    <span className="t">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {resume != null && (
        <div className="resume" role="region" aria-label="Resume reading">
          <button className="go" onClick={doResume}>
            Resume {Math.round(resume * 100)}%
          </button>
          <button onClick={startOver}>Start over</button>
        </div>
      )}
    </>
  );
}
