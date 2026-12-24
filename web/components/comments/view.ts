"use client";
import { useSyncExternalStore } from "react";

/**
 * The comment view's switch. While it is open the page looks like Faraday,
 * whatever mode the reader chose: <html data-comments> holds the chosen mode so
 * closing puts it back, and nothing is saved. Hiding the artwork changes the
 * page's height, so the paragraph being read is held where it is on screen.
 */

const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());
const root = () => document.documentElement;
const isOpen = () => !!root().dataset.comments;

export function useCommentsOpen(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    isOpen,
    () => false,
  );
}

function holdPlace(change: () => void, pressed?: HTMLElement) {
  const marks = [...document.querySelectorAll<HTMLElement>("#main [data-p], nav.pager, .chapter-end")];
  const mark = pressed ?? marks.find((e) => e.offsetParent && e.getBoundingClientRect().bottom > 80);
  if (!mark) return change();
  const H = root();
  const top = mark.getBoundingClientRect().top;
  H.style.overflowAnchor = "none"; // the browser's own correction would double ours
  change();
  // Some artwork reacts a frame or two later, so keep holding for a moment,
  // but let go as soon as the reader scrolls.
  let held = true;
  const letGo = () => (held = false);
  const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  events.forEach((e) => window.addEventListener(e, letGo, { passive: true, once: true }));
  const until = performance.now() + 350;
  const correct = () => {
    const by = held ? mark.getBoundingClientRect().top - top : 0;
    if (Math.abs(by) > 0.5) window.scrollBy({ top: by, behavior: "instant" });
    if (held && performance.now() < until) return requestAnimationFrame(correct);
    H.style.overflowAnchor = "";
    events.forEach((e) => window.removeEventListener(e, letGo));
  };
  correct();
}

/** `pressed`: a button in the text itself, which then stays under the finger. */
export function openComments(pressed?: HTMLElement) {
  if (isOpen()) return;
  holdPlace(() => {
    root().dataset.comments = root().dataset.mode ?? "immersive";
    root().dataset.mode = "faraday";
  }, pressed);
  tell();
}

export function closeComments({ hold = true, pressed }: { hold?: boolean; pressed?: HTMLElement } = {}) {
  if (!isOpen()) return;
  const change = () => {
    root().dataset.mode = root().dataset.comments;
    delete root().dataset.comments;
  };
  if (hold) holdPlace(change, pressed);
  else change();
  tell();
}

export const toggleComments = (pressed?: HTMLElement) => (isOpen() ? closeComments({ pressed }) : openComments(pressed));

/** Set the reader's chosen mode without disturbing an open comment view. */
export function paintMode(mode: string) {
  if (isOpen()) root().dataset.comments = mode;
  else root().dataset.mode = mode;
}
