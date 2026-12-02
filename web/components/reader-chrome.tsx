"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Faraday reader chrome (client): the reading-progress hairline, the minimal
 * top bar, the compact readability panel, and the resume affordance.
 *
 * Everything persists in the reader's own browser (localStorage) — no backend,
 * per the plan. Settings live under `faraday`; per-chapter scroll position
 * under `faraday:pos`; the last chapter read under `faraday:last`.
 */

type Settings = { theme: string; font: string; width: string; fs: number; lh: string };

const DEFAULTS: Settings = { theme: "light", font: "serif", width: "normal", fs: 1.18, lh: "1.8" };
const KEY = "faraday";
const POS = "faraday:pos";
const LAST = "faraday:last";

const THEMES = [
  { v: "light", label: "Light", cls: "lt" },
  { v: "sepia", label: "Sepia", cls: "se" },
  { v: "dark", label: "Dark", cls: "dk" },
];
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

export function ReaderChrome({ slug, label }: { slug: string; label: string }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [open, setOpen] = useState(false);
  const [pct, setPct] = useState(0);
  const [resume, setResume] = useState<number | null>(null);
  const resumeRef = useRef<number | null>(null);
  const ticking = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const aaRef = useRef<HTMLButtonElement>(null);

  // Hydrate settings + resume position from storage (client only).
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
      const saved = { ...DEFAULTS, ...raw };
      saved.fs = Number(saved.fs) || DEFAULTS.fs;
      // With no saved theme, the boot script may have chosen one from the OS
      // colour scheme — read it back so the panel highlights the real theme.
      if (!raw.theme) saved.theme = document.documentElement.dataset.theme || DEFAULTS.theme;
      setSettings(saved);
    } catch {}
    try {
      const map = JSON.parse(localStorage.getItem(POS) || "{}");
      const r = Number(map[slug]);
      if (r > 0.02 && r < 0.985) {
        resumeRef.current = r;
        setResume(r);
      }
    } catch {}
  }, [slug]);

  const apply = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      const H = document.documentElement;
      H.dataset.theme = next.theme;
      H.dataset.font = next.font;
      H.dataset.width = next.width;
      H.style.setProperty("--fs", next.fs.toFixed(2) + "rem");
      H.style.setProperty("--lh", next.lh);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const closePanel = useCallback(() => {
    setOpen(false);
    aaRef.current?.focus();
  }, []);

  // Scroll → progress hairline + persisted position.
  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
        setPct(Math.round(ratio * 100));
        if (resumeRef.current != null && ratio >= resumeRef.current - 0.001) {
          resumeRef.current = null;
          setResume(null);
        }
        try {
          const map = JSON.parse(localStorage.getItem(POS) || "{}");
          map[slug] = ratio;
          localStorage.setItem(POS, JSON.stringify(map));
          localStorage.setItem(LAST, JSON.stringify({ slug, label }));
        } catch {}
        ticking.current = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug, label]);

  // Panel: focus on open, close on Escape or a tap/click outside.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePanel();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || aaRef.current?.contains(t)) return;
      closePanel();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, closePanel]);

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

  return (
    <>
      <div className="progress" style={{ width: pct + "%" }} aria-hidden />

      <header className="bar">
        <Link className="link" href="/" aria-label="Back to cover">
          {label}
        </Link>
        <div className="ctl-group">
          <span className="pct" aria-hidden>
            {pct}%
          </span>
          <button
            ref={aaRef}
            className="ctl aa"
            aria-expanded={open}
            aria-label="Reading settings"
            onClick={() => setOpen((o) => !o)}
          >
            Aa
          </button>
          <button
            className="ctl"
            disabled
            aria-label="Immersive mode (coming soon)"
            title="Immersive mode — coming soon"
          >
            ⊚
          </button>
        </div>
      </header>

      {open && (
        <div
          className="panel"
          role="dialog"
          aria-label="Reading settings"
          ref={panelRef}
          tabIndex={-1}
        >
          <h3>Theme</h3>
          <div className="row">
            {THEMES.map((t) => (
              <button
                key={t.v}
                className={`seg swatch ${t.cls}`}
                aria-pressed={settings.theme === t.v}
                onClick={() => apply({ theme: t.v })}
              >
                {t.label}
              </button>
            ))}
          </div>

          <h3>Text size</h3>
          <div className="row">
            <button
              className="seg"
              aria-label="Smaller text"
              onClick={() => apply({ fs: Math.max(FS_MIN, +(settings.fs - FS_STEP).toFixed(2)) })}
            >
              A−
            </button>
            <button
              className="seg"
              aria-label="Bigger text"
              onClick={() => apply({ fs: Math.min(FS_MAX, +(settings.fs + FS_STEP).toFixed(2)) })}
            >
              A+
            </button>
          </div>

          <h3>Line spacing</h3>
          <div className="row">
            {LINE_HEIGHTS.map((l) => (
              <button
                key={l.v}
                className="seg"
                aria-pressed={settings.lh === l.v}
                onClick={() => apply({ lh: l.v })}
              >
                {l.label}
              </button>
            ))}
          </div>

          <h3>Font</h3>
          <div className="row">
            {FONTS.map((f) => (
              <button
                key={f.v}
                className="seg"
                aria-pressed={settings.font === f.v}
                onClick={() => apply({ font: f.v })}
              >
                {f.label}
              </button>
            ))}
          </div>

          <h3>Width</h3>
          <div className="row">
            {WIDTHS.map((w) => (
              <button
                key={w.v}
                className="seg"
                aria-pressed={settings.width === w.v}
                onClick={() => apply({ width: w.v })}
              >
                {w.label}
              </button>
            ))}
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
