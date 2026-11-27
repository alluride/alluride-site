import Link from "next/link";

// Career resources (articles). Written by Claude for Eric to edit. No invented statistics:
// example math is labeled as an example, and readers are pointed to live listings for real pay.

export type Article = {
  slug: string;
  title: string;
  tag: string;
  tone: "navy" | "violet" | "lime";
  description: string;
  published: string; // ISO date
  readMinutes: number;
  /** One-paragraph direct answer shown at the top (good for Google and AI answers). */
  answer: string;
  Body: () => React.ReactNode;
};

export const ARTICLES: Article[] = [
  {
    slug: "what-a-flat-rate-technician-really-earns-and-how-to-earn-more",
    title: "What a flat-rate technician really earns, and how to earn more",
    tag: "Pay guide",
    tone: "navy",
    description:
      "How flat-rate pay works for motorcycle and powersports technicians, why two techs with the same rate can take home very different checks, and practical ways to raise your earnings.",
    published: "2026-11-27",
    readMinutes: 6,
    answer:
      "On flat rate, a technician is paid for the labor hours a job is \"booked\" at, not the hours spent on it. Your pay depends on your hourly flat rate and how many hours you flag each week. Techs who work efficiently, hold certifications, and work in busy, well-run shops usually flag more hours, so they earn more on the same rate.",
    Body: () => (
      <>
        <h2>How flat-rate pay works</h2>
        <p>
          Most powersports dealerships pay technicians on <strong>flat rate</strong> (sometimes called &quot;flag
          hours&quot; or &quot;book time&quot;). Every job has a set number of labor hours, usually from the manufacturer&apos;s
          labor guide for warranty work or the dealership&apos;s own menu for customer-pay work. You&apos;re paid those hours
          at your flat rate, no matter how long the job actually takes.
        </p>
        <p>
          <strong>An example (numbers made up for illustration):</strong> say a service job books at 2.0 hours and your
          flat rate is $25. You earn $50 for that job whether you finish it in 1.5 hours or 3 hours.
        </p>
        <ul>
          <li>Finish faster than book time, and you effectively earn more per hour on the clock.</li>
          <li>Take longer (a seized bolt, a missing part, an unclear diagnosis) and you earn less per clock hour.</li>
        </ul>

        <h2>Why two techs on the same rate earn different amounts</h2>
        <p>Your weekly check is roughly <em>flat rate × hours flagged</em>. The rate gets the attention, but flagged hours often matter more:</p>
        <ul>
          <li><strong>Efficiency.</strong> Experience, good tools and a tidy bay all add up to more flagged hours per day.</li>
          <li><strong>Shop flow.</strong> A busy shop with steady work, parts in stock and a good dispatcher keeps you turning wrenches instead of waiting.</li>
          <li><strong>Job mix.</strong> Customer-pay jobs and warranty jobs can pay differently; ask how work is assigned.</li>
          <li><strong>Season.</strong> Spring and summer are busy in most regions; ask how the shop handles slower months.</li>
        </ul>

        <h2>Ways to earn more</h2>
        <ol>
          <li><strong>Get certified.</strong> Manufacturer training and certifications (and a technical school background) can raise your rate and qualify you for higher-value work.</li>
          <li><strong>Specialize.</strong> Electrical diagnostics, fuel injection, suspension or a specific brand can make you the go-to tech for the jobs that pay best.</li>
          <li><strong>Invest in tools carefully.</strong> The right tools save time on every job. Buy what speeds up the work you actually do.</li>
          <li><strong>Track your own hours.</strong> Keep a simple log of hours flagged vs. clocked. It shows where time goes and helps when you ask for a raise.</li>
          <li><strong>Pick the right shop.</strong> A shop with steady work and good parts support can be worth more than a slightly higher rate somewhere slow.</li>
        </ol>

        <h2>Questions to ask in an interview</h2>
        <ul>
          <li>What is the flat rate, and is there a guaranteed minimum (hourly or weekly)?</li>
          <li>How many hours does a typical tech flag per week here, in busy and slow seasons?</li>
          <li>How is work dispatched, and who handles comebacks?</li>
          <li>Is there paid manufacturer training, a tool allowance, or a sign-on bonus?</li>
          <li>What benefits come with the job (health, retirement, paid time off)?</li>
        </ul>
        <p>
          Some states have their own rules about minimum pay for hours worked, so it&apos;s worth asking how the shop
          handles that, too.
        </p>

        <h2>See real pay ranges</h2>
        <p>
          Many listings on Alluride show pay. Browse{" "}
          <Link href="/jobs/category/mechanic-technician">mechanic and technician jobs</Link> to compare current ranges
          near you.
        </p>
      </>
    ),
  },
  {
    slug: "dealership-or-factory-choosing-your-first-move-in-the-industry",
    title: "Dealership or factory? Choosing your first move in the industry",
    tag: "Career path",
    tone: "violet",
    description:
      "Working at a powersports dealership versus a brand, manufacturer or distributor: what the day looks like, how pay usually works, and which might suit you best.",
    published: "2026-11-27",
    readMinutes: 5,
    answer:
      "Dealerships put you face to face with riders and machines every day, with fast-paced work and pay that's often tied to commission or flat rate. Brands, manufacturers and distributors (\"the factory side\") offer more office, engineering, marketing and warehouse roles, usually with salaried or hourly pay and more regular hours. Many people start at a dealer, build product knowledge, then move to the factory side, but it works both ways.",
    Body: () => (
      <>
        <h2>Two sides of the same industry</h2>
        <p>
          The motorcycle and powersports industry has two big employers of talent: <strong>dealerships</strong>, which sell
          and service bikes, ATVs, side-by-sides and watercraft, and the <strong>factory side</strong>: OEM brands,
          parts and accessories makers, riding gear companies and distributors.
        </p>

        <h2>Side by side</h2>
        <table>
          <thead>
            <tr><th></th><th>Dealership</th><th>Brand / factory side</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Typical roles</strong></td><td>Technician, service advisor, parts &amp; accessories, sales, F&amp;I, managers</td><td>Engineering, product design, marketing, customer service, warehouse, outside sales to dealers</td></tr>
            <tr><td><strong>Day to day</strong></td><td>Customers and machines all day; fast and hands-on</td><td>Projects, teams and deadlines; more office or warehouse based</td></tr>
            <tr><td><strong>Pay (often)</strong></td><td>Flat rate, commission or bonus on top of base</td><td>Salary or hourly, sometimes with bonuses</td></tr>
            <tr><td><strong>Schedule</strong></td><td>Weekends are common; busy in riding season</td><td>More regular weekday hours, plus events and travel for some roles</td></tr>
            <tr><td><strong>Where</strong></td><td>Almost every region</td><td>Clustered around company headquarters and warehouses</td></tr>
          </tbody>
        </table>

        <h2>Why start at a dealership</h2>
        <ul>
          <li>You learn the products and the customers faster than anywhere else.</li>
          <li>Entry-level doors are open: lot porter, setup tech, parts counter, receptionist.</li>
          <li>Strong performers can grow fast into advisor, manager and general manager roles.</li>
        </ul>

        <h2>Why go to the factory side</h2>
        <ul>
          <li>Roles for skills beyond the shop: engineering, design, marketing, finance, IT and logistics.</li>
          <li>More predictable hours for many roles.</li>
          <li>Dealer experience is valued: brands hire former techs and advisors for training, warranty, technical support and dealer sales roles.</li>
        </ul>

        <h2>How to choose</h2>
        <ol>
          <li><strong>Love working with riders and machines?</strong> Start at a dealer.</li>
          <li><strong>Have a degree or skill outside the shop</strong> (design, engineering, marketing)? Look at brands and gear companies.</li>
          <li><strong>Want to stay close to home?</strong> Dealerships are everywhere; factory jobs cluster in a few places.</li>
        </ol>
        <p>
          Explore both on Alluride: browse <Link href="/companies?show=all&amp;type=dealership">dealerships</Link> and{" "}
          <Link href="/companies?show=all&amp;type=oem">OEM brands</Link>, or see{" "}
          <Link href="/jobs">all open jobs</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "service-advisor-interview-questions-answered",
    title: "Service advisor interview questions, answered",
    tag: "Interview prep",
    tone: "lime",
    description:
      "Common interview questions for powersports service advisor and service writer jobs, what the manager is really asking, and how to answer with confidence.",
    published: "2026-11-27",
    readMinutes: 7,
    answer:
      "Service advisor interviews focus on three things: how you treat customers, how you explain technical work clearly, and how you stay organized when the service lane is busy. Prepare short, real examples for each, show you understand how repair orders and warranty work flow through a shop, and be ready to talk about recommending work honestly.",
    Body: () => (
      <>
        <p>
          A service advisor (or service writer) is the link between riders and the shop. Managers hiring for the role
          want to know you can keep customers happy, explain repairs in plain language, and keep a busy lane organized.
          Here are questions you&apos;re likely to hear, and how to answer them.
        </p>

        <h2>1. &quot;Why do you want to be a service advisor?&quot;</h2>
        <p>
          <strong>What they&apos;re asking:</strong> do you understand the job, and do you like people as much as machines?
          <br />
          <strong>How to answer:</strong> connect your riding or customer-service background to helping riders. Mention
          that you enjoy explaining things and solving problems.
        </p>

        <h2>2. &quot;Walk me through how you&apos;d write up a repair order.&quot;</h2>
        <p>
          <strong>How to answer:</strong> greet the customer, confirm contact and vehicle details (VIN, mileage or hours),
          listen to the concern and ask follow-up questions, write it clearly for the technician, explain the next steps
          and timing, and confirm how you&apos;ll update them.
        </p>

        <h2>3. &quot;A customer is angry their bike isn&apos;t ready. What do you do?&quot;</h2>
        <p>
          <strong>How to answer:</strong> stay calm, listen, apologize for the inconvenience, find out exactly where the
          job stands, give an honest new time, and follow up before that time. If you have a real example, use it.
        </p>

        <h2>4. &quot;How do you explain a technical repair to a customer who isn&apos;t technical?&quot;</h2>
        <p>
          <strong>How to answer:</strong> use plain language and simple comparisons, explain what happens if it isn&apos;t
          fixed, and show photos or the old part when you can.
        </p>

        <h2>5. &quot;How do you recommend additional work?&quot;</h2>
        <p>
          <strong>What they&apos;re asking:</strong> can you sell without being pushy?
          <br />
          <strong>How to answer:</strong> recommend based on the technician&apos;s inspection and the maintenance schedule,
          separate &quot;needs it now&quot; from &quot;can wait,&quot; give clear prices, and let the customer decide.
        </p>

        <h2>6. &quot;How do you stay organized on a busy Saturday?&quot;</h2>
        <p>
          <strong>How to answer:</strong> talk about prioritizing, keeping the dealer management system up to date,
          communicating with the shop foreman, and setting realistic promise times.
        </p>

        <h2>7. &quot;What do you know about warranty claims?&quot;</h2>
        <p>
          <strong>How to answer:</strong> explain that warranty work needs clear documentation of the concern, cause and
          correction, often with photos and parts kept for return. If you haven&apos;t done it, say you&apos;re eager to learn
          the manufacturer&apos;s process.
        </p>

        <h2>8. &quot;Which dealer software have you used?&quot;</h2>
        <p>
          <strong>How to answer:</strong> name any dealer management system or point-of-sale software you know. If none,
          mention similar systems and how quickly you learn new software.
        </p>

        <h2>Questions to ask them</h2>
        <ul>
          <li>How is the role paid: base, commission, bonus? How is commission calculated?</li>
          <li>How many repair orders does an advisor typically handle per day in season?</li>
          <li>How many technicians does the shop have, and how is work dispatched?</li>
          <li>What training do you provide on your systems and brands?</li>
        </ul>

        <h2>Find service advisor jobs</h2>
        <p>
          Ready to apply? Browse <Link href="/jobs/category/dealer-service-advisor-writer">service advisor and service writer jobs</Link>{" "}
          on Alluride.
        </p>
      </>
    ),
  },
];

export const getArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);
