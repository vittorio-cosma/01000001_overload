import Link from "next/link";

/**
 * 404 — the test card. The decoded A's brand surface (01000001 → A): colour
 * bars built from the interference layer's six neon stabs around the big
 * glyph, in the broadcast register. Styles live in globals.css (.testcard).
 */

export const metadata = { title: "Signal not found" };

const STABS = ["#ff0033", "#f0a030", "#64f0c8", "#12c8c8", "#4656e8", "#e6287d"];

export default function NotFound() {
  return (
    <main className="testcard">
      <div className="bars" aria-hidden>
        {STABS.map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
      </div>
      <div>
        <div className="bits">01000001</div>
        <div className="a">A</div>
        <div className="cap">CH 404 · SIGNAL NOT FOUND</div>
      </div>
      <p className="line">This register does not decode. Please stand by, or retune.</p>
      <Link className="begin" href="/">
        Retune to cover
      </Link>
      <div className="bars flip" aria-hidden>
        {STABS.map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
      </div>
    </main>
  );
}
