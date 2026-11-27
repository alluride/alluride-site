"use client";

import Link from "next/link";
import { useEffect } from "react";

// Friendly message when something breaks unexpectedly on a page.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="bg-lavender">
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Something went wrong</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight">We hit a pothole</h1>
        <p className="mt-4 text-lg text-muted">This page didn&apos;t load properly. Please try again in a moment.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="rounded-full bg-lime px-6 py-3 font-bold text-navy hover:brightness-95">
            Try again
          </button>
          <Link href="/" className="rounded-full border-2 border-navy px-6 py-3 font-bold hover:bg-navy hover:text-white">Go home</Link>
        </div>
      </div>
    </div>
  );
}
