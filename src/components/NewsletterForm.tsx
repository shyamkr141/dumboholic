"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus("done");
        setMessage(data.message);
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.error || "Failed to subscribe.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto">
      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email for 10% off"
          className="flex-1 h-12 px-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-neutral-400 text-sm outline-none focus:border-amber-400"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="h-12 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#0D1117] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors shrink-0 cursor-pointer"
        >
          {status === "loading" ? "Joining..." : "Subscribe"}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
      {status === "done" && (
        <p className="mt-3 text-xs text-emerald-400 inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" />
          {message}
        </p>
      )}
      {status === "error" && <p className="mt-3 text-xs text-rose-400">{message}</p>}
    </form>
  );
}
