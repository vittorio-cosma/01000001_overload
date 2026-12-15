// SCENE PLATES - test-only module resolve hook.
//
// Maps the app's "@/..." import alias (tsconfig `paths`) to the web root so the
// engine's pure core (rng, palette, glitch) can be imported directly by
// `node --test`, which does not read tsconfig. Appends ".ts" when the alias
// target carries no extension. Never used by the app: Next resolves "@/" itself.

const WEB = new URL("../../", import.meta.url); // .../web/

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const url = new URL(specifier.slice(2), WEB);
    if (!/\.[cm]?[jt]sx?$/.test(url.pathname)) url.pathname += ".ts";
    return nextResolve(url.href, context);
  }
  return nextResolve(specifier, context);
}
