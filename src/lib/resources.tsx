import Link from "next/link";
import { ArticlePhoto } from "@/components/ArticlePhoto";
import { YouTubeShort } from "@/components/YouTubeShort";
import { UTV_PHOTOS } from "./resource-images";

// Career resources (articles). Written by Claude for Eric to edit. No invented statistics:
// example math is labeled as an example, and readers are pointed to live listings for real pay.

/** A YouTube Short shown in an article (and described to Google as a video). */
export type ArticleVideo = {
  id: string; // the code at the end of the YouTube link
  title: string;
  description: string;
  poster: string; // cover picture in public/images/resources
  uploaded: string; // ISO date and time
  seconds: number;
};

const SNOWMOBILE_VIDEO: ArticleVideo = {
  id: "G5XnHbpoWPo",
  title: "Snowmobile mechanic jobs",
  description: "A short video from Alluride about snowmobile mechanic jobs on alluride.com.",
  poster: "/images/resources/video-snowmobile-mechanic-jobs.webp",
  uploaded: "2026-12-10T16:22:48-08:00",
  seconds: 18,
};

const HARLEY_VIDEO: ArticleVideo = {
  id: "yDPoVxvsBsE",
  title: "Harley-Davidson jobs",
  description: "A short video from Alluride about Harley-Davidson dealership jobs on alluride.com.",
  poster: "/images/resources/video-harley-davidson-jobs.webp",
  uploaded: "2026-12-08T19:25:24-08:00",
  seconds: 13,
};

const UTV_VIDEO: ArticleVideo = {
  id: "l97SFYWjvV8",
  title: "UTV and SXS companies are hiring!",
  description: "A short video from Alluride about jobs at UTV and side-by-side companies on alluride.com.",
  poster: "/images/resources/video-utv-companies-hiring.webp",
  uploaded: "2026-12-11T19:20:50-08:00",
  seconds: 18,
};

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
  /** Set this when the Body shows a <YouTubeShort>, so Google knows about the video. */
  video?: ArticleVideo;
  Body: () => React.ReactNode;
};

export const ARTICLES: Article[] = [
  {
    slug: "utv-brands-and-models",
    title: "UTV Brands and Models: A 2027 Side-by-Side Guide",
    tag: "Getting started",
    tone: "lime",
    description:
      "UTV brands and models in plain English: what Polaris, Can-Am, Honda, Kawasaki and others build, what each is for, and who hires to work on them.",
    published: "2026-12-11",
    readMinutes: 7,
    answer:
      "The main UTV brands are Polaris, Can-Am, Honda, Kawasaki, Yamaha, CFMOTO, Segway, John Deere, Kubota and Arctic Cat. Polaris, Can-Am, Honda, Kawasaki and CFMOTO cover both work and sport. Segway builds utility and sport models, and Yamaha is known for recreation machines. John Deere and Kubota focus on farm, property and jobsite work, while Arctic Cat's Prowler handles work and trail.",
    video: UTV_VIDEO,
    Body: () => (
      <>
        <p>
          Walk into a powersports dealership and you&apos;ll hear model names fly: RZR, Defender, Pioneer, MULE. This
          guide sorts out who makes what and what each machine is for. It&apos;s for anyone who wants to know UTVs,
          especially if you sell them, fix them or build them.
        </p>

        <YouTubeShort video={UTV_VIDEO} />

        <h2>What is a UTV?</h2>
        <p>
          UTV stands for utility task vehicle. It&apos;s an off-road machine with a steering wheel and seats placed side by
          side. An ATV is different: you straddle it and steer with handlebars.
        </p>
        <p>
          &quot;Side-by-side&quot; (or SxS) describes the seating. Some people save &quot;UTV&quot; for work machines and
          &quot;side-by-side&quot; for sport ones, but Can-Am&apos;s own buying guide says there&apos;s no real difference.
        </p>

        <h2>UTV brands and models at a glance</h2>
        <p>Many machines do more than one job, so treat the columns as a starting point.</p>
        <div className="overflow-x-auto" role="region" aria-label="UTV brands and models table" tabIndex={0}>
          <table className="min-w-[640px]">
            <thead>
              <tr>
                <th scope="col">Brand</th>
                <th scope="col">Sport and trail</th>
                <th scope="col">Recreation and crossover</th>
                <th scope="col">Work and utility</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>Polaris</strong></td><td>RZR</td><td>GENERAL, XPEDITION</td><td>RANGER</td></tr>
              <tr><td><strong>Can-Am</strong></td><td>Maverick Trail, Sport, X3, R</td><td>Commander</td><td>Defender</td></tr>
              <tr><td><strong>Arctic Cat</strong></td><td>–</td><td>–</td><td>Prowler 500, 800, 800 Crew (also trail)</td></tr>
              <tr><td><strong>Honda</strong></td><td>Talon*</td><td>Pioneer 1000, 700, 520 (also utility)</td><td>–</td></tr>
              <tr><td><strong>Kawasaki</strong></td><td>TERYX KRX 1000, TERYX H2</td><td>RIDGE</td><td>MULE</td></tr>
              <tr><td><strong>Yamaha</strong></td><td>YXZ1000R (ended with 2025)</td><td>Wolverine</td><td>Viking</td></tr>
              <tr><td><strong>CFMOTO</strong></td><td>ZFORCE, XFORCE</td><td>–</td><td>UFORCE</td></tr>
              <tr><td><strong>Segway</strong></td><td>Villain SX10, Super Villain SX20T</td><td>–</td><td>UT6, UT10, UT10 Crew</td></tr>
              <tr><td><strong>HISUN</strong></td><td>Strike, Stryker</td><td>–</td><td>–</td></tr>
              <tr><td><strong>John Deere</strong></td><td>–</td><td>Gator crossovers</td><td>Gator work models</td></tr>
              <tr><td><strong>Kubota</strong></td><td>–</td><td>SIDEKICK</td><td>RTV520, RTV-X</td></tr>
            </tbody>
          </table>
        </div>
        <p>*Check with a dealer for current Talon availability.</p>

        <h2>Polaris, Can-Am and Arctic Cat</h2>
        <h3>Polaris</h3>
        <p>
          <Link href="/companies/polaris">Polaris</Link> splits its line by use. RZR is sport, RANGER is work (including
          the electric RANGER XP Kinetic), GENERAL sits in between, and XPEDITION is built for adventure with two or five
          seats.
        </p>
        <p>
          The headline machine is the 2027 RZR Pro R Boost, a 275 hp 2.0-liter turbo. The 2027 XPEDITION also gets NUMATIX,
          which{" "}
          <a href="https://www.polaris.com/en-us/news/product/polaris-unveils-2027-off-road-lineup-rzr-pro-r-boost/" target="_blank" rel="noopener noreferrer">
            Polaris calls the industry&apos;s first pneumatic CVT
          </a>
          . If you turn wrenches, that&apos;s one to read up on.
        </p>

        <h3>Can-Am</h3>
        <p>
          Can-Am is made by <Link href="/companies/brp-can-am-ski-doo-sea-doo">BRP</Link>. Defender is the work machine and
          Commander is the do-it-all. The{" "}
          <a href="https://can-am.brp.com/off-road/us/en/models/sxs.html" target="_blank" rel="noopener noreferrer">
            Maverick family
          </a>{" "}
          runs from the 50-inch-wide Maverick Trail to the Maverick Sport, the X3 and the Maverick R, the top sport model,
          which has a Rotax engine and a dual-clutch transmission.
        </p>
        <ArticlePhoto img={UTV_PHOTOS.canAm} caption="A Can-Am Maverick set up for racing." />

        <h3>Arctic Cat</h3>
        <p>
          <Link href="/companies/arctic-cat">Arctic Cat</Link> builds the Prowler for work and trail. The Prowler 500 is a
          new two-seat mid-size for 2027. The Prowler 800 is full-size, and the 800 Crew seats six.
        </p>

        <h2>Honda, Kawasaki and Yamaha</h2>
        <h3>Honda</h3>
        <p>
          <Link href="/companies/american-honda-powersports">Honda&apos;s</Link> Pioneer comes in 1000, 700 and 520
          versions for recreation and chores. The Pioneer 1000 was fully redesigned for 2026. That update added the Pioneer
          1000 Elite, Honda&apos;s first side-by-side with a fully enclosed cabin and factory heat and air conditioning.
        </p>
        <p>
          The Pioneer 1000 family is built in Timmonsville, South Carolina, and uses an automatic dual clutch transmission.
          Talon is Honda&apos;s sport family.
        </p>
        <ArticlePhoto img={UTV_PHOTOS.honda} caption="A 2022 Honda Pioneer 1000-5, from before the 2026 redesign." />

        <h3>Kawasaki</h3>
        <p>
          <Link href="/companies/kawasaki-motors-corp-u-s-a">Kawasaki&apos;s</Link> MULE is the utility line. It runs from
          the compact 401cc MULE SX to the gas and diesel MULE PRO, and the Trans Cab models switch between two and four
          seats. RIDGE is a full-size crossover with a 999cc inline-four, and some versions have an enclosed cab.
        </p>
        <p>
          On the sport side, there&apos;s the TERYX KRX 1000 and the supercharged, 250 hp TERYX H2, which now comes as a
          two-seater too.
        </p>
        <ArticlePhoto img={UTV_PHOTOS.kawasaki} caption="A Kawasaki MULE PRO-FXT 1000 with two rows of seats." />

        <h3>Yamaha</h3>
        <p>
          <Link href="/companies/yamaha-motor-corporation-usa">Yamaha&apos;s</Link> families are Wolverine for recreation
          and Viking for utility. The sporty YXZ1000R ended with the 2025 model year.
        </p>
        <p>
          Big changes are coming. In August 2026, Yamaha said it will{" "}
          <a href="https://powersportsbusiness.com/news/yamaha/2026/08/04/yamaha-to-end-u-s-side-by-side-production-as-it-posts-record-first-half-earnings/" target="_blank" rel="noopener noreferrer">
            stop building its own side-by-sides in Newnan, Georgia
          </a>{" "}
          after the 2026 model year. Parts, service and support continue. Then in October,{" "}
          <a href="https://global.yamaha-motor.com/news/2026/1007/olv.html" target="_blank" rel="noopener noreferrer">
            Yamaha and John Deere announced a partnership
          </a>{" "}
          to develop and supply future side-by-sides together.
        </p>

        <h2>CFMOTO, Segway and HISUN</h2>
        <h3>CFMOTO</h3>
        <p>
          UFORCE is the work line, with enclosed-cab Highland versions. ZFORCE covers sport and trail. New for 2027 is the
          XFORCE X10, a sport machine with a turbo three-cylinder and two or four seats.
        </p>

        <h3>Segway Powersports</h3>
        <p>
          <Link href="/companies/segway-powersports">Segway</Link> sells the UT6, UT10 and UT10 Crew for utility. You may
          also hear the name Fugleman for these. The Villain SX10 and Super Villain SX20T are the sport models.
        </p>

        <h3>HISUN</h3>
        <p>
          <Link href="/companies/hisun-motors">HISUN&apos;s</Link> side-by-side families are Strike, Stryker and Sector.
          HISUN lists Strike under sport and pitches the Stryker 750X for the trail. The Stryker EV and Stryker EV Crew are
          electric.
        </p>

        <h2>John Deere and Kubota</h2>
        <h3>John Deere</h3>
        <p>
          The Gator comes as a traditional work vehicle, a mid-size crossover and a full-size crossover. Some full-size
          versions have a cab with heat and air conditioning, and there are electric Gators too.
        </p>
        <ArticlePhoto img={UTV_PHOTOS.deere} caption="A John Deere Gator XUV865M at a European farm show." />

        <h3>Kubota</h3>
        <p>
          Kubota builds for farms, jobsites and property work. The RTV520 is a mid-size gas model, the SIDEKICK is a 54 hp
          gas crossover, and the RTV-X series is full-size diesel with Cab, Crew and Long Bed versions.
        </p>
        <ArticlePhoto img={UTV_PHOTOS.kubota} caption="A Kubota RTV-X with an open cab and cargo bed." />

        <h2>How to choose a UTV by what you&apos;ll do with it</h2>
        <p>Start with the job, not the badge. Good salespeople ask these questions, and buyers should too:</p>
        <ul>
          <li>
            <strong>Work:</strong> What will you haul or tow? How many people ride along? Gas, diesel or electric? Do you
            need an enclosed cab?
          </li>
          <li>
            <strong>Trail:</strong> What&apos;s the width limit where you ride? Will it fit your trailer and garage?
          </li>
          <li>
            <strong>Sport:</strong> Dunes, desert or rocks? How experienced is the driver? What safety gear will everyone
            wear?
          </li>
          <li>
            <strong>Any use:</strong> Is there a dealer nearby that services the brand and can get parts?
          </li>
        </ul>

        <h2>Why UTV brands matter if you work in powersports</h2>
        <p>
          UTVs are a real part of the job market. On December 11, 2026, 34 of the 223 live openings on Alluride mentioned
          UTVs or side-by-sides. Here&apos;s where the knowledge pays off:
        </p>
        <ul>
          <li>
            <strong><Link href="/jobs/role/technician">Technicians</Link> and set-up builders.</strong> Most UTVs use a
            belt-driven CVT, so belt and clutch work is common. Honda&apos;s Pioneer 1000 uses a geared dual clutch instead,
            so don&apos;t go looking for a belt.
          </li>
          <li>
            <strong><Link href="/jobs/role/parts-accessories">Parts and accessories staff</Link>.</strong> Family names
            cover many machines. Get the exact model, year and VIN before you order.
          </li>
          <li>
            <strong><Link href="/jobs/role/dealership-sales">Sales</Link>.</strong> Know which family fits work, trail and
            sport for every brand on your floor.
          </li>
          <li>
            <strong><Link href="/jobs/role/engineering-design">Engineers</Link>, welders and fabricators.</strong> Vehicle
            makers need them, and so do accessory makers such as <Link href="/companies/superatv">SuperATV</Link>.
          </li>
          <li>
            <strong><Link href="/jobs/category/off-road-atv-utv-guide">Off-road guides</Link>.</strong> Side-by-side guides
            lead riders and look after the machines.
          </li>
        </ul>
        <p>
          Got an interview? Look up the brands that shop carries and learn one work model and one sport or trail model from
          each. Be honest about what you haven&apos;t worked on yet.
        </p>

        <h2>Common questions</h2>
        <h3>What&apos;s the difference between a UTV and a side-by-side?</h3>
        <p>
          Nothing that matters. UTV describes the job and side-by-side describes the seating. Most people use both names for
          the same machines.
        </p>
        <h3>Is Yamaha still making side-by-sides?</h3>
        <p>
          The 2026 model year is the last for side-by-sides Yamaha builds itself in Georgia. Yamaha says
          it&apos;s staying in the category and will develop future machines with John Deere. Both companies{" "}
          <a href="https://powersportsbusiness.com/news/yamaha/2026/10/07/yamaha-and-john-deere-team-up-on-future-side-by-sides/" target="_blank" rel="noopener noreferrer">
            keep their own brands and dealer networks
          </a>
          , but they haven&apos;t announced products or dates.
        </p>
        <h3>Which UTV brands make electric models?</h3>
        <p>
          Polaris (RANGER XP Kinetic), John Deere (electric Gators) and HISUN (Stryker EV and Stryker EV Crew) all do. Other
          brands may too, so ask your dealer.
        </p>
        <h3>Which UTVs fit 50-inch trails?</h3>
        <p>
          The Can-Am Maverick Trail is 50 inches wide. Width limits vary by trail system, so check the local rules and
          measure your machine, especially after fitting wider wheels or tires.
        </p>
        <h3>Who makes the most powerful side-by-side?</h3>
        <p>
          Polaris says it does. It{" "}
          <a href="https://www.polaris.com/en-us/news/product/polaris-unveils-2027-off-road-lineup-rzr-pro-r-boost/" target="_blank" rel="noopener noreferrer">
            calls the 275 hp RZR Pro R Boost
          </a>{" "}
          the industry&apos;s most powerful production side-by-side.
        </p>
        <h3>How do I get a job working on UTVs?</h3>
        <p>
          Many people start in set-up or as an entry-level tech at a powersports dealership, then add brand training. Our
          guide to <Link href="/resources/how-to-become-a-motorcycle-technician">becoming a motorcycle technician</Link>{" "}
          covers the steps, and much of it carries over.
        </p>

        <h2>Find a job working with UTVs</h2>
        <p>
          Know your RANGER from your RZR? Put it to use. Browse{" "}
          <Link href="/jobs">open powersports jobs on Alluride</Link>, or sign up for{" "}
          <Link href="/alerts">job alerts</Link> and let new openings come to you.
        </p>
        <p>
          <em>
            Alluride is an independent job board and isn&apos;t affiliated with or endorsed by the brands in this guide.
            Brand and model names are trademarks of their owners. Model details checked December 2026. Line-ups change, so
            confirm with the maker or a dealer.
          </em>
        </p>
      </>
    ),
  },
  {
    slug: "snowmobile-mechanic-career-guide",
    title: "Snowmobile Mechanic Career Guide: Skills, Training & Pay",
    tag: "Career path",
    tone: "violet",
    description:
      "What a snowmobile mechanic does, where they work, how to get trained and what the pay data says. A plain guide for anyone who wants to wrench on sleds.",
    published: "2026-12-04",
    readMinutes: 7,
    answer:
      "A snowmobile mechanic services, diagnoses and repairs snowmobiles: two-stroke and four-stroke engines, clutches, tracks, suspension, skis and fuel injection. Most work at powersports dealerships, tour and rental outfitters or performance shops. To become one, take a powersports technician program or start in a shop as a setup tech, then add manufacturer training. Since winter is short, most also work on ATVs, side-by-sides and watercraft.",
    video: SNOWMOBILE_VIDEO,
    Body: () => (
      <>
        <p>
          If you&apos;d rather spend January elbow-deep in a sled than stuck behind a desk, snowmobile repair is a real
          career, not just a hobby. It&apos;s a niche trade with its own rhythm, its own tools and a tight-knit community.
          Here&apos;s what the job looks like, where the jobs are and how people get in.
        </p>

        <YouTubeShort video={SNOWMOBILE_VIDEO} />

        <h2>What does a snowmobile mechanic do?</h2>
        <p>
          A snowmobile mechanic (or snowmobile technician) keeps sleds running, from routine service to full rebuilds. On
          a typical day you might do any of these:
        </p>
        <ul>
          <li>
            <strong>Engine work.</strong> Plenty of sleds still run two-stroke engines, so top-end rebuilds, pistons and
            rings, reed valves, exhaust valves and oil injection systems are bread and butter. Four-stroke sleds bring
            valve adjustments, oil changes and more familiar engine work.
          </li>
          <li>
            <strong>Clutching.</strong> Snowmobiles use a belt-driven CVT with a primary (drive) clutch and a secondary
            (driven) clutch. You&apos;ll clean and rebuild clutches, swap belts, set belt deflection and tune weights and
            springs so the sled pulls the way the rider wants.
          </li>
          <li>
            <strong>Tracks and suspension.</strong> Inspecting and replacing tracks, idler wheels and slide rail wear
            strips, installing studs, and rebuilding or setting up shocks for trail, mountain or racing riders.
          </li>
          <li>
            <strong>Skis and steering.</strong> Replacing carbides (the wear bars under the skis), checking ski alignment
            and fixing worn steering parts.
          </li>
          <li>
            <strong>EFI and electrical diagnostics.</strong> Modern sleds are fuel-injected and full of sensors. Expect to
            plug a laptop into the sled, read fault codes with the brand&apos;s diagnostic software, and track down
            wiring and sensor problems.
          </li>
          <li>
            <strong>Setup, PDI and pre-season prep.</strong> New sleds arrive in crates and need assembly and a
            pre-delivery inspection (PDI) before a customer rides away. In the fall, owners bring sleds in for a tune-up
            before the first snow.
          </li>
        </ul>

        <h2>The seasonal rhythm of the job</h2>
        <p>
          Snowmobile work follows the snow. Late summer and fall are busy with new sled setup, PDIs and pre-season
          service. Winter brings breakdowns, warranty work and riders who need their sled back by the weekend. In spring,
          shops prep sleds for summer storage.
        </p>
        <p>
          Because winter is only a few months long, most snowmobile techs don&apos;t work on sleds alone. Many
          powersports shops keep their techs busy year-round with ATVs, side-by-sides (UTVs), personal watercraft,
          motorcycles and sometimes outdoor power equipment. The U.S. Bureau of Labor Statistics notes that small engine
          work on snowmobiles is highly seasonal and depends on where you live. So when you look at a job, ask what the
          summer workload looks like. Being able to fix more than one kind of machine makes you far more valuable.
        </p>

        <h2>Where do snowmobile mechanics work?</h2>
        <h3>Powersports dealerships</h3>
        <p>
          Most snowmobile techs work at dealerships in snow country that sell and service brands such as Polaris,
          Ski-Doo and Lynx (both from BRP) and Arctic Cat. Yamaha ended snowmobile sales in North America after the 2025
          model year but has said it will keep supporting parts and service, so Yamaha sleds still come through many
          shops. Dealerships are where you&apos;ll get factory training and warranty experience.
        </p>

        <h3>Tour and rental outfitters</h3>
        <p>
          Snowmobile tour companies run fleets of sleds that get ridden hard every day of the season. They need
          mechanics to keep those fleets safe and running, often on tight overnight turnarounds. Tour outfitters such as{" "}
          <Link href="/companies/grand-adventures">Grand Adventures</Link> and{" "}
          <Link href="/companies/nova-guides">Nova Guides</Link> have listed mechanic roles on their careers pages. Browse
          more <Link href="/companies?type=tours">tour and rental companies</Link>, and if you also like being out on the
          trail, look at <Link href="/jobs/role/tours-guides">tour, guide and rental jobs</Link> too.
        </p>

        <h3>Performance and aftermarket shops</h3>
        <p>
          Some techs specialize in performance: clutch tuning, turbo kits, mountain sled setups and race prep. Aftermarket
          companies that make sled parts, such as snowmobile ski maker{" "}
          <Link href="/companies/c-and-a-pro-skis">C&amp;A Pro Skis</Link> and performance parts maker{" "}
          <Link href="/companies/speedwerx">Speedwerx</Link>, also value people who know sleds inside out, whether in the
          shop, testing or product support.
        </p>

        <h3>Manufacturers (OEMs)</h3>
        <p>
          Snowmobile brands such as <Link href="/companies/polaris">Polaris</Link> and{" "}
          <Link href="/companies/arctic-cat">Arctic Cat</Link> hire people with hands-on technical experience for roles
          like testing, technical support, service training and field service. These jobs usually go to techs with a few
          seasons of dealership experience behind them.
        </p>

        <h2>How to become a snowmobile mechanic</h2>
        <p>There&apos;s no single path. Most techs combine two or three of these.</p>
        <ol>
          <li>
            <strong>Powersports technician school.</strong> Many community and technical colleges in snowy states run
            powersports programs that cover snowmobiles by name. For example, Minnesota State Community and Technical
            College offers a marine, motorcycle and powersports degree with courses on snowmobile engines, clutches and
            drive systems, and Alexandria Technical &amp; Community College in Minnesota trains students on snowmobiles,
            ATVs, motorcycles and marine engines. National schools like MMI (Motorcycle Mechanics Institute, part of
            Universal Technical Institute) focus on motorcycles, ATVs, side-by-sides and watercraft, which builds skills
            that carry straight over to sleds. Check each school&apos;s current program details yourself.
          </li>
          <li>
            <strong>Start in the shop.</strong> Lot porter, setup tech and shop helper jobs get you in the door. You&apos;ll
            assemble new sleds, learn from senior techs and prove you&apos;re reliable. Plenty of techs learned this way.
          </li>
          <li>
            <strong>Manufacturer training.</strong> Once you&apos;re working at a dealership, the brands offer their own
            technician training and certification levels. Dealers often pay for it, and it&apos;s what qualifies you to do
            warranty work.
          </li>
          <li>
            <strong>Build your tool set.</strong> Most shops expect techs to own their hand tools. Start with quality
            basics (sockets, wrenches, screwdrivers, torque wrench, multimeter) and add sled-specific tools like clutch
            pullers and holders as you go. Some schools and brands offer student tool discounts.
          </li>
        </ol>
        <p>
          For more detail on school vs. on-the-job learning, read{" "}
          <Link href="/resources/how-to-become-a-motorcycle-technician">how to become a motorcycle technician</Link>. Most
          of it applies to sleds too.
        </p>

        <h2>Skills that get you hired</h2>
        <ul>
          <li>
            <strong>Mechanical basics.</strong> Comfort with engines, fuel systems and drivetrains, and the patience to
            follow a service manual and torque specs.
          </li>
          <li>
            <strong>Diagnostic thinking.</strong> Reading a fault code is easy. Figuring out why it&apos;s there is the
            real job.
          </li>
          <li>
            <strong>Riding experience.</strong> If you ride sleds, you understand what customers describe when they say
            it &quot;bogs&quot; or &quot;pushes&quot;. Many shops ask for a driver&apos;s license so you can test-ride and
            move units.
          </li>
          <li>
            <strong>Speed with quality.</strong> In peak season, customers want their sled back before the weekend. Many
            dealers pay techs flat rate, so working efficiently matters (see{" "}
            <Link href="/resources/what-a-flat-rate-technician-really-earns-and-how-to-earn-more">
              how flat-rate pay works
            </Link>
            ).
          </li>
          <li>
            <strong>Cold-weather grit.</strong> Fleet and tour mechanics sometimes fix sleds on the trail or in an
            unheated shed.
          </li>
        </ul>

        <h2>How much do snowmobile mechanics make?</h2>
        <p>
          The U.S. Bureau of Labor Statistics doesn&apos;t track snowmobile mechanics on their own. They fall under small
          engine mechanics, a group that includes motorcycle mechanics. According to the BLS, the median annual wage for
          small engine mechanics was <strong>$49,710 in May 2025</strong>, and the median for motorcycle mechanics was{" "}
          <strong>$48,580</strong>. The lowest 10 percent of small engine mechanics earned less than $35,360 and the
          highest 10 percent earned more than $74,460.
        </p>
        <p>
          Your pay depends on your region, experience, certifications, the pay plan (hourly or flat rate) and how busy the
          shop stays outside winter. For pay from real powersports listings, check Alluride&apos;s{" "}
          <Link href="/pay-guide">pay guide</Link>, and always ask an employer how the pay plan works in the off-season.
        </p>

        <h2>Common questions</h2>
        <h3>Do snowmobile mechanics work year-round?</h3>
        <p>
          Many do, but usually not on sleds alone. Most powersports shops keep techs busy in summer with ATVs,
          side-by-sides, watercraft and motorcycles. Some seasonal jobs, especially at tour outfitters, run only for the
          winter.
        </p>
        <h3>Do I need a certification to fix snowmobiles?</h3>
        <p>
          No license is required to work as a snowmobile mechanic in general, but manufacturer certifications help you get
          hired at dealerships and are needed for warranty work. A school certificate or degree can also shorten the
          learning curve.
        </p>
        <h3>How long does it take to become a snowmobile mechanic?</h3>
        <p>
          Programs range from under a year to about two years. Many people start in a shop right away as a setup tech and
          learn while they train. According to the BLS, getting fully competent as a small engine mechanic can take from
          several months to three years, depending on the work.
        </p>
        <h3>Is a snowmobile mechanic the same as a powersports technician?</h3>
        <p>
          Mostly, yes. In job listings, snowmobile work is usually part of a broader powersports technician role, so
          search for both titles.
        </p>

        <h2>Find snowmobile mechanic jobs on Alluride</h2>
        <p>
          Ready to wrench? Browse <Link href="/jobs/category/mechanic-technician">mechanic and technician jobs</Link> or
          the whole <Link href="/jobs/role/technician">technician group</Link>, and look for listings in snow country that
          mention sleds. Then <Link href="/talent">create a free talent profile</Link> with your skills, brands and
          certifications so shops and outfitters can find you before the first snow.
        </p>
      </>
    ),
  },
  {
    slug: "harley-davidson-dealership-jobs",
    title: "Harley-Davidson Jobs: Dealership Roles, Pay & Training",
    tag: "Career path",
    tone: "navy",
    description:
      "Harley-Davidson jobs at dealerships: technician, service advisor, Fit Specialist, parts and MotorClothes roles, how pay works and how to get hired.",
    published: "2026-12-03",
    readMinutes: 7,
    answer:
      "Harley-Davidson dealerships hire motorcycle technicians, service advisors (service writers), Fit Specialists and other sales staff, parts associates, MotorClothes apparel associates, lot porters or lot technicians, finance (F&I) staff and managers. Most of these jobs are at independently owned Harley-Davidson dealerships that hire their own people, while corporate jobs at Harley-Davidson Motor Company are posted on Harley-Davidson's own careers site.",
    video: HARLEY_VIDEO,
    Body: () => (
      <>
        <p>
          For a lot of riders, working at a Harley-Davidson dealership sounds like the dream: bikes all day, a loyal
          community and customers who love to talk about their next ride. The good news is that a dealership has far more
          jobs than you might think, and several of them don&apos;t need years of experience. Here&apos;s a plain guide to
          the roles, how pay works and how people get hired.
        </p>

        <YouTubeShort video={HARLEY_VIDEO} />

        <h2>Harley-Davidson jobs: dealership vs. corporate</h2>
        <p>
          When people search for &quot;Harley-Davidson jobs&quot;, they usually mean one of two very different things.
        </p>
        <ul>
          <li>
            <strong>Dealership jobs.</strong> Harley-Davidson dealerships are independently owned businesses. Each one hires
            its own technicians, sales staff, parts and apparel teams and managers, and sets its own pay and benefits.
            This is where most of the hands-on, customer-facing jobs are.
          </li>
          <li>
            <strong>Corporate jobs.</strong> Roles at Harley-Davidson Motor Company itself, such as engineering, design,
            marketing and other headquarters work in Milwaukee and elsewhere, are posted on Harley-Davidson&apos;s own
            careers site.
          </li>
        </ul>
        <p>
          This guide focuses on the dealership side. If you&apos;re curious how dealer jobs compare with working for a
          brand, our <Link href="/resources/motorcycle-industry-jobs-guide">motorcycle industry jobs guide</Link> covers the
          bigger picture.
        </p>

        <h2>Harley-Davidson dealership jobs, role by role</h2>
        <p>
          These are the roles we see most often in real Harley-Davidson dealership listings on Alluride. Titles vary a bit
          from store to store, so read the duties, not just the job title.
        </p>

        <h3>Harley-Davidson motorcycle technician</h3>
        <p>
          Technicians service, diagnose and repair motorcycles, from routine maintenance and tire changes to electrical
          problems and engine work. Dealers hire both experienced (sometimes called advanced) techs and entry-level techs
          who are still building skills. Many shops pay techs on a flat-rate plan, which we explain in{" "}
          <Link href="/resources/what-a-flat-rate-technician-really-earns-and-how-to-earn-more">
            what a flat-rate technician really earns
          </Link>
          .
        </p>

        <h3>Service advisor (service writer)</h3>
        <p>
          The service advisor is the link between the rider and the shop. You greet customers, write up repair orders,
          explain recommended work in plain language, keep riders updated and help schedule the bays. It suits people who
          are organized, calm under pressure and good on the phone. Get ready with our{" "}
          <Link href="/resources/service-advisor-interview-questions-answered">
            service advisor interview questions
          </Link>
          .
        </p>

        <h3>Fit Specialist and motorcycle sales</h3>
        <p>
          Many Harley-Davidson dealers call their sales staff <strong>Fit Specialists</strong>. The focus is on fitting
          each rider to the right motorcycle, from seat height and reach to riding style, and on giving them a great
          experience in the store. You&apos;ll also see the more traditional title of motorcycle sales associate. Sales pay
          often includes commission.
        </p>

        <h3>Parts associate</h3>
        <p>
          Parts associates look up and sell parts and accessories at the counter, support the service department and keep
          inventory in order. It&apos;s a great way to learn the bikes inside out. Our guide to{" "}
          <Link href="/resources/parts-counter-jobs-at-powersports-dealerships">parts counter jobs</Link> explains what
          the work looks like.
        </p>

        <h3>MotorClothes associate and manager</h3>
        <p>
          MotorClothes is Harley-Davidson&apos;s apparel and riding gear line, and most dealerships have a MotorClothes
          department. Associates help customers find riding gear, helmets and clothing, set up displays and handle sales.
          MotorClothes managers run the department, including ordering, merchandising and the team. Retail experience
          carries over well here.
        </p>

        <h3>Lot porter or lot technician</h3>
        <p>
          Lot porters (sometimes called lot technicians) move, clean and stage motorcycles, help with deliveries and
          keep the showroom and lot looking sharp. Some help with new bike setup. It&apos;s one of the most common ways
          into a dealership, and a motorcycle endorsement is a big plus since you&apos;ll be moving bikes.
        </p>

        <h3>Finance (F&amp;I) and management</h3>
        <p>
          Finance and insurance (F&amp;I) staff help buyers with loans, protection plans and paperwork after the sale.
          Dealerships also hire service managers, parts managers, sales managers and general managers. These roles
          usually go to people with dealership experience, often promoted from within.
        </p>

        <h2>How to become a Harley-Davidson technician</h2>
        <p>There are two main routes into the service bay, and many techs mix both.</p>
        <ol>
          <li>
            <strong>Technical school.</strong> MMI (Motorcycle Mechanics Institute, part of Universal Technical Institute)
            offers Harley-Davidson-specific training that students take after completing a core motorcycle technician
            program. Program length, cost and campus options change, so check the current details directly with the school.
          </li>
          <li>
            <strong>Start in the shop.</strong> Some techs begin as lot porters, setup techs or shop helpers and learn on the
            job. Real listings often ask for &quot;factory authorized formal training programs such as MMI Service School or
            equivalent work experience&quot;, so solid hands-on experience can count too.
          </li>
          <li>
            <strong>Get the basics in place.</strong> Listings commonly ask for your own tools, a valid driver&apos;s license
            and a motorcycle endorsement for test rides.
          </li>
          <li>
            <strong>Keep training once you&apos;re hired.</strong> Dealers support Harley-Davidson&apos;s own technician
            training, and technicians can progress through its training levels over time. Some listings mention paid
            training.
          </li>
        </ol>
        <p>
          For a deeper look at school vs. on-the-job learning, tools and timelines, read{" "}
          <Link href="/resources/how-to-become-a-motorcycle-technician">how to become a motorcycle technician</Link>, then
          browse open <Link href="/jobs/role/technician">technician jobs</Link>.
        </p>

        <h2>What Harley-Davidson dealers look for</h2>
        <p>Every store is different, but the same things come up again and again:</p>
        <ul>
          <li>
            <strong>A passion for riding and the Harley-Davidson community.</strong> Customers often see the dealership as
            their home base. Staff who ride and join in on events fit right in.
          </li>
          <li>
            <strong>Customer service.</strong> Whether you&apos;re at the service desk or the parts counter, you&apos;re
            helping riders with something they care about.
          </li>
          <li>
            <strong>A motorcycle endorsement.</strong> It&apos;s often required for technicians and helpful for sales staff
            and porters, so you can move and test-ride bikes.
          </li>
          <li>
            <strong>Weekend availability.</strong> Saturdays are busy, and riding season is the busiest time of year in most
            regions.
          </li>
        </ul>

        <h2>Harley-Davidson dealership pay and benefits</h2>
        <p>
          Pay varies a lot by role, region and pay plan. Many roles are hourly, technicians are often paid flat rate, and
          sales and F&amp;I usually include commission. Because every dealership sets its own pay, be wary of any single
          number you see quoted online.
        </p>
        <p>
          For real numbers, our <Link href="/pay-guide">powersports pay guide</Link> shows pay from actual listings on
          Alluride, by role. When you look at a specific job, ask how the pay plan works, not just the headline rate.
        </p>
        <p>
          On benefits, Harley-Davidson dealership listings we&apos;ve seen often include employee discounts, paid training,
          a 401(k) with a company match, medical, dental and vision insurance and paid time off. Check each listing, since
          every dealer&apos;s package is different.
        </p>

        <h2>How to get hired at a Harley-Davidson dealership</h2>
        <ol>
          <li>
            <strong>Pick your way in.</strong> No experience? Lot porter, MotorClothes associate and parts associate are
            common entry points. From there, people move into service, sales or management.
          </li>
          <li>
            <strong>Tune your resume.</strong> Put your riding, your endorsement, any tech training and your customer
            service experience near the top. Retail, restaurant and car dealership experience all count.
          </li>
          <li>
            <strong>Find the openings.</strong> Search{" "}
            <Link href="/jobs?q=Harley-Davidson">Harley-Davidson dealership jobs on Alluride</Link>, or browse by role:{" "}
            <Link href="/jobs/role/service-advisor">service jobs</Link>,{" "}
            <Link href="/jobs/role/dealership-sales">sales jobs</Link> and{" "}
            <Link href="/jobs/role/parts-accessories">parts and accessories jobs</Link>.
          </li>
          <li>
            <strong>Visit the dealership.</strong> Stop by on a quieter weekday, buy a coffee or a part, and ask for the
            manager of the department you want. A friendly face sticks in people&apos;s minds.
          </li>
          <li>
            <strong>Ride.</strong> Go to dealership events and group rides. It&apos;s how you meet the team, and it shows
            you&apos;re part of the community.
          </li>
          <li>
            <strong>Let dealers find you.</strong>{" "}
            <Link href="/talent">Create a talent profile so dealers can find you</Link>, and set up{" "}
            <Link href="/alerts">job alerts</Link> to get new openings by email.
          </li>
        </ol>
        <p>
          You can also look up Harley-Davidson dealerships on Alluride, such as{" "}
          <Link href="/companies/harley-davidson-of-scottsdale">Harley-Davidson of Scottsdale</Link>,{" "}
          <Link href="/companies/volcano-harley-davidson">Volcano Harley-Davidson</Link>,{" "}
          <Link href="/companies/northwest-harley-davidson">Northwest Harley-Davidson</Link> and{" "}
          <Link href="/companies/stonewall-harley-davidson">Stonewall Harley-Davidson</Link>, and follow them to hear about
          new jobs.
        </p>

        <h2>Common questions</h2>
        <h3>Do I need to ride a Harley to work at a dealership?</h3>
        <p>
          No. Dealers value riding experience and a love of the community, but you don&apos;t need to own a Harley. A
          motorcycle endorsement helps in many roles and is often required for technicians.
        </p>
        <h3>Do Harley-Davidson dealerships hire without experience?</h3>
        <p>
          Many do, for roles like lot porter, MotorClothes associate and parts associate. Customer service experience, a
          good attitude and weekend availability go a long way.
        </p>
        <h3>How do I become a Harley-Davidson technician?</h3>
        <p>
          Most techs complete motorcycle technician training, such as a core program followed by Harley-Davidson-specific
          training at a school like MMI, or build equivalent experience in a shop. Then they keep training through
          Harley-Davidson&apos;s technician program once hired.
        </p>
        <h3>Where can I find Harley-Davidson jobs near me?</h3>
        <p>
          Search <Link href="/jobs?q=Harley-Davidson">Harley-Davidson dealership jobs on Alluride</Link>, check{" "}
          <Link href="/jobs/near-me">motorcycle shops hiring near you</Link>, and visit the dealerships in your area.
        </p>

        <h2>Find your next ride</h2>
        <p>
          Ready to look? Browse all <Link href="/jobs">motorcycle industry jobs</Link> on Alluride, or check what&apos;s open
          near you today.
        </p>
        <p>
          <em>
            Alluride is an independent job board and isn&apos;t affiliated with Harley-Davidson. Harley-Davidson and its
            logos are trademarks of H-D U.S.A., LLC.
          </em>
        </p>
      </>
    ),
  },
  {
    slug: "free-volunteer-listings-for-motorcycle-nonprofits",
    title: "Free Volunteer Listings for Motorcycle Nonprofits",
    tag: "Community",
    tone: "lime",
    description:
      "Alluride offers free volunteer listings to verified 501(c) motorcycle and powersports nonprofits. Here's who qualifies and how to post your first role.",
    published: "2026-11-30",
    readMinutes: 5,
    answer:
      "Yes. Motorcycle and powersports nonprofits that Alluride has verified as 501(c) organizations can post volunteer roles on Alluride for free. To start, create a free employer account, set up your organization's profile and send us your EIN through the contact form. Once we've verified it, you can publish volunteer roles at no cost.",
    Body: () => (
      <>
        <p>
          Charity rides, rider-support groups, trail crews and safety events all run on volunteers. Finding the right people
          usually means word of mouth, a flyer at the dealership and a lot of group texts. We built free volunteer listings
          to make that part a little easier.
        </p>
        {/* ERIC: add a sentence on why the riding community matters to you */}

        <h2>Why volunteer listings matter to us</h2>
        <p>
          Alluride launched in November 2026 as a job board built only for the motorcycle and powersports industry. But the
          industry isn&apos;t just dealerships and brands. It&apos;s also the nonprofits and clubs that raise money, help
          riders in need, keep trails open and teach people to ride safely.
        </p>
        <p>
          Those groups already reach the people who browse Alluride: riders who care about the sport. So it made sense to
          give them a place to ask for help, at no cost.
        </p>

        <h2>What nonprofits get with a free volunteer listing</h2>
        <p>A volunteer role on Alluride works much like a paid job post:</p>
        <ul>
          <li><strong>Its own page on Alluride</strong> describing the role, the time it takes and where it happens.</li>
          <li>
            <strong>A spot on the Volunteer page.</strong> Your role shows on{" "}
            <Link href="/volunteer">motorcycle volunteer opportunities</Link> and in matching job lists.
          </li>
          <li>
            <strong>Marked as a volunteer role</strong> in the behind-the-scenes details Google reads for its job search, so
            it&apos;s described correctly if Google picks it up.
          </li>
          <li>
            <strong>Sign-ups in your dashboard.</strong> Each sign-up lands in your Alluride dashboard with the
            person&apos;s contact details, and you get an email for every new one.
          </li>
          <li>
            <strong>A profile in the directory.</strong> Your organization appears in the{" "}
            <Link href="/companies">companies directory</Link> under &quot;Nonprofits &amp; clubs&quot;.
          </li>
        </ul>
        <p>
          If you take volunteers all year, ask us to turn on <strong>&quot;Volunteer any time&quot;</strong> sign-ups. They
          show on the Volunteer page, so riders can raise their hand even when you don&apos;t have a specific role posted.
        </p>

        <h2>Who qualifies for free volunteer listings?</h2>
        <p>
          Free volunteer posting is for motorcycle and powersports nonprofits that Alluride has verified as 501(c)
          organizations. That can include charity ride organizers, veteran and rider-support groups, trail and
          riding-access groups, rider safety and training groups, and clubs that are registered nonprofits.
        </p>
        <p>
          We check every organization&apos;s EIN (its federal tax ID number) with the IRS Tax Exempt Organization Search
          before turning on free volunteer posting. It&apos;s a quick step that keeps the Volunteer page trustworthy for
          riders.
        </p>
        <h3>Why can&apos;t businesses post unpaid roles?</h3>
        <p>
          Unpaid work for a business isn&apos;t volunteering, it&apos;s a job without a paycheck. So on Alluride, only
          verified nonprofits can post volunteer roles. Businesses are welcome to post paid jobs on the regular plans.
        </p>

        <h2>How to post a free volunteer role</h2>
        <ol>
          <li>
            <strong>Create a free employer account.</strong> Go to{" "}
            <Link href="/employer/sign-in">employer sign-in</Link> and enter your email. We&apos;ll send you a sign-in
            link, so there&apos;s no password to remember.
          </li>
          <li>
            <strong>Set up your organization&apos;s profile.</strong> Add your organization&apos;s details so riders know who
            you are and what you do.
          </li>
          <li>
            <strong>Send us your EIN.</strong> Use the <Link href="/contact">contact form</Link> and include your
            organization&apos;s name and EIN so we can look it up.
          </li>
          <li>
            <strong>Write and publish your role.</strong> Once you&apos;re verified, write the role, choose{" "}
            <strong>Volunteer</strong> as the job type and publish it at no cost.
          </li>
        </ol>

        <h2>Volunteer roles that work well</h2>
        <p>
          Specific roles get better sign-ups than a general &quot;we need help&quot;. Say what the person will do, when, where
          and for how long. Some ideas:
        </p>
        <ul>
          <li><strong>Charity ride and event staff:</strong> registration, route marshals, sweep riders, parking.</li>
          <li><strong>Rider support and mentoring:</strong> helping riders in your community or program.</li>
          <li><strong>Fundraising and sponsorship help:</strong> reaching out to local businesses and donors.</li>
          <li><strong>Trail work and riding-access projects:</strong> build days, cleanups and maintenance.</li>
          <li><strong>Safety and training events:</strong> setup, check-in and helping instructors.</li>
          <li><strong>Social media, photo and video:</strong> covering rides and events and telling your story.</li>
          <li><strong>Admin help:</strong> emails, spreadsheets, scheduling and keeping things organized.</li>
        </ul>
        <p>
          Mention anything a volunteer needs to bring or have, like their own bike, a motorcycle endorsement or riding gear,
          so people can tell right away if it fits.
        </p>

        <h2>For riders who want to volunteer</h2>
        <p>
          Volunteering is one of the easiest ways to meet people in the riding community, give something back and spend
          more time around bikes. Browse{" "}
          <Link href="/volunteer">motorcycle volunteer opportunities</Link>, sign up for a role that fits your schedule, and
          the organization will get your details.
        </p>
        <p>
          Looking for paid work too? Browse <Link href="/jobs">motorcycle industry jobs</Link> or set up{" "}
          <Link href="/alerts">job alerts</Link> to get new openings by email.
        </p>

        <h2>Let&apos;s work together</h2>
        <p>
          We&apos;d like to hear from motorcycle and powersports nonprofits and clubs. If you have ideas for events, volunteer
          needs you&apos;d like to share, or want help spreading the word to riders, tell us through the{" "}
          <Link href="/contact">contact form</Link>. We&apos;re new, and we want to get this right with the people who
          know the community best.
        </p>

        <h2>Common questions</h2>
        <h3>Is it really free?</h3>
        <p>
          Yes. Volunteer roles from verified 501(c) motorcycle and powersports nonprofits cost nothing to post.
        </p>
        <h3>Can a riding club post volunteer roles?</h3>
        <p>
          Only if the club is a registered 501(c) nonprofit and we can verify its EIN. Clubs that aren&apos;t registered
          nonprofits can&apos;t post unpaid roles.
        </p>
        <h3>How long does verification take?</h3>
        <p>
          We check each EIN by hand, usually within a few business days. If we need anything else, we&apos;ll get in
          touch.
        </p>
        <h3>Can nonprofits post paid jobs too?</h3>
        <p>
          Yes. Paid jobs, like an event coordinator or program manager, use the regular employer plans, the same as any
          other employer.
        </p>

        <h2>Post your first volunteer role</h2>
        <p>
          Ready to find helpers for your next ride or project?{" "}
          <Link href="/employer/sign-in">Create your free employer account</Link>, send us your EIN, and your first volunteer
          role can be live once you&apos;re verified.
        </p>
      </>
    ),
  },
  {
    slug: "motorcycle-industry-jobs-guide",
    title: "Motorcycle Industry Jobs: Roles, Pay and How to Get Hired",
    tag: "Getting started",
    tone: "violet",
    description:
      "The main kinds of motorcycle industry jobs, from techs and service advisors to sales, marketing and warehouse roles, how pay works and how to get hired.",
    published: "2026-11-29",
    readMinutes: 6,
    answer:
      "Motorcycle industry jobs fall into nine main families: mechanics and technicians, service and customer service, parts and retail, sales, management, finance and office, product and engineering, marketing and media, and operations and warehouse. You'll find them at dealerships, OEM brands, aftermarket parts and gear makers, distributors and racing teams, and many have entry-level doors that don't require a degree.",
    Body: () => (
      <>
        <p>
          If you ride, there&apos;s a good chance you&apos;ve wondered what it would be like to work around bikes all day.
          The good news: the industry is bigger than the service bay. Here&apos;s a plain map of the main roles, how pay
          usually works, and how people actually get their first job.
        </p>

        <h2>Where motorcycle industry jobs are</h2>
        <p>
          Most jobs sit in one of a few kinds of companies. Knowing them helps you search smarter.
        </p>
        <ul>
          <li><strong>Dealerships:</strong> sell and service street bikes, dirt bikes, ATVs, side-by-sides and often watercraft and snowmobiles. They&apos;re in almost every region.</li>
          <li><strong>OEM brands (manufacturers):</strong> design, build and market the machines, and support their dealer networks.</li>
          <li><strong>Aftermarket parts and gear makers:</strong> exhausts, suspension, helmets, riding apparel, luggage and accessories.</li>
          <li><strong>Distributors:</strong> move parts and accessories from makers to dealers and shops, with big warehouse and sales teams.</li>
          <li><strong>Racing and events:</strong> race teams, series, tracks and event companies, plus media that covers them.</li>
        </ul>
        <p>
          You can explore employers by type in the <Link href="/companies">companies directory</Link>. For a closer look at
          the two biggest sides, read{" "}
          <Link href="/resources/dealership-or-factory-choosing-your-first-move-in-the-industry">
            dealership or factory? Choosing your first move
          </Link>
          .
        </p>

        <h2>What jobs are in the motorcycle industry?</h2>
        <p>
          Alluride sorts every job into nine groups. Here&apos;s what the work looks like in each, and where you&apos;ll usually
          find it.
        </p>

        <h3>Mechanics &amp; Technicians</h3>
        <p>
          Techs service, set up, diagnose and repair machines, mostly at dealerships and independent shops, and also on race
          teams and at brands in testing and tech support. Start with{" "}
          <Link href="/resources/how-to-become-a-motorcycle-technician">how to become a motorcycle technician</Link>, then
          browse <Link href="/jobs/role/technician">mechanic and technician jobs</Link>.
        </p>

        <h3>Service &amp; Customer Service</h3>
        <p>
          Service advisors (service writers) are the link between riders and the shop: they write repair orders, explain
          work and keep jobs on schedule. Brands and gear companies also hire customer service teams for orders, warranty
          and tech questions. See{" "}
          <Link href="/jobs/role/service-advisor">service and customer service jobs</Link>.
        </p>

        <h3>Parts, Accessories &amp; Retail</h3>
        <p>
          Parts staff look up and order the right parts for riders and techs, while accessories and apparel staff help
          riders choose gear. You&apos;ll find these roles at dealers and in gear company retail stores. More in{" "}
          <Link href="/resources/parts-counter-jobs-at-powersports-dealerships">parts counter jobs explained</Link> and{" "}
          <Link href="/jobs/role/parts-accessories">parts, accessories and retail jobs</Link>.
        </p>

        <h3>Sales</h3>
        <p>
          Dealership sales staff help riders find and buy the right machine. On the brand and distributor side, inside and
          outside sales reps sell to dealers and shops, often across a territory. See{" "}
          <Link href="/jobs/role/dealership-sales">sales jobs</Link>.
        </p>

        <h3>Management</h3>
        <p>
          Service, parts, sales and general managers run departments and whole stores. Most got there by working up from the
          floor, the counter or the bay. Browse <Link href="/jobs/role/dealer-management">management jobs</Link>.
        </p>

        <h3>Finance, HR &amp; Office</h3>
        <p>
          This covers dealership F&amp;I (finance and insurance) managers who arrange loans and protection plans, plus
          accounting, HR, IT, legal and office admin at dealers and brands. See{" "}
          <Link href="/jobs/role/finance">finance, HR and office jobs</Link>.
        </p>

        <h3>Product, Design &amp; Engineering</h3>
        <p>
          Engineers, product managers, designers and quality staff create and test the machines, parts and gear. These jobs
          are mostly at OEM brands and aftermarket and apparel companies. Browse{" "}
          <Link href="/jobs/role/engineering-design">product, design and engineering jobs</Link>.
        </p>

        <h3>Marketing &amp; Media</h3>
        <p>
          Brand managers, social media and eCommerce staff, designers, writers and athlete managers tell the story of a
          brand or dealer. Look at brands, gear companies, race teams and industry media. See{" "}
          <Link href="/jobs/role/marketing-brand">marketing and media jobs</Link>.
        </p>

        <h3>Operations, Warehouse &amp; Logistics</h3>
        <p>
          Lot porters, delivery drivers, warehouse, inventory, purchasing, supply chain and production staff keep machines and
          parts moving. Distributors and manufacturers hire many of these, and dealers hire porters. Browse{" "}
          <Link href="/jobs/role/operations">operations, warehouse and logistics jobs</Link>.
        </p>

        <h2>What do motorcycle industry jobs pay?</h2>
        <p>
          It depends on the role, the region, the employer and, a lot, on the <strong>pay plan</strong>. Two jobs with the
          same title can pay very differently depending on how pay is built.
        </p>
        <ul>
          <li><strong>Hourly or salary:</strong> common for office, warehouse, customer service and most brand-side roles.</li>
          <li>
            <strong>Flat rate:</strong> many dealership technicians are paid for the labor hours a job is booked at, not the
            hours on the clock. Here&apos;s{" "}
            <Link href="/resources/what-a-flat-rate-technician-really-earns-and-how-to-earn-more">
              how flat-rate pay really works
            </Link>
            .
          </li>
          <li><strong>Commission:</strong> sales roles often include commission on top of (or instead of) a base, and some service and parts roles add bonuses.</li>
        </ul>
        <p>
          For current ranges, see the{" "}
          <Link href="/pay-guide">motorcycle industry pay guide, built from real Alluride listings</Link>. When you talk to
          an employer, always ask how pay is calculated, whether there&apos;s a guaranteed minimum, and how busy and slow
          seasons affect it.
        </p>

        <h2>How to get hired in the motorcycle industry</h2>
        <p>
          You don&apos;t need to know someone or have a degree to get in. These are the most common doors:
        </p>
        <ol>
          <li>
            <strong>Start as a lot porter or setup helper.</strong> Moving, washing and prepping units gets you inside a
            dealership, and many techs and managers started there. See{" "}
            <Link href="/jobs/category/dealer-lot-porter">lot porter jobs</Link>.
          </li>
          <li><strong>Work the parts counter.</strong> It teaches you products, customers and how the shop runs, and it leads to parts manager, service advisor and brand-side roles.</li>
          <li><strong>Go to tech school.</strong> A motorcycle or powersports technician program gives you a structured start in the shop.</li>
          <li><strong>Bring transferable skills.</strong> Car dealership, retail, warehouse, customer service, marketing and engineering experience all carry over. Explain how in your application.</li>
        </ol>
        <p>A few tips that help in any role:</p>
        <ul>
          <li><strong>Mention your riding.</strong> Knowing the machines and the culture is a real plus.</li>
          <li><strong>Be ready for the season.</strong> Spring and summer are busy at dealers in most regions, and weekends are common.</li>
          <li><strong>Prepare for the interview.</strong> For front-of-shop roles, our <Link href="/resources/service-advisor-interview-questions-answered">service advisor interview questions</Link> are a good warm-up.</li>
          <li><strong>Follow up</strong> a few days after you apply with a short, polite message.</li>
        </ul>

        <h2>Where to find motorcycle industry jobs</h2>
        <p>
          General job sites bury powersports roles under car and retail listings. Alluride is built only for this industry,
          so every listing is from a dealership, brand, parts or gear company, distributor or racing business.
        </p>
        <ul>
          <li>Browse all <Link href="/jobs">motorcycle industry jobs</Link> and filter by role or location.</li>
          <li>Look up employers you&apos;d like to work for in the <Link href="/companies">companies directory</Link>. Some take general applications even without an opening.</li>
          <li>Get new jobs by email with <Link href="/alerts">weekly job alerts</Link>.</li>
          <li>Check employers&apos; own careers pages and stop by local dealers at a quiet time to introduce yourself.</li>
        </ul>

        <h2>Common questions</h2>
        <h3>Do I need experience to work in the motorcycle industry?</h3>
        <p>
          Not always. Lot porter, setup, parts counter, warehouse and retail roles are often open to people the employer is
          willing to train. Riding experience and a good attitude go a long way.
        </p>
        <h3>Do I need to ride to work in the industry?</h3>
        <p>
          It isn&apos;t required for every job, but it helps. Techs usually need a motorcycle endorsement for test rides, and
          riders tend to connect more easily with customers and products.
        </p>
        <h3>Can I work for a motorcycle brand without being a mechanic?</h3>
        <p>
          Yes. Brands hire for engineering, design, marketing, customer service, sales, finance, IT and warehouse roles,
          alongside technical training and support jobs.
        </p>

        <h2>Find your next ride</h2>
        <p>
          Ready to look? Browse all <Link href="/jobs">motorcycle industry jobs</Link> on Alluride, or set up{" "}
          <Link href="/alerts">job alerts</Link> so new openings come to you.
        </p>
      </>
    ),
  },
  {
    slug: "how-to-become-a-motorcycle-technician",
    title: "How to become a motorcycle technician",
    tag: "Career path",
    tone: "lime",
    description:
      "The two main paths into motorcycle tech work, school or on the job, plus manufacturer training, building a tool kit and landing your first shop job.",
    published: "2026-11-28",
    readMinutes: 5,
    answer:
      "Most people become motorcycle technicians in one of two ways: they finish a motorcycle or powersports technician program at a technical school, or they start at a dealership as a lot porter, setup tech or apprentice and learn on the job. Either way, you keep growing through manufacturer training, build your own hand tool kit over time, and work up from basic service to diagnostics.",
    Body: () => (
      <>
        <h2>What does a motorcycle technician do?</h2>
        <p>
          A motorcycle technician (or powersports tech) keeps machines running: street bikes, dirt bikes, ATVs,
          side-by-sides, and at many dealers, watercraft and snowmobiles too. The work runs from simple to seriously
          technical.
        </p>
        <ul>
          <li><strong>Service:</strong> oil changes, tires, chains and sprockets, brakes, valve adjustments and scheduled maintenance.</li>
          <li><strong>Setup and predelivery:</strong> uncrating new units, assembling them and checking everything before a customer rides away.</li>
          <li><strong>Diagnostics:</strong> tracking down electrical faults, fuel injection problems and warning lights, often with the manufacturer&apos;s software.</li>
          <li><strong>Repairs and warranty work:</strong> engine, transmission, suspension and electrical jobs, documented the way the manufacturer requires.</li>
          <li><strong>Accessory installs:</strong> exhausts, lighting, luggage, winches, plows and more.</li>
        </ul>
        <p>
          Most techs work at dealerships or independent shops, usually paid hourly or on flat rate. If flat rate is new
          to you, read{" "}
          <Link href="/resources/what-a-flat-rate-technician-really-earns-and-how-to-earn-more">
            what a flat-rate technician really earns
          </Link>{" "}
          before your first interview.
        </p>

        <h2>Path 1: Technical school</h2>
        <p>
          Many techs start with a motorcycle or powersports technician program at a technical school or community
          college. The U.S. Bureau of Labor Statistics notes that motorcycle mechanics typically complete a
          postsecondary program in motorcycle repair, and that employers tend to prefer these graduates because they
          usually need less on-the-job training.
        </p>
        <p>School can make sense if you:</p>
        <ul>
          <li>Want a structured start, with theory, shop time and electrical basics covered in order.</li>
          <li>Have little hands-on experience and want something on paper that shows employers you&apos;re serious.</li>
          <li>Want exposure to several brands and types of machines before you pick a direction.</li>
        </ul>
        <p>
          Programs differ a lot in length, cost and what they include, so compare a few. Ask how much time is spent in
          the shop versus the classroom, which brands&apos; training is built in, and where recent graduates work now.
        </p>

        <h2>Path 2: Learning on the job</h2>
        <p>
          The other classic route starts in the dealership itself. Plenty of techs began as a{" "}
          <Link href="/jobs/category/dealer-lot-porter">lot porter</Link>, a setup tech or a shop helper: washing bikes,
          moving units, assembling new machines and helping the techs. Show up, learn fast and ask questions, and a good
          service manager will start handing you real work.
        </p>
        <p>This route can suit you if you:</p>
        <ul>
          <li>Already wrench on your own bikes and learn best by doing.</li>
          <li>Want to earn a paycheck from day one instead of paying tuition first.</li>
          <li>Have a dealer nearby willing to train someone with the right attitude.</li>
        </ul>
        <p>
          Be honest with the manager that you want to become a tech. Ask whether they offer an apprenticeship, pair new
          people with a senior tech, or pay for training. Some people combine both paths: they work at a dealer while
          taking classes.
        </p>

        <h2>Manufacturer training and certifications</h2>
        <p>
          Once you&apos;re in a shop, the learning keeps going. Brands run their own technician training, online and in
          person, on their models, systems and diagnostic tools. According to the Bureau of Labor Statistics, employers
          often send mechanics to courses run by manufacturers or dealers, and those courses are often required before a
          tech can do warranty and manufacturer-specific work.
        </p>
        <p>
          Training levels and names differ by brand, so ask any dealer you talk to which brands they carry and how they
          handle training. Certifications aren&apos;t always required to get hired, but they show what you can do and can
          open the door to higher-value work.
        </p>
        <p>
          One more practical point: the BLS also notes motorcycle mechanics usually need a driver&apos;s license with a
          motorcycle endorsement, since you&apos;ll be test riding customers&apos; bikes. If you don&apos;t have yours yet, put it on
          the list.
        </p>

        <h2>Building your tool kit</h2>
        <p>
          In most shops the dealer provides the big, expensive equipment (lifts, diagnostic tools, tire machines), while
          techs bring their own hand tools. The BLS describes the same split. Your kit grows over your whole career, so
          you don&apos;t need everything on day one.
        </p>
        <ol>
          <li><strong>Start with the basics:</strong> quality metric sockets and wrenches, screwdrivers, pliers, hex and Torx bits, a torque wrench and a decent multimeter.</li>
          <li><strong>Buy for the work you actually do.</strong> Let real jobs tell you what&apos;s missing instead of buying a giant set up front.</li>
          <li><strong>Be careful with tool truck credit.</strong> Weekly payments add up fast. Know the total cost before you sign.</li>
          <li><strong>Ask about help.</strong> Some employers and schools offer tool allowances or student discounts. It never hurts to ask.</li>
        </ol>

        <h2>What your first tech job looks like</h2>
        <p>
          Expect to start with the simpler work: setups, predelivery inspections, tires, oil services and basic
          maintenance. That&apos;s normal, and it&apos;s where you build speed and the shop&apos;s trust. As you prove yourself,
          you&apos;ll get more diagnostic and repair work.
        </p>
        <p>
          Spring and summer are the busy season in most regions, so many shops hire ahead of it. Winter can be slower, which
          is a good time to finish training modules.
        </p>

        <h2>How to stand out when you apply</h2>
        <ul>
          <li><strong>Show your hands-on experience.</strong> Your own bikes, race support, friends&apos; machines and small engine work all count. Photos of projects help.</li>
          <li><strong>List training and licenses</strong>, including your motorcycle endorsement and any manufacturer modules you&apos;ve finished.</li>
          <li><strong>Be clean and careful.</strong> Service managers care about techs who treat customers&apos; machines with respect and keep a tidy bay.</li>
          <li><strong>Ask good questions</strong> about training, how work is dispatched and how pay works. It shows you&apos;re thinking long term.</li>
          <li><strong>Follow up.</strong> A short, polite message a few days after applying keeps you on the manager&apos;s radar.</li>
        </ul>

        <h2>Find technician jobs on Alluride</h2>
        <p>
          Ready to start? Browse{" "}
          <Link href="/jobs/category/mechanic-technician">mechanic and technician jobs</Link>, or see everything in{" "}
          <Link href="/jobs/role/technician">mechanics and technicians</Link>, including entry-level and setup roles.
          Many listings show pay, so you can compare offers near you.
        </p>
      </>
    ),
  },
  {
    slug: "parts-counter-jobs-at-powersports-dealerships",
    title: "Parts counter jobs at powersports dealerships: what they are and how to get hired",
    tag: "Getting started",
    tone: "navy",
    description:
      "What a powersports parts counter job involves, the skills dealers look for, the path to parts manager, and how to get hired with little experience.",
    published: "2026-11-28",
    readMinutes: 4,
    answer:
      "A parts counter job at a powersports dealership means finding the right part for each customer and technician: looking up OEM parts by VIN or model in the manufacturer's catalog, ordering and tracking special orders, selling accessories and gear, and keeping the service department supplied. Dealers hire for organization, attention to detail and friendly customer service, so it's a common entry point into the industry.",
    Body: () => (
      <>
        <h2>What does a parts counter person do?</h2>
        <p>
          The parts department keeps the whole dealership moving. Riders come to the counter for parts and accessories,
          and technicians come for what they need to finish the jobs on their lifts. A parts specialist (also called parts
          counter person, parts associate or parts sales) makes sure both get the right thing, fast.
        </p>
        <p>A typical day might include:</p>
        <ul>
          <li><strong>Looking up OEM parts.</strong> Using the VIN or the year, make and model to find the exact part in the manufacturer&apos;s parts catalog and diagrams.</li>
          <li><strong>Ordering and receiving.</strong> Placing stock and special orders, checking in shipments and putting parts away in the right bin.</li>
          <li><strong>Special orders.</strong> Taking deposits, tracking orders and calling customers when their parts arrive.</li>
          <li><strong>Selling accessories and gear.</strong> Helmets, riding gear, luggage, exhausts and other add-ons, often alongside the accessories team.</li>
          <li><strong>Supporting service.</strong> Pulling parts for repair orders, quoting parts for estimates and helping with warranty part returns.</li>
          <li><strong>Phones and online orders.</strong> Answering &quot;do you have it in stock?&quot; calls and handling orders that come in by email or online.</li>
        </ul>

        <h2>Skills that matter most</h2>
        <p>
          You don&apos;t need to be a mechanic, but knowing your way around a motorcycle or ATV helps a lot. Beyond that,
          dealers usually look for:
        </p>
        <ul>
          <li><strong>Attention to detail.</strong> One wrong digit in a part number means the wrong part, a delayed repair and an unhappy rider.</li>
          <li><strong>Organization.</strong> Bins, special orders, returns and back orders all need tracking.</li>
          <li><strong>Customer service.</strong> Some customers know exactly what they want; others describe &quot;that little round thing near the brake.&quot; Patience wins.</li>
          <li><strong>Computer comfort.</strong> Parts catalogs, the dealer management system and point-of-sale software are part of every shift.</li>
          <li><strong>Teamwork with the shop.</strong> Techs on flat rate lose money waiting for parts, so a fast, accurate counter earns real respect.</li>
        </ul>

        <h2>Parts counter vs. accessories sales</h2>
        <p>
          At some dealers the same person handles both; at bigger stores they&apos;re separate jobs. Parts work leans toward
          lookups, ordering and supporting service. Accessories and apparel roles lean toward retail selling, merchandising
          and helping riders choose gear. If you love talking gear, look at{" "}
          <Link href="/jobs/category/dealer-accessories-sales">accessories sales jobs</Link> too.
        </p>

        <h2>Where can a parts job lead?</h2>
        <p>
          Parts is a solid long-term career, not just a first job. A common path looks something like this:
        </p>
        <ol>
          <li><strong>Parts associate or counter person:</strong> learning catalogs, customers and the store&apos;s systems.</li>
          <li><strong>Senior parts specialist:</strong> handling the tricky lookups, big special orders and service support.</li>
          <li><strong>Assistant parts manager:</strong> helping with ordering, inventory counts and scheduling.</li>
          <li>
            <strong>Parts manager:</strong> running the department, inventory levels and supplier relationships. See{" "}
            <Link href="/jobs/category/dealer-parts-manager">parts manager jobs</Link>.
          </li>
        </ol>
        <p>
          Parts experience also carries over well to other roles: service advisor, inventory control, purchasing, and jobs
          at brands and distributors that support dealers.
        </p>

        <h2>How to get hired with little experience</h2>
        <p>
          Many dealers are willing to train the right person on their systems. What they can&apos;t easily train is
          reliability and a good attitude. Here&apos;s how to show both:
        </p>
        <ul>
          <li><strong>Lead with relevant experience.</strong> Retail, auto parts stores, warehouse work and any customer-facing job all count.</li>
          <li><strong>Mention your riding.</strong> Owning, riding or working on your own machines shows you know the products and speak the language.</li>
          <li><strong>Show you&apos;re detail-minded.</strong> Give an example: inventory counts, handling cash, or keeping orders straight.</li>
          <li><strong>Visit the counter.</strong> Stop by at a quiet time (weekday mornings are usually calmer than Saturdays), introduce yourself and ask whether they&apos;re hiring.</li>
          <li><strong>Be ready for weekends.</strong> Dealerships are often busiest on Saturdays and in riding season. Flexibility helps.</li>
        </ul>

        <h2>What to expect in your first few weeks</h2>
        <p>
          Nobody expects you to know every part number on day one. Most new counter people start by learning where
          everything lives: the bins, the special-order shelf, the receiving area and the returns process. You&apos;ll
          shadow experienced staff on lookups, then start helping customers on your own once you&apos;re comfortable.
        </p>
        <p>
          The fastest way to get good is to study the parts diagrams for the models your store sells most, and to ask the
          techs questions when things are quiet. Learn what a part does, not just its number, and you&apos;ll catch mistakes
          before they reach the customer. Keep a small notebook of common lookups and the part numbers that come up again
          and again.
        </p>

        <h2>Questions to ask in the interview</h2>
        <ul>
          <li>How is the role paid: hourly, commission on parts sales, bonus, or a mix?</li>
          <li>Which brands does the store carry, and how will I learn their parts catalogs?</li>
          <li>Does the parts team also handle accessories and apparel, or is that separate?</li>
          <li>What does a busy day at the counter look like in season?</li>
          <li>Is there a path to senior parts or parts manager here?</li>
        </ul>

        <h2>Find parts jobs on Alluride</h2>
        <p>
          Browse <Link href="/jobs/category/dealer-parts-sales">dealer parts sales jobs</Link>, or see the whole{" "}
          <Link href="/jobs/role/parts-accessories">parts, accessories and retail</Link> group to find counter, accessories
          and apparel roles near you.
        </p>
      </>
    ),
  },
  {
    slug: "how-to-write-a-powersports-job-post-that-gets-applicants",
    title: "How to write a powersports job post that gets applicants",
    tag: "For employers",
    tone: "violet",
    description:
      "A practical guide for dealers and brands: the title, pay, duties, perks and apply steps that make a motorcycle or powersports job post clear and easy to find.",
    published: "2026-11-28",
    readMinutes: 5,
    answer:
      "A powersports job post that gets applicants is clear and complete: a plain job title people actually search for, the exact location, a real pay range, the main duties, must-have requirements kept separate from nice-to-haves, the perks riders care about, and simple steps to apply. Complete posts with pay and location also give Google's job search the details it looks for.",
    Body: () => (
      <>
        <p>
          Good techs, advisors and parts people usually have options. Your job post is often the first thing they see
          about your dealership or brand, and they decide in seconds whether to read on. Here&apos;s how to write one that
          answers their questions and makes applying easy.
        </p>

        <h2>1. Use a job title people actually search for</h2>
        <p>
          Candidates search with ordinary words: &quot;motorcycle technician,&quot; &quot;service advisor,&quot; &quot;parts
          counter,&quot; &quot;powersports sales.&quot; Clever titles like &quot;Wrench Wizard&quot; or internal ones like &quot;Tech
          II&quot; are harder to find.
        </p>
        <ul>
          <li>Keep it short: the role, plus a level or specialty if it matters (&quot;Motorcycle Technician, Harley-Davidson experience&quot;).</li>
          <li>Leave pay, slogans and exclamation points out of the title. Put them in the post.</li>
          <li>Post one role per listing. A single &quot;Techs, porters and advisors wanted&quot; post is harder to search and harder to read.</li>
        </ul>

        <h2>2. Give the exact location</h2>
        <p>
          Location is one of the first filters job seekers use. Include the city, state and street address or area. If you
          have several stores, say which one the job is at. For remote or hybrid roles at a brand or distributor, say so
          plainly, and note any states or regions where the person must live.
        </p>

        <h2>3. Why should you list the pay range?</h2>
        <p>
          Pay is usually the first question a candidate has. A clear range saves everyone time and helps people who are
          a good fit decide to apply instead of scrolling past.
        </p>
        <ul>
          <li><strong>Be specific about how pay works.</strong> Hourly, salary, flat rate, commission, bonus or a mix. For flat-rate techs, give the rate range and whether there&apos;s a guaranteed minimum.</li>
          <li><strong>Use a real range.</strong> A range so wide it says nothing doesn&apos;t help candidates.</li>
          <li><strong>Mention extras.</strong> Sign-on bonuses, spiffs, tool allowances or seasonal bonuses belong here too.</li>
        </ul>
        <p>
          Pay rules matter, too. A growing number of states and cities require employers to include a pay range in job
          postings, and the rules differ on who is covered and what must be listed. Check the rules where you hire (and
          where remote candidates may live), or ask an employment attorney or your HR provider.
        </p>

        <h2>4. Describe the job the way it really is</h2>
        <p>
          List the main duties in a short bulleted list, then add a sentence or two about the day. Be honest: if
          Saturdays are required or summer is slammed, say so. The right people will appreciate it, and you&apos;ll get fewer
          early quits.
        </p>
        <p>Helpful details to include:</p>
        <ul>
          <li>Brands and machine types you carry or make (street, dirt, ATV, side-by-side, watercraft).</li>
          <li>Schedule and hours, including weekends and seasonal changes.</li>
          <li>Team size: how many techs, advisors or parts staff they&apos;ll work with.</li>
          <li>Who they report to.</li>
        </ul>

        <h2>5. Separate requirements from nice-to-haves</h2>
        <p>
          A long list of &quot;requirements&quot; can scare off good people who are one item short. Split it in two:
        </p>
        <ul>
          <li><strong>Must have:</strong> only the true dealbreakers, such as a valid driver&apos;s license with motorcycle endorsement for test rides, or your own basic hand tools.</li>
          <li><strong>Nice to have:</strong> manufacturer certifications, years of experience, specific dealer software, tech school training.</li>
        </ul>
        <p>
          If you&apos;re willing to train the right person, say so. It widens your pool, especially for entry-level, porter,
          setup and parts roles.
        </p>

        <h2>6. Include the perks riders care about</h2>
        <p>
          Standard benefits (health insurance, retirement plan, paid time off) belong in every post that offers them. Then
          add the things that matter to people who ride:
        </p>
        <ul>
          <li>Employee pricing on parts, accessories, gear or units.</li>
          <li>Demo rides, ride days or company events.</li>
          <li>Paid manufacturer training and certifications.</li>
          <li>Tool allowances, tool programs or shop-provided specialty tools.</li>
          <li>Climate-controlled shop, modern lifts and equipment, or a clean, well-organized workspace.</li>
          <li>A clear path to grow, for example from setup tech to technician, or parts associate to parts manager.</li>
        </ul>
        <p>Only list perks you actually offer. Candidates will ask about them in the interview.</p>

        <h2>7. Make applying simple</h2>
        <p>
          Every extra step loses applicants. Say exactly how to apply, what to send (a resume, or just a short form), and
          what happens next, for example &quot;we reply to every applicant within a week.&quot; Then make sure someone
          actually checks for new applications and responds quickly.
        </p>

        <h2>Complete posts show up better in Google&apos;s job search</h2>
        <p>
          Google&apos;s job search reads structured information from job pages. Its guidelines for job postings require
          details such as the title, the hiring company, the location and a full description, and recommend including
          the employer&apos;s actual base pay. Google also says the job description should be a complete picture of the role,
          and that what&apos;s in the markup must appear on the page.
        </p>
        <p>
          In plain terms: a listing with a clear title, real location, pay range and full description gives Google what
          it looks for. A thin post with no pay or location has less to work with. Google decides what to show, so no one
          can promise placement, but a complete post gives you the best chance.
        </p>
        <p>
          Alluride adds Google&apos;s job markup to every listing automatically, using the details you enter, so the more
          complete your post, the more Google has to read.
        </p>

        <h2>A quick checklist before you post</h2>
        <ol>
          <li>Plain, searchable job title</li>
          <li>Exact location (or remote details)</li>
          <li>Pay range and how pay works</li>
          <li>Main duties and schedule</li>
          <li>Must-haves separated from nice-to-haves</li>
          <li>Benefits and rider perks you really offer</li>
          <li>Clear steps to apply</li>
        </ol>

        <h2>Post your job on Alluride</h2>
        <p>
          Alluride is built for the motorcycle and powersports industry, so your post reaches people who know the
          machines. See plans and pricing on the <Link href="/for-employers">For employers</Link> page, or{" "}
          <Link href="/post-a-job">post a job</Link> now. Applications come straight to your Alluride dashboard.
        </p>
      </>
    ),
  },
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
          Explore both on Alluride: browse <Link href="/companies?type=dealership">dealerships</Link> and{" "}
          <Link href="/companies?type=oem">OEM brands</Link>, or see{" "}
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
