"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";

/** "Is this a good lead for you?" (developer guide P29). */
export default function LeadVote({ leadId }: { leadId: string }) {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const [error, setError] = useState("");
  const send = async (v: "up" | "down") => {
    setError("");
    const r = await fetch(`/api/leads/${leadId}/vote`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ vote: v }) }).then((x) => x.json()).catch(() => null);
    if (r?.ok) setVote(v); else setError(r?.error ?? "Could not save it.");
  };
  return (
    <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
      <span>Good lead for you?</span>
      {(["up", "down"] as const).map((v) => (
        <button key={v} type="button" aria-pressed={vote === v} aria-label={v === "up" ? "Good lead" : "Not a good lead"} onClick={() => void send(v)}
          className="inline-flex h-9 w-11 items-center justify-center rounded-lg border" style={vote === v ? { background: "#1b1a18", color: "#fff", borderColor: "#1b1a18" } : { borderColor: "#d8d6d2" }}>
          {v === "up" ? <ThumbsUp size={15} aria-hidden /> : <ThumbsDown size={15} aria-hidden />}
        </button>
      ))}
      {error && <span role="alert" style={{ color: "#b42318" }}>{error}</span>}
    </div>
  );
}
