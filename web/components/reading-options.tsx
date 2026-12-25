import { FONTS, LINE_HEIGHTS, PALETTES, WIDTHS, type Settings } from "@/components/reading-settings";

const THEME_MODES = [
  { v: "system", label: "System" },
  { v: "light", label: "Light" },
  { v: "dark", label: "Dark" },
] as const;
const FS_MIN = 0.92;
const FS_MAX = 1.7;
const FS_STEP = 0.06;

/** Theme, palette, type and width: the same controls in the chapters' Aa panel and on the cover. */
export function ReadingOptions({ s, choose }: { s: Settings; choose: (patch: Partial<Settings>) => void }) {
  return (
    <>
      <h3>Theme</h3>
      <div className="row">
        {THEME_MODES.map((t) => (
          <button type="button" key={t.v} className="seg" aria-pressed={s.themeMode === t.v} onClick={() => choose({ themeMode: t.v })}>
            {t.label}
          </button>
        ))}
      </div>

      <h3>Palette</h3>
      <p className="hint">includes colour-blind-safe sets · default is neutral</p>
      <div className="row pals">
        {PALETTES.map((p) => (
          <button type="button" key={p.v} className="seg pal" aria-pressed={s.palette === p.v} onClick={() => choose({ palette: p.v })}>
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
        <button type="button" className="seg" aria-label="Smaller text" onClick={() => choose({ fs: Math.max(FS_MIN, +(s.fs - FS_STEP).toFixed(2)) })}>
          A−
        </button>
        <button type="button" className="seg" aria-label="Bigger text" onClick={() => choose({ fs: Math.min(FS_MAX, +(s.fs + FS_STEP).toFixed(2)) })}>
          A+
        </button>
      </div>

      <h3>Line spacing</h3>
      <div className="row">
        {LINE_HEIGHTS.map((l) => (
          <button type="button" key={l.v} className="seg" aria-pressed={s.lh === l.v} onClick={() => choose({ lh: l.v })}>
            {l.label}
          </button>
        ))}
      </div>

      <h3>Font</h3>
      <div className="row">
        {FONTS.map((f) => (
          <button type="button" key={f.v} className="seg" aria-pressed={s.font === f.v} onClick={() => choose({ font: f.v })}>
            {f.label}
          </button>
        ))}
      </div>

      <h3>Width</h3>
      <div className="row">
        {WIDTHS.map((w) => (
          <button type="button" key={w.v} className="seg" aria-pressed={s.width === w.v} onClick={() => choose({ width: w.v })}>
            {w.label}
          </button>
        ))}
      </div>
    </>
  );
}
