import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AlluHelmet } from "@/components/AlluHelmet";
import { ContentPage } from "@/components/ContentPage";
import { FOUNDER, SITE_SUMMARY } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Alluride",
  description:
    "Alluride is the job board built for the powersports and motorcycle industry, connecting skilled people with dealerships, manufacturers and aftermarket brands.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <ContentPage
      eyebrow="About"
      title="Built for the people who keep the industry rolling"
      intro={SITE_SUMMARY[0]}
    >
      <div className="prose-a">
        <p>{SITE_SUMMARY[1]}</p>
        <p><strong>{SITE_SUMMARY[2]}</strong></p>

        <h2>Why Alluride exists</h2>
        <p>
          The powersports world runs on people who know the difference between a valve adjustment and a carb sync, who
          can talk a first-time rider through the right helmet, or who can keep a busy service lane moving on a Saturday
          in spring. Those people are hard to find on general job sites, where a motorcycle technician job sits next to
          thousands of unrelated listings.
        </p>
        <p>
          Alluride puts the whole industry in one place: jobs at dealerships, OEM brands, parts and accessories companies,
          riding gear makers, distributors, retailers and race tracks, from the service bay to the design studio.
        </p>

      </div>

      {/* Founder banner: big photo fading into near-black, name in Anton (modeled on Eric's reference) */}
      <section aria-labelledby="founder" className="relative mt-12 overflow-hidden rounded-3xl bg-navy text-white">
        <div className="relative h-80 sm:absolute sm:inset-y-0 sm:right-0 sm:h-auto sm:w-3/5">
          <Image
            src="/images/eric-forbes-portrait.webp"
            alt="Eric Lawton Forbes, founder of Alluride"
            fill
            sizes="(min-width: 640px) 460px, 100vw"
            className="object-cover object-[50%_25%]"
          />
          {/* Fades the photo into the dark band: downward on phones, leftward on larger screens */}
          <div className="absolute inset-0 sm:-left-1 bg-gradient-to-t from-navy from-5% via-navy/40 via-25% to-transparent to-60% sm:bg-gradient-to-r sm:from-navy sm:via-navy/40 sm:via-30% sm:to-transparent" />
        </div>
        <div className="relative px-6 pb-8 sm:flex sm:min-h-96 sm:max-w-[60%] sm:flex-col sm:justify-end sm:px-10 sm:pb-10">
          <h2 id="founder" className="text-sm font-extrabold uppercase tracking-[0.2em] text-lime">
            Meet the founder
          </h2>
          <p className="mt-2 font-display text-6xl uppercase leading-none sm:text-7xl">
            {FOUNDER.name.split(" ").map((word) => (
              <span key={word} className="block">
                {word}
              </span>
            ))}
          </p>
          <p className="mt-3 text-white/80">Founder, Alluride · In the motorcycle industry since 2007</p>
        </div>
      </section>

      <div className="prose-a mt-8">
        <p>
          Hi, I&apos;m Eric. I started in motorcycle sales in 2007 and have worked in the industry off and on ever since:
          on the sales floor, in inside sales for a distributor, in ecommerce and in retail, at places like Cycle Gear,
          RevZilla and SpeedAddicts.com. I&apos;m also the founder of{" "}
          <a href={FOUNDER.podiumupUrl} target="_blank" rel="noopener noreferrer">
            Podiumup
          </a>
          , a track day and motorcycle events calendar app.
        </p>
        <a
          href={FOUNDER.podiumupUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ textDecoration: "none" }}
          className="flex max-w-md items-center gap-4 rounded-2xl border border-navy/10 bg-white p-4 shadow-sm transition hover:border-violet focus-visible:outline-2 focus-visible:outline-violet"
        >
          <Image src="/images/podiumup-icon.webp" alt="" width={56} height={56} className="h-14 w-14 shrink-0" />
          <span>
            <span className="block text-lg font-extrabold text-navy">Podiumup</span>
            <span className="block text-sm text-navy/70">Track days and motorcycle events near you</span>
            <span className="mt-1 block text-sm font-bold text-violet-ink">
              Get it on Google Play <span aria-hidden="true">→</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </span>
          </span>
        </a>
        <p>
          Along the way I saw the same problem from both sides of the counter. Shops and brands struggled to find people
          who already knew the products and the riders, and good people who wanted a career in the industry had nowhere
          made for them to look. Their jobs got buried on giant job sites between warehouse shifts and office temps.
        </p>
        <p>
          The motorcycle and powersports industry deserved a better way to hire, so I built Alluride: one place for the
          whole industry, run by someone who has worked in it. If you have ideas, feedback or a job you want to fill,{" "}
          <Link href="/contact">I&apos;d love to hear from you</Link>.
        </p>

        <h2>For job seekers</h2>
        <ul>
          <li><strong>Free, always.</strong> Searching and applying never costs you anything.</li>
          <li><strong>No account needed.</strong> Apply in a couple of minutes with your resume.</li>
          <li><strong>Industry-only jobs</strong>, sorted the way the industry works: from (Dealer) Service Advisor/Writer to Product Development.</li>
          <li><strong>Job alerts</strong> that send new roles in your lane straight to your inbox.</li>
        </ul>

        <h2>For employers</h2>
        <ul>
          <li><strong>Reach people who already speak powersports</strong>, instead of sorting through applicants who don&apos;t.</li>
          <li><strong>Applications delivered to your Alluride dashboard</strong>, with resumes, candidate notes and status tracking.</li>
          <li>
            <strong>Every listing shows up in Google&apos;s job search</strong> and is ready to be cited by AI tools like Claude,
            ChatGPT and Copilot.
          </li>
          <li>Simple pricing. See <Link href="/for-employers">For employers</Link>.</li>
        </ul>

        <h2>How we keep listings trustworthy</h2>
        <p>
          Some jobs on Alluride are posted directly by employers. Others are found on employers&apos; own careers pages and
          reviewed by our team before they go live. When you apply to one of those, we send your application straight
          to the employer&apos;s hiring team, and the listing always links to the original posting. Listings are removed
          automatically when a job closes, and anyone can <Link href="/report">report a job</Link> that looks wrong.
        </p>

        <h2>Get in touch</h2>
        <p>
          Questions, ideas or partnership requests are always welcome. <Link href="/contact">Send us a message</Link>.
        </p>
      </div>
      <div className="mt-12 flex items-center gap-5 rounded-3xl bg-lavender p-6">
        <AlluHelmet size={96} float={false} label="Allu, the Alluride helmet" />
        <p className="text-lg">
          <strong>Twist the throttle on your career.</strong>{" "}
          <Link href="/jobs" className="font-bold underline">Browse open jobs</Link>
        </p>
      </div>
    </ContentPage>
  );
}
