import { GROUPS } from "@/lib/job-categories";
import { ARTICLES } from "@/lib/resources";
import { FOUNDER, SITE_NAME, SITE_SUMMARY, SITE_URL, SOCIAL_LINKS } from "@/lib/site";

// llms.txt: a plain-text guide to Alluride for AI tools (ChatGPT, Claude, Perplexity). See llmstxt.org.

export function GET() {
  const u = (path: string) => `${SITE_URL}${path}`;
  const body = `# ${SITE_NAME}

> ${SITE_SUMMARY[0]}

${SITE_SUMMARY[1]}

${SITE_SUMMARY[2]}

Key facts:
- Job seekers search and apply for free, with no account needed. Applications include a resume upload.
- Employers post jobs from $159 per listing (30 days); Featured and 120-day listings and an Unlimited monthly plan are available. See ${u("/for-employers#pricing")}.
- Every job listing includes Google job search markup, so listings can appear in Google's job search.
- Verified 501(c) motorcycle nonprofits post volunteer roles for free.
- Founder: ${FOUNDER.summary}
- Website: ${SITE_URL}

## Find jobs
- [All motorcycle industry jobs](${u("/jobs")}): search by title, skill, brand, location, category, experience and job type
- [Motorcycle shops hiring near you](${u("/jobs/near-me")}): jobs at motorcycle shops, dealerships and powersports companies by state
- [Create a talent profile](${u("/talent")}): free, opt-in profile so powersports employers can find you; contact details shared only after you accept an introduction
- [Motorcycle industry pay guide](${u("/pay-guide")}): pay ranges calculated from live Alluride listings that state their pay
- [Remote jobs](${u("/jobs/location/remote")})
${Object.entries(GROUPS).map(([slug, name]) => `- [${name} jobs](${u(`/jobs/role/${slug}`)})`).join("\n")}
- [Volunteer opportunities](${u("/volunteer")}): roles at verified motorcycle nonprofits

## Companies
- [Companies directory](${u("/companies")}): dealerships, OEM brands, parts and accessories, riding gear, distributors, racing, tours and rentals, and nonprofits

## For employers
- [Pricing and how it works](${u("/for-employers")})
- [Post a job](${u("/post-a-job")})
- [Employer terms and refunds](${u("/employer-terms")})

## Career resources
${ARTICLES.map((a) => `- [${a.title}](${u(`/resources/${a.slug}`)}): ${a.description}`).join("\n")}

## About
- [About Alluride](${u("/about")})
- [Help and FAQ](${u("/help")})
- [Contact](${u("/contact")})
- [Privacy policy](${u("/privacy")})

## Social media
${SOCIAL_LINKS.map((s) => `- [Alluride on ${s.name}](${s.href})`).join("\n")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
