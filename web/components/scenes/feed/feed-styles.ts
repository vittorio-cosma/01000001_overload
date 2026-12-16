/**
 * FEED PLATES — class-name map.
 *
 * This app routes every *.css through the @tailwindcss/turbopack loader (see
 * next.config.ts), which disables Turbopack's CSS-module scoping. So `feed.css`
 * is emitted as GLOBAL css with its literal class names, and a default import
 * (`import styles from "./feed.css"`) would be an EMPTY object — every styles.X
 * undefined, every element unstyled. That was the long-standing "no board / no
 * grain / no filters" bug: the whole plate rendered without its stylesheet.
 *
 * Fix without touching the app-wide Tailwind pipeline: import the css for its
 * side-effect, and expose a map whose every key resolves to its own name, so
 * `styles.stage === "stage"` matches the global `.stage` rule. The feed's class
 * names are unique (verified no collisions elsewhere in the app).
 *
 * NOTE for promotion: the idiomatic fix is to move Tailwind to @tailwindcss/
 * postcss so real CSS modules work again; until then this keeps the feed styled.
 */
import "./feed.css";

export const styles: Record<string, string> = new Proxy(
  {},
  { get: (_target, key) => (typeof key === "string" ? key : "") },
) as Record<string, string>;
