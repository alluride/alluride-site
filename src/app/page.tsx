import Image from "next/image";
import Link from "next/link";
import { LogoBanner } from "@/components/LogoBanner";
import { getBanner } from "@/lib/banner";
import { ARTICLES } from "@/lib/resources";
import { ArticleCover } from "@/components/ArticleCover";
import { Megaphone } from "@/components/Megaphone";
import { CompanyLogo } from "@/components/CompanyLogo";
import { PinIcon, SearchIcon } from "@/components/Icons";
import { GROUPS, getJobCategory } from "@/lib/job-categories";
import { getLiveJobs } from "@/lib/jobs";
import { formatLocation, formatPay, sortJobs, type Job } from "@/lib/sample-jobs";

// "Find your lane": 8 of the 9 job groups (each opens its "jobs by role" page); "Browse all roles" shows the rest.
const lanes = [
  { name: GROUPS.technician, slug: "technician" },
  { name: GROUPS["service-advisor"], slug: "service-advisor" },
  { name: GROUPS["parts-accessories"], slug: "parts-accessories" },
  { name: GROUPS["dealership-sales"], slug: "dealership-sales" },
  { name: GROUPS["dealer-management"], slug: "dealer-management" },
  { name: GROUPS.finance, slug: "finance" },
  { name: GROUPS["engineering-design"], slug: "engineering-design" },
  { name: GROUPS["marketing-brand"], slug: "marketing-brand" },
];

const popularSearches = ["Technician", "Service advisor", "Parts counter", "Remote"];

const employerTypes = ["Dealerships", "OEM brands", "Aftermarket & parts", "Riding gear & apparel", "Race teams", "Rentals & tours"];

const guides = ARTICLES.slice(0, 3);

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`text-xs font-extrabold uppercase tracking-[0.2em] ${light ? "text-lime" : "text-violet-ink"}`}>{children}</p>
  );
}

function MoreLink({ href, children, light = false }: { href: string; children: React.ReactNode; light?: boolean }) {
  return (
    <Link
      href={href}
      className={`shrink-0 font-extrabold underline decoration-[3px] underline-offset-8 ${light ? "text-white decoration-lime hover:text-lime" : "decoration-violet hover:text-violet-ink"}`}
    >
      {children}
    </Link>
  );
}

const categoryName = (job: Job) => getJobCategory(job.jobCategory)?.name;

function FeaturedJob({ job }: { job: Job }) {
  const href = `/jobs/${job.slug}`;
  return (
    <article className="relative overflow-hidden rounded-[1.75rem] bg-navy bg-[radial-gradient(600px_300px_at_90%_0%,rgba(140,38,243,0.9),rgba(140,38,243,0)_70%)] p-6 text-white sm:p-9 md:col-span-2 lg:col-span-4">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex min-w-0 gap-5">
          <CompanyLogo logoUrl={job.logoUrl} color={job.logoColor} size="lg" />
          <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-lime px-3 py-1 font-extrabold uppercase tracking-wider text-navy">★ Featured</span>
            {categoryName(job) && <span className="rounded-full border border-white/40 px-3 py-1 font-semibold">{categoryName(job)}</span>}
          </p>
          <h3 className="mt-4 font-display text-4xl uppercase leading-none sm:text-5xl">
            <Link href={href} className="hover:underline">{job.title}</Link>
          </h3>
          <p className="mt-2 text-white/85">
            {job.company} · {job.companyType}
          </p>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-semibold">
            <span>{formatLocation(job)}</span>
            <span>{job.type}</span>
            {job.salary && <span className="text-lime">{formatPay(job)}</span>}
            {job.level && <span>{job.level}</span>}
          </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link href={href} className="rounded-full border-2 border-white px-6 py-3 font-extrabold hover:bg-white hover:text-navy">
            View job
          </Link>
          <Link href={`${href}#apply`} className="rounded-full bg-lime px-6 py-3 font-extrabold text-navy hover:brightness-95">
            Apply now<span className="sr-only">: {job.title} at {job.company}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

function SmallJob({ job }: { job: Job }) {
  const href = `/jobs/${job.slug}`;
  return (
    <article className="flex flex-col gap-2 rounded-[1.75rem] bg-white p-6 ring-1 ring-navy/10">
      <div className="flex items-start justify-between gap-3">
        <CompanyLogo logoUrl={job.logoUrl} color={job.logoColor} />
        {categoryName(job) && (
          <span className="rounded-full bg-lavender px-3 py-1 text-right text-xs font-extrabold text-violet-ink">{categoryName(job)}</span>
        )}
      </div>
      <h3 className="mt-1 font-display text-2xl uppercase leading-[1.05]">
        <Link href={href} className="hover:underline">{job.title}</Link>
      </h3>
      <p className="text-sm text-muted">
        {job.company} · {job.companyType}
      </p>
      <p className="text-sm font-bold">
        {formatLocation(job)}
        {job.salary ? ` · ${formatPay(job)}` : ""}
      </p>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Link href={href} className="rounded-full border-2 border-navy px-4 py-2 text-sm font-extrabold hover:bg-navy hover:text-white">
          View job
        </Link>
        <Link href={`${href}#apply`} className="rounded-full bg-lime px-4 py-2 text-sm font-extrabold text-navy hover:brightness-95">
          Apply now<span className="sr-only">: {job.title} at {job.company}</span>
        </Link>
      </div>
    </article>
  );
}

export default async function Home() {
  const [jobs, banner] = await Promise.all([getLiveJobs().then(sortJobs), getBanner()]);
  const featured = jobs.find((j) => j.featured);
  const latest = jobs.filter((j) => j !== featured).slice(0, 4);

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-navy text-white">
        <Image
          src="/images/hero.webp"
          alt="A Can-Am side-by-side kicking up dirt, a motocross rider in mid-air and a road racer leaning into a corner at sunset"
          fill
          preload
          sizes="100vw"
          className="hero-photo -z-20 object-cover object-[70%_center]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-navy/70 lg:bg-transparent lg:bg-[linear-gradient(90deg,rgba(22,22,22,0.96)_0%,rgba(22,22,22,0.82)_26%,rgba(22,22,22,0.35)_44%,rgba(22,22,22,0)_60%),linear-gradient(0deg,rgba(22,22,22,0.6)_0%,rgba(22,22,22,0)_22%)]"
        />

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:flex lg:min-h-[760px] lg:items-center lg:px-8">
          <div className="max-w-[600px]">
            <h1>
              <span className="block text-sm font-extrabold uppercase tracking-[0.14em] text-lime">
                Motorcycle &amp; powersports jobs
              </span>{" "}
              <span className="mt-4 block font-display text-[64px] uppercase leading-[1.02] [text-shadow:0_6px_30px_rgba(22,22,22,0.5)] sm:text-[88px] lg:text-[112px]">
                The ultimate
                <br />
                <span className="inline-block bg-gradient-to-r from-violet via-violet-soft to-lime bg-clip-text pr-1 align-top text-transparent [text-shadow:none]">
                  ride
                </span>
                <br />
                starts{" "}
                <span className="inline-block bg-gradient-to-r from-lime via-[#e6ffa0] to-violet-soft bg-clip-text pr-1 align-top text-transparent [text-shadow:none]">
                  here.
                </span>
              </span>
            </h1>
            <p className="mt-6 max-w-[560px] text-lg text-white/90 sm:text-xl">
              The #1 job board built for the powersports and motorcycle industry. Technicians, service, parts, sales and
              the brands behind them.
            </p>

            <form
              action="/jobs"
              method="get"
              role="search"
              aria-label="Search jobs"
              className="mt-8 grid gap-2 rounded-2xl bg-white p-2 text-navy shadow-2xl sm:grid-cols-[1fr_1fr_auto]"
            >
              <label className="flex items-center gap-2 px-3 py-3">
                <SearchIcon className="h-4 w-4 shrink-0 text-muted" />
                <span className="sr-only">Job title, skill or brand</span>
                <input name="q" type="search" placeholder="Job title, skill or brand" className="w-full bg-transparent outline-none placeholder:text-muted" />
              </label>
              <label className="flex items-center gap-2 px-3 py-3 sm:border-l sm:border-navy/15">
                <PinIcon className="h-4 w-4 shrink-0 text-muted" />
                <span className="sr-only">City, state or remote</span>
                <input name="location" type="text" placeholder="City, state or remote" className="w-full bg-transparent outline-none placeholder:text-muted" />
              </label>
              <button type="submit" className="rounded-xl bg-violet px-6 py-3 font-extrabold text-white hover:bg-violet-ink">
                Search jobs
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold text-white/80">Popular:</span>
              {popularSearches.map((p) => (
                <Link
                  key={p}
                  href={`/jobs?q=${encodeURIComponent(p)}`}
                  className="rounded-full border border-white/40 px-4 py-1.5 font-semibold hover:border-lime hover:text-lime"
                >
                  {p}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* LOGO BANNER: "Trusted by" (real partners) or "Jobs from" (companies with live jobs).
          Until there are enough logos, show the employer-type chips instead. */}
      {banner.kind !== "none" ? (
        <LogoBanner heading={banner.heading} logos={banner.logos} />
      ) : (
        <section aria-labelledby="industry-heading" className="bg-lime py-8 text-navy">
          <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
            <h2 id="industry-heading" className="text-xs font-extrabold uppercase tracking-[0.2em]">
              Built for every corner of the powersports industry
            </h2>
            <ul className="mt-5 flex flex-wrap justify-center gap-3">
              {employerTypes.map((t) => (
                <li key={t} className="rounded-2xl bg-white px-5 py-3 font-extrabold">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* STATEMENT + COLLAGE */}
      <section aria-labelledby="statement-heading" className="bg-sand">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-6 pt-16 sm:px-6 sm:pt-24 lg:grid-cols-[1.1fr_1fr] lg:px-8">
          <div>
            <h2 id="statement-heading" className="font-display text-5xl uppercase leading-[0.95] sm:text-7xl lg:text-[88px]">
              Careers for people who <span className="text-violet">live</span> and breathe <span className="text-violet">powersports.</span>
            </h2>
            <p className="mt-5 text-sm font-extrabold uppercase tracking-[0.2em]">Twist the throttle on your career</p>
          </div>
          <Image
            src="/images/employers-collage.webp"
            alt="Collage of motorcycle and powersports workers: technicians at work, parts and sales staff in dealership showrooms, a racer in leathers and a designer reviewing a motorcycle drawing"
            width={1152}
            height={864}
            sizes="(min-width: 1024px) 34rem, 100vw"
            className="w-full rounded-[1.75rem] shadow-[0_24px_60px_rgba(22,22,22,0.25)]"
          />
        </div>
      </section>

      {/* ROLES HIRING NOW */}
      <section aria-labelledby="roles-heading" className="bg-sand py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>Fresh on Alluride</Eyebrow>
              <h2 id="roles-heading" className="mt-2 font-display text-5xl uppercase leading-none sm:text-6xl">
                Roles hiring right now
              </h2>
            </div>
            <MoreLink href="/jobs">All motorcycle industry jobs →</MoreLink>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {featured && <FeaturedJob job={featured} />}
            {latest.map((job) => (
              <SmallJob key={job.slug} job={job} />
            ))}
          </div>
        </div>
      </section>

      {/* FIND YOUR LANE */}
      <section aria-labelledby="lanes-heading" className="bg-navy py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow light>Browse by role</Eyebrow>
              <h2 id="lanes-heading" className="mt-2 font-display text-5xl uppercase leading-none sm:text-6xl">
                Find your lane
              </h2>
            </div>
            <MoreLink href="/jobs" light>Browse all roles →</MoreLink>
          </div>
          <ul className="mt-10 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {lanes.map(({ name, slug }) => (
              <li key={slug}>
                <Link
                  href={`/jobs/role/${slug}`}
                  className="flex h-full items-center justify-between gap-3 rounded-[1.4rem] bg-sand p-6 text-navy transition hover:bg-lime"
                >
                  <span className="font-display text-2xl uppercase leading-[1.05]">{name}</span>
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet font-extrabold text-white">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* EMPLOYERS */}
      <section
        aria-labelledby="employers-heading"
        className="bg-violet bg-[radial-gradient(800px_420px_at_100%_100%,rgba(214,38,243,0.7),rgba(214,38,243,0)_70%)] py-16 text-white sm:py-24"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div className="max-w-3xl">
            <Eyebrow light>For employers</Eyebrow>
            <h2 id="employers-heading" className="mt-2 font-display text-5xl uppercase leading-[0.95] sm:text-7xl lg:text-8xl">
              Hiring? Reach people who live this industry.
            </h2>
            <p className="mt-5 max-w-2xl text-lg sm:text-xl">
              Post a role in minutes and get in front of technicians, advisors and sales pros who already speak
              powersports. Every listing shows up in Google&apos;s job search and is ready to be cited by AI tools like
              Claude, ChatGPT and Copilot.
            </p>
          </div>
          <div className="flex flex-col items-start gap-6 lg:items-end">
            <Megaphone className="mb-12 hidden w-[300px] sm:block" />
            <div className="flex flex-wrap gap-3">
              <Link href="/post-a-job" className="rounded-full bg-lime px-7 py-4 font-extrabold text-navy hover:brightness-95">
                Post a job
              </Link>
              <Link href="/for-employers#pricing" className="rounded-full border-2 border-white px-7 py-3.5 font-extrabold hover:bg-white hover:text-violet-ink">
                See pricing
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CAREER RESOURCES */}
      <section aria-labelledby="resources-heading" className="bg-sand py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>Career resources</Eyebrow>
              <h2 id="resources-heading" className="mt-2 font-display text-5xl uppercase leading-none sm:text-6xl">
                Ride the career path with confidence
              </h2>
            </div>
            <MoreLink href="/resources">View more articles →</MoreLink>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {guides.map((g) => (
              <article key={g.title} className="overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-navy/10">
                <ArticleCover slug={g.slug} tone={g.tone} className="h-44" sizes="(min-width: 768px) 33vw, 100vw" />
                <div className="p-6">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-violet-ink">{g.tag}</p>
                  <h3 className="mt-2 text-lg font-extrabold leading-snug">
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
      <section id="newsletter" aria-labelledby="newsletter-heading" className="bg-lime py-14 text-navy">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <h2 id="newsletter-heading" className="font-display text-4xl uppercase leading-none sm:text-5xl">
              Get new moto jobs in your inbox{" "}
              <span aria-hidden="true" className="relative -top-[0.1em] inline-block align-middle text-[1em]">📬</span>
            </h2>
            <p className="mt-2">One short email a week with the best new roles in your lane.</p>
          </div>
          <form action="/api/subscribe" method="post" className="relative flex w-full max-w-md gap-2 rounded-full bg-white p-1.5 shadow-sm">
            {/* Spam trap: hidden from people, often filled in by bots */}
            <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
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
            <button type="submit" className="rounded-full bg-navy px-6 py-3 font-extrabold text-lime hover:bg-navy/90">
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
