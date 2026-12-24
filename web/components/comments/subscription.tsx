"use client";
import { useState } from "react";
import { call, says } from "./api";

/** One button, so that a mail scanner opening the link changes nothing. */
export function SubscriptionButton({ label, done, body }: { label: string; done: string; body: Record<string, unknown> }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  if (state === "done") return <p role="status">{done}</p>;
  return (
    <p>
      <button
        type="button"
        className="cmt-primary"
        disabled={state === "busy"}
        onClick={async () => {
          setState("busy");
          setError(null);
          try {
            await call("/api/subscription", "POST", body);
            setState("done");
          } catch (e) {
            setError(says(e));
            setState("idle");
          }
        }}
      >
        {label}
      </button>
      {error && <span className="cmt-error" role="alert"> {error}</span>}
    </p>
  );
}
