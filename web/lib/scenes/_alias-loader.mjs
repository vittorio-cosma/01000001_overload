// SCENE PLATES - test-only loader entry.
//
// Registers the "@/" resolve hook before any test module loads. Used as:
//   node --import ./lib/scenes/_alias-loader.mjs --test lib/scenes/scenes.test.mjs
import { register } from "node:module";

register("./_alias-hooks.mjs", import.meta.url);
