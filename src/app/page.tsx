import Image from "next/image";
import Link from "next/link";
import { AlluHelmet } from "@/components/AlluHelmet";
import { JobCard } from "@/components/JobCard";
import { CategoryOptions } from "@/components/CategoryOptions";
import { GROUPS } from "@/lib/job-categories";
import { LogoBanner } from "@/components/LogoBanner";
import { getBanner } from "@/lib/banner";
import { ARTICLES } from "@/lib/resources";
import { getCompanies } from "@/lib/companies";
import { CompanyLogo } from "@/components/CompanyLogo";
import { LogoMark } from "@/components/Logo";
import {
  ArrowRightIcon,
  BoxIcon,
  ClipboardIcon,
  DollarIcon,
  MegaphoneIcon,
  PenIcon,
  PinIcon,
  SearchIcon,
  TagIcon,
  TruckIcon,
  UsersIcon,
  WrenchIcon,
} from "@/components/Icons";
import { getLiveJobs } from "@/lib/jobs";
import { sortJobs } from "@/lib/sample-jobs";

// Home page tiles: the 9 job groups (each opens its "jobs by role" page)
const categories = [
  { name: GROUPS.technician, slug: "technician", Icon: WrenchIcon },
  { name: GROUPS["service-advisor"], slug: "service-advisor", Icon: ClipboardIcon },
  { name: GROUPS["parts-accessories"], slug: "parts-accessories", Icon: BoxIcon },
  { name: GROUPS["dealership-sales"], slug: "dealership-sales", Icon: TagIcon },
  { name: GROUPS["dealer-management"], slug: "dealer-management", Icon: UsersIcon },
  { name: GROUPS.finance, slug: "finance", Icon: DollarIcon },
  { name: GROUPS["engineering-design"], slug: "engineering-design", Icon: PenIcon },
  { name: GROUPS["marketing-brand"], slug: "marketing-brand", Icon: MegaphoneIcon },
  { name: GROUPS.operations, slug: "operations", Icon: TruckIcon },
];

const popularSearches = ["Technician", "Service advisor", "Parts counter", "Remote"];

const employerTypes = [
  "Dealerships",
  "OEM brands",
  "Aftermarket & parts",
  "Riding gear & apparel",
  "Race teams",
  "Rentals & tours",
];

const locations = [
  "Remote", "Arizona", "California", "Colorado", "Florida", "Georgia", "Michigan", "Minnesota",
  "New York", "Ohio", "Oregon", "Texas", "Wisconsin",
];

const guides = ARTICLES.slice(0, 3);

const toSlug = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`text-xs font-bold uppercase tracking-[0.14em] ${light ? "text-lime" : "text-violet-ink"}`}>
      {children}
    </p>
  );
}

export default async function Home() {
  const [latestJobs, banner, companies] = await Promise.all([
    getLiveJobs().then((jobs) => sortJobs(jobs).slice(0, 6)),
    getBanner(),
    getCompanies(),
  ]);
  const hiringCompanies = companies.filter((c) => c.openRoles > 0).slice(0, 8);
  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-navy text-white">
        <div className="relative h-[46vh] min-h-[280px] sm:h-[60vh] lg:absolute lg:inset-0 lg:h-auto">
          <Image
            src="/images/hero.jpg"
            alt="A side-by-side on a desert trail, a road racer leaning into a corner, and a motocross rider in mid-air"
            fill
            preload
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-navy/30 to-navy lg:bg-gradient-to-b lg:from-navy/10 lg:via-navy/40 lg:to-navy" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:flex lg:min-h-[720px] lg:flex-col lg:justify-end lg:px-8 lg:pb-16">
          <div className="-mt-20 lg:mt-0 lg:ml-auto lg:max-w-md lg:pb-10">
            <h1>
              <span className="block text-sm font-bold uppercase tracking-[0.14em] text-lime">
                Motorcycle &amp; powersports jobs
              </span>{" "}
              <span className="mt-2 block font-display text-5xl uppercase leading-[0.95] sm:text-6xl">
                The ultimate ride starts here
              </span>
            </h1>
            <p className="mt-4 text-lg text-white/90">
              Off-road, on-track, all-adventure. Your journey begins now.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/jobs" className="rounded-full bg-lime px-6 py-3 font-bold text-navy hover:brightness-95">
                Find jobs
              </Link>
              <Link
                href="/post-a-job"
                className="rounded-full border-2 border-white px-6 py-3 font-bold text-white hover:bg-white hover:text-navy"
              >
                Post a job
              </Link>
            </div>
          </div>

          {/* Job search */}
          <form
            action="/jobs"
            method="get"
            role="search"
            aria-label="Search jobs"
            className="mt-10 grid gap-2 rounded-3xl bg-white p-2 text-navy shadow-2xl ring-4 ring-white/20 sm:grid-cols-2 lg:mt-0 lg:max-w-3xl lg:grid-cols-[1.2fr_1.2fr_1fr_auto] lg:rounded-full"
          >
            <label className="flex items-center gap-2 rounded-full px-4 py-3">
              <SearchIcon className="h-4 w-4 shrink-0 text-violet-ink" />
              <span className="sr-only">Job title, skill or brand</span>
              <input name="q" type="search" placeholder="Job title, skill or brand" className="w-full bg-transparent outline-none placeholder:text-muted" />
            </label>
            <label className="flex items-center gap-2 rounded-full px-4 py-3">
              <PinIcon className="h-4 w-4 shrink-0 text-violet-ink" />
              <span className="sr-only">City, state or remote</span>
              <input name="location" type="text" placeholder="City, state or remote" className="w-full bg-transparent outline-none placeholder:text-muted" />
            </label>
            <label className="flex items-center rounded-full px-4 py-3">
              <span className="sr-only">Category</span>
              <select name="category" className="w-full bg-transparent outline-none" defaultValue="">
                <option value="">All categories</option>
                <CategoryOptions withGroupChoices />
              </select>
            </label>
            <button type="submit" className="rounded-full bg-navy px-6 py-3 font-bold text-lime hover:bg-navy/90 sm:col-span-2 lg:col-span-1">
              Search jobs
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-white/80">Popular:</span>
            {popularSearches.map((p) => (
              <Link
                key={p}
                href={`/jobs?q=${encodeURIComponent(p)}`}
                className="rounded-full border border-white/40 px-4 py-2 hover:border-lime hover:text-lime"
              >
                {p}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* LOGO BANNER: "Trusted by" (real partners) or "Jobs from" (companies with live jobs).
          Until there are enough logos, show the employer-type chips instead. */}
      {banner.kind !== "none" ? (
        <LogoBanner heading={banner.heading} logos={banner.logos} />
      ) : (
      <section aria-labelledby="industry-heading" className="border-t border-white/10 bg-navy py-10 text-white">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 id="industry-heading" className="text-xs font-bold uppercase tracking-[0.14em] text-white/80">
            Built for every corner of the powersports industry
          </h2>
          <ul className="mt-6 flex flex-wrap justify-center gap-3">
            {employerTypes.map((t) => (
              <li key={t} className="rounded-full bg-white/10 px-5 py-2.5 font-heading font-bold text-lime">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>
      )}

      {/* BANNER */}
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 overflow-hidden rounded-[2rem] bg-navy px-6 py-10 text-white sm:px-10 lg:grid-cols-[1fr_1.1fr] lg:py-12">
          <LogoMark className="pointer-events-none absolute -bottom-10 -left-6 h-64 w-64 text-white/5" />
          <div className="relative text-center lg:text-left">
            <p className="font-heading text-3xl font-extrabold leading-tight sm:text-5xl">
              <span className="text-lime">Careers</span> for people who live and breathe powersports
            </p>
            <p className="mt-5 text-sm font-bold uppercase tracking-[0.2em] text-white/85">
              Twist the throttle on your career
            </p>
          </div>
          <Image
            src="/images/employers-collage.webp"
            alt="Collage of motorcycle and powersports workers: technicians at work, parts and sales staff in dealership showrooms, a racer in leathers and a designer reviewing a motorcycle drawing"
            width={1152}
            height={864}
            sizes="(min-width: 1024px) 34rem, 100vw"
            className="relative w-full rounded-3xl shadow-xl ring-1 ring-white/10"
          />
        </div>
      </section>

      {/* ROLES HIRING NOW */}
      <section aria-labelledby="roles-heading" className="bg-lavender py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <Eyebrow>Fresh on Alluride</Eyebrow>
              <h2 id="roles-heading" className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">
                Roles hiring right now
              </h2>
            </div>
            <nav aria-label="Filter jobs" className="flex flex-wrap gap-2">
              {[
                ["Latest", "/jobs"],
                ["Remote", "/jobs?location=remote"],
                ["Entry level", "/jobs?level=entry"],
                ["Seasonal", "/jobs?type=seasonal"],
              ].map(([label, href], i) => (
                <Link
                  key={label}
                  href={href}
                  className={`rounded-full border-2 border-navy px-4 py-2 text-sm font-bold ${i === 0 ? "bg-navy text-white" : "bg-white hover:bg-navy hover:text-white"}`}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {latestJobs.map((job) => (
              <JobCard key={job.slug} job={job} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link href="/jobs" className="inline-flex items-center gap-2 rounded-full bg-navy px-7 py-3.5 font-bold text-white hover:bg-navy/90">
              Browse all jobs <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section aria-labelledby="lanes-heading" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>Browse by role</Eyebrow>
              <h2 id="lanes-heading" className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">
                Find your lane in the industry
              </h2>
            </div>
            <Link href="/jobs" className="shrink-0 font-bold underline decoration-violet decoration-2 underline-offset-8 hover:text-violet-ink">
              View all categories →
            </Link>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {categories.map(({ name, slug, Icon }) => (
              <li key={slug}>
                <Link
                  href={`/jobs/role/${slug}`}
                  className="flex h-full flex-col gap-8 rounded-3xl bg-lavender p-5 transition hover:-translate-y-0.5 hover:shadow-md sm:p-6"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-navy text-lime">
                    <Icon />
                  </span>
                  <span className="font-heading text-base font-bold sm:text-lg">{name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* MEET ALLU (Phase 3) */}
      <section aria-labelledby="allu-heading" className="bg-violet py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em]">
              Meet Allu
              <span className="rounded-full bg-navy px-3 py-1 tracking-normal text-lime normal-case">Coming soon</span>
            </p>
            <h2 id="allu-heading" className="mt-3 font-heading text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
              Your job search copilot, on the clock with you
            </h2>
            <p className="mt-5 max-w-lg text-lg">
              Allu learns what you ride, wrench and sell. Then it tailors your resume, drafts cover letters and preps
              you for the shop-floor interview.
            </p>
            <ol className="mt-8 space-y-5">
              {[
                ["Match scores you can trust", "Every listing shows how closely your skills, pay range and location fit."],
                ["Apply with Autofill", "One profile, one tap. Be among the first in line when a role opens."],
                ["Interview prep that fits the job", "Practice service-lane, parts-counter and sales-floor questions with Allu."],
              ].map(([title, body], i) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy font-bold text-lime">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-heading text-lg font-bold">{title}</h3>
                    <p className="text-[15px]">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="#newsletter" className="mt-8 inline-block rounded-full bg-navy px-7 py-3.5 font-bold text-lime hover:bg-navy/90">
              Get early access
            </Link>
          </div>

          <div className="allu-trigger relative mx-auto mt-28 w-full max-w-md">
            {/* Allu peeks over the top of the chat card */}
            <div className="absolute -top-28 left-1/2 z-10 -translate-x-1/2 sm:-top-32">
              <AlluHelmet size={150} label="Allu, the Alluride job search copilot: a cartoon motorcycle helmet" />
            </div>
          <div className="rounded-3xl bg-white p-6 pt-12 shadow-2xl" aria-hidden="true">
            <div className="flex items-center gap-3 border-b border-navy/10 pb-4">
              <AlluHelmet size={44} float={false} />
              <div>
                <p className="font-bold">Allu</p>
                <p className="text-xs text-muted">Job search copilot</p>
              </div>
            </div>
            <p className="ml-auto mt-4 w-fit max-w-[90%] rounded-2xl bg-navy px-4 py-2.5 text-sm text-white">
              Find service advisor jobs near Denver that pay over $55K.
            </p>
            <p className="mt-3 max-w-[90%] rounded-2xl bg-lavender px-4 py-2.5 text-sm">
              Found 4 strong matches. Summit Cycle Works is hiring now at $52K–$68K, and your parts counter
              experience is a great fit. Want me to draft a cover letter?
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
              <span className="rounded-full border-2 border-navy px-4 py-1.5">Draft cover letter</span>
              <span className="rounded-full border-2 border-navy px-4 py-1.5">Prep me for the interview</span>
            </div>
          </div>
          </div>
        </div>
      </section>

      {/* COMPANIES & LOCATIONS */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <Eyebrow>Companies</Eyebrow>
            <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
              Work for the brands and dealers you ride with
            </h2>
            {hiringCompanies.length > 0 ? (
              <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {hiringCompanies.map((c) => (
                  <li key={c.id}>
                    <Link href={`/companies/${c.slug}`} className="flex items-center gap-3 rounded-2xl border border-navy/15 bg-white p-2.5 pr-4 hover:border-navy hover:bg-lavender">
                      <CompanyLogo logoUrl={c.logoUrl} color={c.logoColor} />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{c.name}</span>
                        <span className="block text-sm text-muted">{c.openRoles} open {c.openRoles === 1 ? "role" : "roles"}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-6 text-muted">Companies hiring on Alluride will show here.</p>
            )}
            <Link href="/companies" className="mt-6 inline-block font-bold underline decoration-violet decoration-2 underline-offset-8 hover:text-violet-ink">
              View all companies →
            </Link>
          </div>
          <div>
            <Eyebrow>Jobs by location</Eyebrow>
            <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
              Hiring near you, or anywhere
            </h2>
            <ul className="mt-6 flex flex-wrap gap-2">
              {locations.map((l) => (
                <li key={l}>
                  <Link href={`/jobs/location/${toSlug(l)}`} className="block rounded-full border border-navy/25 bg-white px-4 py-2 text-sm font-medium hover:border-navy hover:bg-lavender">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* EMPLOYERS */}
      <section aria-labelledby="employers-heading" className="bg-lime py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em]">For employers</p>
            <h2 id="employers-heading" className="mt-2 font-heading text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
              Hiring? Reach people who live this industry.
            </h2>
            <p className="mt-4 text-lg">
              Post a role in minutes and get in front of technicians, advisors and sales pros who already speak
              powersports. Every listing also appears in Google&apos;s job search.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/post-a-job" className="rounded-full bg-navy px-7 py-3.5 font-bold text-lime hover:bg-navy/90">
              Post a job
            </Link>
            <Link href="/pricing" className="rounded-full border-2 border-navy px-7 py-3.5 font-bold hover:bg-navy hover:text-lime">
              See pricing
            </Link>
          </div>
        </div>
      </section>

      {/* CAREER RESOURCES */}
      <section aria-labelledby="resources-heading" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>Career resources</Eyebrow>
              <h2 id="resources-heading" className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">
                Ride the career path with confidence
              </h2>
            </div>
            <Link href="/resources" className="shrink-0 font-bold underline decoration-violet decoration-2 underline-offset-8 hover:text-violet-ink">
              View more articles →
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {guides.map((g) => (
              <article key={g.title} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-navy/5">
                <div
                  aria-hidden="true"
                  className={`flex h-44 items-end justify-center overflow-hidden ${g.tone === "navy" ? "bg-navy text-violet" : g.tone === "violet" ? "bg-violet text-navy" : "bg-lime text-violet-ink"}`}
                >
                  <LogoMark className="h-40 w-40 translate-y-6" />
                </div>
                <div className="p-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-violet-ink">{g.tag}</p>
                  <h3 className="mt-2 font-heading text-lg font-bold leading-snug">
                    <Link href={`/resources/${g.slug}`} className="hover:underline">
                      {g.title}
                    </Link>
                  </h3>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section id="newsletter" aria-labelledby="newsletter-heading" className="bg-lavender py-14">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <h2 id="newsletter-heading" className="font-heading text-3xl font-extrabold tracking-tight">
              Get new moto jobs in your inbox
            </h2>
            <p className="mt-2 text-muted">One short email a week with the best new roles in your lane.</p>
          </div>
          {/* TODO Phase 1: connect to the email service (Resend) */}
          <form action="/api/subscribe" method="post" className="flex w-full max-w-md gap-2 rounded-full bg-white p-1.5 shadow-sm">
            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
            <input
              id="newsletter-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@email.com"
              className="min-w-0 flex-1 rounded-full bg-transparent px-4 outline-none placeholder:text-muted"
            />
            <button type="submit" className="rounded-full bg-navy px-6 py-3 font-bold text-lime hover:bg-navy/90">
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
