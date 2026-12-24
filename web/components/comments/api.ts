"use client";
import { useCallback, useEffect, useState } from "react";
import type { PublicComment } from "@/lib/comments/shared";

export async function call<T = { ok: true }>(url: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      ...(body !== undefined && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error("No connection. Try again in a moment.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error ?? "Something went wrong. Try again in a moment.");
  return data as T;
}
export const says = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");

/** The private tokens that let this browser edit or delete its own comments. */
const MINE = "overload:mine";
const readMine = (): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(MINE) || "{}");
  } catch {
    return {};
  }
};
export const tokenFor = (id: string): string | undefined => readMine()[id];
export function keepToken(id: string, token: string) {
  try {
    localStorage.setItem(MINE, JSON.stringify({ ...readMine(), [id]: token }));
  } catch {}
}

/** Tells the site that an address was confirmed from this browser. Made when an address is first given. */
const READER = "overload:reader";
export function readerSecret(make: boolean): string | undefined {
  try {
    let s = localStorage.getItem(READER);
    if (!s && make) localStorage.setItem(READER, (s = crypto.randomUUID()));
    return s ?? undefined;
  } catch {
    return undefined;
  }
}

export type Store = {
  comments: PublicComment[] | null;
  author: boolean;
  error: string | null;
  reload: () => Promise<void>;
};

export function useComments(page: string, enabled = true): Store {
  const [state, setState] = useState<Omit<Store, "reload">>({ comments: null, author: false, error: null });
  const reload = useCallback(async () => {
    try {
      const r = await call<{ comments: PublicComment[]; author: boolean }>(`/api/comments?page=${encodeURIComponent(page)}`);
      setState({ ...r, error: null });
    } catch (e) {
      setState((s) => ({ ...s, error: says(e) }));
    }
  }, [page]);
  useEffect(() => {
    // The state is only set once the request answers.
    if (enabled) void reload();
  }, [enabled, reload]);
  return { ...state, reload };
}
