import Link from "next/link";
import { Suspense } from "react";
import { FollowButton } from "./FollowButton";
import { COMPANY_CATEGORIES, type Company } from "@/lib/companies";
import { CompanyLogo } from "./CompanyLogo";
import { NonprofitBadge } from "./NonprofitBadge";

export function CompanyCard({ company }: { company: Company }) {
  const nonprofit = company.category === "nonprofit";
  // Nonprofits show the hands-and-heart badge instead of the word "Nonprofit"
  const meta = [nonprofit ? "" : COMPANY_CATEGORIES[company.category].single, company.location].filter(Boolean).join(" · ");
  return (
    <div className="relative h-full">
    <Link
      href={`/companies/${company.slug}`}
      className="flex h-full flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/5 transition hover:-translate-y-0.5 hover:shadow-md sm:p-6"
    >
      <div className="flex items-start gap-4">
        <CompanyLogo logoUrl={company.logoUrl} color={company.logoColor} />
        <div className="min-w-0">
          <h2 className="font-heading text-lg font-bold leading-snug">{company.name}</h2>
          {nonprofit && <p className="mt-1"><NonprofitBadge verified={company.verifiedNonprofit} /></p>}
          {meta && <p className="text-sm text-muted">{meta}</p>}
        </div>
      </div>
      {company.description && <p className="mt-3 line-clamp-2 text-sm">{company.description}</p>}
      <p className="mt-auto pt-4 text-sm font-bold">
        {company.openRoles > 0 ? (
          <span className="rounded-full bg-lime px-3 py-1 text-navy">
            {company.openRoles} open {company.openRoles === 1 ? "role" : "roles"}
          </span>
        ) : (
          <span className="text-muted">No open roles right now</span>
        )}
      </p>
    </Link>
      {/* Outside the link (a button cannot sit inside a link), pinned to the bottom-right corner of the card */}
      <div className="absolute right-5 bottom-5 sm:right-6 sm:bottom-6">
        <Suspense fallback={null}>
          <FollowButton companyId={company.id} companySlug={company.slug} companyName={company.name} compact />
        </Suspense>
      </div>
    </div>
  );
}
