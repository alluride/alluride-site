import Link from "next/link";
import { AlluHelmet } from "@/components/AlluHelmet";

export default function NotFound() {
  return (
    <div className="bg-lavender">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center">
        <AlluHelmet size={140} label="Allu, the Alluride helmet, looking around" />
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">Page not found</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">Wrong turn on the trail</h1>
        <p className="mt-4 max-w-xl text-lg text-muted">
          This page doesn&apos;t exist, or the job has been filled. Let&apos;s get you back on track.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/jobs" className="rounded-full bg-lime px-6 py-3 font-bold text-navy hover:brightness-95">Find jobs</Link>
          <Link href="/companies" className="rounded-full border-2 border-navy px-6 py-3 font-bold hover:bg-navy hover:text-white">Browse companies</Link>
          <Link href="/" className="rounded-full px-6 py-3 font-bold underline">Home</Link>
        </div>
      </div>
    </div>
  );
}
