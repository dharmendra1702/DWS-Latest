"use client";
import { useState } from "react";

const messages = {
  invalid: "Please enter a valid email address of up to 200 characters.",
  limited: "Too many attempts. Please wait a few minutes and try again.",
  failed: "We couldn't confirm your subscription. Please try again.",
};

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const loading = status === "loading";

  const subscribe = async (e) => {
    e.preventDefault();
    if (loading) return;
    const address = email.trim();
    if (address.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setStatus("invalid");
      return;
    }
    setStatus("loading");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address }),
      });
      if (response.status === 429) return setStatus("limited");
      if (response.status === 400) return setStatus("invalid");
      if (!response.ok || (await response.json())?.ok !== true) return setStatus("failed");
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "done") {
    return <p className="mt-4 text-sm font-medium text-gold-light" role="status">You&apos;re subscribed. Thank you!</p>;
  }

  return (
    <form onSubmit={subscribe} className="mt-4" noValidate>
      <label htmlFor="newsletter-email" className="sr-only">Email address</label>
      <div className="flex items-center border border-line-2 bg-paper p-1 pl-4 focus-within:border-ink focus-within:ring-4 focus-within:ring-gold/15">
        <input
          id="newsletter-email"
          type="email"
          value={email}
          readOnly={loading}
          aria-invalid={status === "invalid"}
          aria-describedby={messages[status] ? "newsletter-error" : undefined}
          onChange={(e) => { setEmail(e.target.value); setStatus("idle"); }}
          placeholder="you@example.com"
          autoComplete="email"
          className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-[#7b7e86]"
        />
        <button
          type="submit"
          disabled={loading}
          aria-label={loading ? "Subscribing" : undefined}
          className="inline-flex h-9 shrink-0 items-center justify-center bg-gold px-4 text-sm font-semibold text-ink transition-colors hover:bg-gold-light disabled:opacity-60"
        >
          {loading ? <span className="spinner" /> : "Join"}
        </button>
      </div>
      {messages[status] && (
        <p id="newsletter-error" className="mt-1.5 text-xs text-gold-light" role="alert">{messages[status]}</p>
      )}
    </form>
  );
}
