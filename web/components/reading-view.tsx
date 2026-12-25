"use client";
import { useEffect, useRef, useState } from "react";
import { ReadingOptions } from "@/components/reading-options";
import { DEFAULTS, PALETTES, loadSettings, paintSettings, saveSettings, syncThemeColor, systemTheme, type Settings } from "@/components/reading-settings";

const MODES = [
  { v: "immersive", label: "Immersive", note: "Pictures and effects" },
  { v: "faraday", label: "Faraday", note: "Only the text" },
] as const;
/** The cover's reading controls: the page itself is the preview. */
export function ReadingView() {
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [open, setOpen] = useState(false);
  const card = useRef<HTMLElement>(null);
  const options = useRef<HTMLDivElement>(null);
  const toggled = useRef(false);

  // Opening: the next Tab lands on the first option. Closing: the shorter card
  // stays on screen, which on a phone it otherwise would not.
  useEffect(() => {
    if (!toggled.current) return;
    if (open) options.current?.focus({ preventScroll: true });
    else card.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  useEffect(() => {
    const saved = loadSettings();
    // Storage can only be read after mount, as in the reader chrome.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setS(saved);
    paintSettings(saved);
  }, []);

  useEffect(() => {
    if (s.themeMode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => {
      document.documentElement.dataset.theme = systemTheme();
      syncThemeColor();
    };
    mq.addEventListener("change", follow);
    return () => mq.removeEventListener("change", follow);
  }, [s.themeMode]);

  const choose = (patch: Partial<Settings>) => {
    const next = { ...loadSettings(s), ...patch };
    setS(next);
    paintSettings(next);
    saveSettings(next);
  };

  return (
    <section ref={card} className="view" aria-label="Reading view" data-view>
      <h2>Reading view</h2>
      <div className="pair">
        {MODES.map((m) => (
          <button key={m.v} type="button" className="seg" aria-pressed={s.mode === m.v} onClick={() => choose({ mode: m.v })}>
            {m.label}
            <small>{m.note}</small>
          </button>
        ))}
      </div>
      {open ? (
        <div ref={options} className="options" role="group" aria-label="More options" tabIndex={-1}>
          <ReadingOptions s={s} choose={choose} />
        </div>
      ) : (
        <>
          <h2>
            Colours <span>{PALETTES.find((p) => p.v === s.palette)?.label}</span>
          </h2>
          <div className="inks">
            {PALETTES.map((p) => (
              <button key={p.v} type="button" aria-label={p.label} title={p.label} aria-pressed={s.palette === p.v} onClick={() => choose({ palette: p.v })}>
                <i style={{ background: `linear-gradient(90deg,${p.a} 50%,${p.b} 50%)` }} />
              </button>
            ))}
          </div>
        </>
      )}
      <button type="button" className="unfold" aria-expanded={open} onClick={() => {
          toggled.current = true;
          setOpen(!open);
        }}
      >
        {open ? "Fewer options" : "More options"}
      </button>
    </section>
  );
}
