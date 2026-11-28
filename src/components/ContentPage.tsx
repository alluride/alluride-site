import Link from "next/link";

/** Standard layout for text pages: About, Help, Resources articles and legal pages. */
export function ContentPage({
  eyebrow, title, intro, updated, draftForLawyer = false, crumbs = [], children, wide = false, white = false,
}: {
  eyebrow?: string;
  title: string;
  intro?: React.ReactNode;
  /** e.g. "November 27, 2026" */
  updated?: string;
  /** Shows a reminder while the site is in preview (never on the live site). */
  draftForLawyer?: boolean;
  crumbs?: { href: string; label: string }[];
  children: React.ReactNode;
  wide?: boolean;
  /** White body background for long reading (articles). */
  white?: boolean;
}) {
  const showDraft = draftForLawyer && process.env.NODE_ENV !== "production";
  const width = wide ? "max-w-6xl" : "max-w-3xl";
  return (
    <>
      <div className="bg-lavender">
        <div className={`mx-auto px-4 py-12 sm:px-6 lg:px-8 ${width}`}>
          {crumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li><Link href="/" className="hover:underline">Home</Link></li>
                {crumbs.map((c) => (
                  <li key={c.href} className="flex items-center gap-1.5">
                    <span aria-hidden="true">/</span>
                    <Link href={c.href} className="hover:underline">{c.label}</Link>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-ink">{eyebrow}</p>}
          <h1 className="mt-2 font-heading text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{title}</h1>
          {intro && <div className="mt-4 text-lg text-muted">{intro}</div>}
          {updated && <p className="mt-4 text-sm text-muted">Last updated {updated}</p>}
          {showDraft && (
            <p className="mt-4 rounded-2xl bg-lime px-4 py-3 text-sm font-semibold text-navy">
              Draft for Eric and a lawyer to review before launch. Items in [brackets] need filling in. (This note only shows in the preview.)
            </p>
          )}
        </div>
      </div>
      {white ? (
        <div className="bg-white">
          <div className={`mx-auto px-4 py-12 sm:px-6 lg:px-8 ${width}`}>{children}</div>
        </div>
      ) : (
        <div className={`mx-auto px-4 py-12 sm:px-6 lg:px-8 ${width}`}>{children}</div>
      )}
    </>
  );
}
