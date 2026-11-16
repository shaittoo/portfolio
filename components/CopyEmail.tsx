"use client";

import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";

export default function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2400);
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={copy}
        className="focus-ring button-md inline-flex items-center gap-2 rounded-full border border-line px-3 py-2 transition-[background-color,transform] duration-300 ease-out-soft hover:bg-surface active:scale-[0.98]"
      >
        {status === "copied" ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
        Copy email
      </button>
      <span role="status" className="caption-2 text-muted">
        {status === "copied" && "Email copied"}
        {status === "failed" && `Copy failed. The address is ${email}.`}
      </span>
    </span>
  );
}
