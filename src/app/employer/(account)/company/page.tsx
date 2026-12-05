import Link from "next/link";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { CompanyLogo } from "@/components/CompanyLogo";
import { getEmployerContext } from "@/lib/employer";
import { prepareLogo } from "@/lib/logo-image";
import { createAdminClient } from "@/lib/supabase/server";

// Signed-in page: always loads live, private data when opened, so it is allowed to wait (not pre-built).
export const instant = false;

export const metadata = { title: "Company profile" };

const TYPES: [string, string][] = [
  ["dealership", "Dealership"], ["oem", "OEM brand / manufacturer"], ["parts", "Parts & accessories"], ["gear", "Riding gear & apparel"],
  ["distributor", "Distributor or retailer"], ["racing", "Racing team or track"], ["tours", "Tour, guide or rental company"], ["other", "Other powersports business"],
];
const input = "mt-1.5 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 py-3 font-normal outline-none focus:border-violet-ink";

/** Employers can edit a company profile they created. Profiles Alluride already had are edited by Alluride's team. */
async function saveCompany(fd: FormData) {
  "use server";
  const ctx = await getEmployerContext();
  if (!ctx?.company) redirect("/employer/sign-in");
  const db = createAdminClient();
  const { data: c } = await db.from("employer_sources").select("careers_url, employer_id").eq("id", ctx.company.id).single();
  if (!c || c.employer_id !== ctx.employer.id || c.careers_url) redirect("/employer/company");

  const category = String(fd.get("category") ?? "");
  const update: Record<string, unknown> = {
    description: String(fd.get("description") ?? "").trim().slice(0, 300) || null,
    location: String(fd.get("location") ?? "").trim().slice(0, 80) || null,
  };
  if (TYPES.some(([k]) => k === category)) update.category = category;
  const logo = fd.get("logo");
  if (logo instanceof File && logo.size > 0 && logo.size <= 1_000_000 && ["image/png", "image/jpeg", "image/webp", "image/gif"].includes(logo.type)) {
    const png = await prepareLogo(Buffer.from(await logo.arrayBuffer()));
    const path = `sources/${ctx.company.id}-${Date.now()}.png`;
    const up = await db.storage.from("logos").upload(path, png, { contentType: "image/png" });
    if (!up.error) {
      const url = db.storage.from("logos").getPublicUrl(path).data.publicUrl;
      update.logo_url = url;
      await db.from("jobs").update({ logo_url: url }).eq("employer_id", ctx.employer.id);
    }
  }
  await db.from("employer_sources").update(update).eq("id", ctx.company.id);
  updateTag("jobs");
  redirect("/employer/company?saved=1");
}

export default async function CompanyPage({ searchParams }: PageProps<"/employer/company">) {
  const ctx = await getEmployerContext();
  if (!ctx) redirect("/employer/sign-in");
  const sp = await searchParams;
  const c = ctx.company;
  if (!c) return <p>Your company profile is missing. Please <Link href="/contact" className="underline">contact us</Link>.</p>;
  const { data: src } = await createAdminClient().from("employer_sources").select("careers_url").eq("id", c.id).single();
  const editable = !src?.careers_url;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Company profile</h1>
      <p className="mt-2 text-muted">
        Shown on your <Link href={`/companies/${c.slug}`} className="font-semibold underline">public company page</Link> and on your listings.
      </p>
      {sp.saved && <p className="mt-4 rounded-2xl bg-lime px-5 py-3 font-semibold">✓ Saved.</p>}
      {!c.employer_verified && (
        <p className="mt-4 rounded-2xl bg-lavender px-5 py-3">
          <strong>Account check in progress.</strong> Until our team confirms your account (usually within one business day), new listings are reviewed before they go live.
        </p>
      )}
      <div className="mt-6 flex items-center gap-4">
        <CompanyLogo logoUrl={c.logo_url} color={c.logo_color === "lime" ? "lime" : "navy"} size="lg" />
        <div><p className="font-heading text-xl font-bold">{c.company_name}</p>{c.website && <p className="text-sm text-muted">{c.website}</p>}</div>
      </div>

      {editable ? (
        <form action={saveCompany} className="mt-8 space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block font-semibold">Kind of company
              <select name="category" defaultValue={c.category} className={input}>{TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            </label>
            <label className="block font-semibold">City and state<input name="location" defaultValue={c.location ?? ""} className={input} /></label>
          </div>
          <label className="block font-semibold">Short description<textarea name="description" rows={3} maxLength={300} defaultValue={c.description ?? ""} className={input} /></label>
          <label className="block font-semibold">Replace logo <span className="font-normal text-muted">(PNG/JPG/WebP up to 1 MB)</span>
            <input name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="mt-1.5 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-lavender file:px-4 file:py-2 file:font-semibold" />
          </label>
          <p className="text-sm text-muted">To change your company name or website, <Link href="/contact" className="underline">contact us</Link>.</p>
          <button type="submit" className="rounded-full bg-navy px-6 py-3 font-bold text-lime">Save profile</button>
        </form>
      ) : (
        <p className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
          Your company already had a profile on Alluride, so our team manages it for now. To update your logo or description,{" "}
          <Link href="/contact" className="font-semibold underline">send us a message</Link>.
        </p>
      )}
    </div>
  );
}
