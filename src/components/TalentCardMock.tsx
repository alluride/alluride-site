// Example of what employers will see for a talent profile (illustration only, not a real person).
// Mirrors the fields on /talent/profile. Contact details and resume are never on the card.

import Image from "next/image";

type Example = {
  photo: string;
  initials: string; name: string; headline: string; years: string; where: string; availability: string;
  wants: string[]; brands: string[]; certs: string[]; checks: string[]; next: string; tint: string;
};

const EXAMPLES: Example[] = [
  {
    photo: "/images/talent-examples/marcus-t.webp",
    initials: "MT",
    name: "Marcus T.",
    headline: "Harley-Davidson certified technician",
    years: "6 years of experience",
    where: "Denver, CO · Open to moving",
    availability: "Available in 2 weeks",
    wants: ["Mechanic/Technician", "(Dealer) Service Manager"],
    brands: ["Harley-Davidson", "Indian", "Polaris"],
    certs: ["MMI (Motorcycle Mechanics Institute)", "Harley-Davidson", "ASE"],
    checks: ["Motorcycle endorsement", "Own tools"],
    next: "Wants a busy multi-brand shop where I can grow into a lead tech role.",
    tint: "bg-violet text-white",
  },
  {
    photo: "/images/talent-examples/elena-r.webp",
    initials: "ER",
    name: "Elena R.",
    headline: "Service advisor turned service manager",
    years: "9 years of experience",
    where: "Phoenix, AZ",
    availability: "Available now",
    wants: ["(Dealer) Service Manager", "(Dealer) Service Advisor/Writer"],
    brands: ["Yamaha", "Polaris", "Can-Am"],
    certs: ["UTI (Universal Technical Institute)", "Yamaha", "MSF RiderCoach"],
    checks: ["Motorcycle endorsement"],
    next: "Looking for a dealership that invests in its service team and its customers.",
    tint: "bg-navy text-lime",
  },
];

function Chips({ items, tone = "bg-sand" }: { items: string[]; tone?: string }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5">
      {items.map((i) => <li key={i} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{i}</li>)}
    </ul>
  );
}

function Card({ e }: { e: Example }) {
  return (
    <div className="flex h-full flex-col rounded-3xl bg-white p-5 text-left shadow-xl ring-1 ring-navy/10">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <Image src={e.photo} alt={`Example profile photo for ${e.name} (AI-generated)`} width={56} height={56} className={`h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-offset-2 ${e.tint.includes("violet") ? "ring-violet" : "ring-lime"}`} />
          <div className="min-w-0">
            <p className="whitespace-nowrap font-heading text-xl uppercase leading-none">{e.name}</p>
            <p className="mt-1 text-sm text-muted">{e.where}</p>
          </div>
        </div>
        <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-lavender px-2 py-1 text-[11px] font-bold">
          <span aria-hidden="true" className="flex items-end gap-0.5">
            <span className="h-1.5 w-1.5 rounded-sm bg-violet" />
            <span className="h-2.5 w-1.5 rounded-sm bg-gradient-to-t from-violet to-violet-soft" />
            <span className="h-3.5 w-1.5 rounded-sm bg-gradient-to-t from-violet-soft to-lime" />
          </span>
          Strong fit
        </span>
      </div>
      <p className="mt-4 font-bold leading-snug">{e.headline}</p>
      <p className="mt-1 text-sm text-muted">{e.years} · {e.availability}</p>

      <div className="mt-4 border-t border-navy/10 pt-3">
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">Wants</p>
        <Chips items={e.wants} tone="bg-lavender" />
      </div>
      <div className="mt-3">
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">Training &amp; certifications</p>
        <Chips items={e.certs} tone="bg-lime" />
      </div>
          <div className="mt-3">
            <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">Brands</p>
            <Chips items={e.brands} />
          </div>
          {e.checks.length > 0 && <p className="mt-3 text-sm font-semibold">{e.checks.map((c) => `✓ ${c}`).join("   ")}</p>}
          {e.next && (
            <div className="mt-4 rounded-2xl bg-sand p-4">
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">What they want next</p>
              <p className="mt-1 text-sm">&ldquo;{e.next}&rdquo;</p>
            </div>
          )}
      <span className="mt-auto block pt-5">
        <span className="flex items-center justify-center gap-2 rounded-full bg-navy px-5 py-3 text-sm font-bold text-white">
          <span aria-hidden="true">➤</span> Request introduction
        </span>
      </span>
    </div>
  );
}

/** Two example profiles side by side (stacked on phones), slightly tilted like cards on a table. */
export function TalentCardMock() {
  return (
    <figure className="mx-auto w-full max-w-2xl">
      <div className="grid gap-8 sm:grid-cols-2 sm:gap-5">
        {EXAMPLES.map((e, i) => (
          <div key={e.name} className={`relative ${i === 0 ? "sm:-rotate-2" : "sm:translate-y-6 sm:rotate-2"}`}>
            <div className="card-bounce relative h-full">
              <span className="absolute -top-3 left-6 z-10 rounded-full bg-lime px-3 py-1 text-xs font-bold uppercase tracking-[0.1em] text-navy">Example</span>
            <Card e={e} />
            </div>
          </div>
        ))}
      </div>
      <figcaption className="mt-10 text-center text-sm text-muted">
        Employers see cards like these. Your email, phone, full last name and resume stay private until you accept an
        introduction.
      </figcaption>
    </figure>
  );
}
