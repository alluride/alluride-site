import "server-only";
import { createAuthClient } from "./supabase/auth";
import { createAdminClient } from "./supabase/server";

export type EmployerContext = {
  userId: string;
  email: string;
  employer: {
    id: string;
    name: string;
    company_id: string | null;
    stripe_customer_id: string | null;
    subscription_id: string | null;
    subscription_status: string | null;
    subscription_period_end: string | null;
  };
  company: {
    id: string;
    slug: string | null;
    company_name: string;
    company_type: string | null;
    category: string;
    website: string | null;
    location: string | null;
    description: string | null;
    logo_url: string | null;
    logo_color: string;
    employer_verified: boolean;
    nonprofit_verified: boolean;
  } | null;
};

/** The signed-in user (or null). */
export async function getUser() {
  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

/**
 * The signed-in user's employer account and company, or null if they haven't set one up.
 * Everything employer pages show must be filtered by this employer's id.
 */
export async function getEmployerContext(): Promise<EmployerContext | null> {
  const user = await getUser();
  if (!user) return null;
  const db = createAdminClient();
  const { data: member } = await db.from("employer_members").select("employer_id").eq("user_id", user.id).maybeSingle();
  if (!member) return null;
  const { data: employer } = await db
    .from("employers")
    .select("id, name, company_id, stripe_customer_id, subscription_id, subscription_status, subscription_period_end")
    .eq("id", member.employer_id)
    .single();
  if (!employer) return null;
  const { data: company } = employer.company_id
    ? await db
        .from("employer_sources")
        .select("id, slug, company_name, company_type, category, website, location, description, logo_url, logo_color, employer_verified, nonprofit_verified")
        .eq("id", employer.company_id)
        .maybeSingle()
    : { data: null };
  return { userId: user.id, email: user.email ?? "", employer, company };
}

export const hasUnlimited = (ctx: EmployerContext) =>
  ["active", "trialing"].includes(ctx.employer.subscription_status ?? "") &&
  (!ctx.employer.subscription_period_end || new Date(ctx.employer.subscription_period_end).getTime() > Date.now());

/** True if this job belongs to the employer (always check before showing or changing it). */
export async function ownsJob(ctx: EmployerContext, jobId: string) {
  const { data } = await createAdminClient().from("jobs").select("id").eq("id", jobId).eq("employer_id", ctx.employer.id).maybeSingle();
  return !!data;
}

/** Current time (server pages render once per request, so this is safe to call while rendering). */
export const nowMs = () => Date.now();

/** Verified 501(c) nonprofits can post Volunteer roles for free. */
export const canPostVolunteer = (ctx: EmployerContext | null) => !!ctx?.company?.nonprofit_verified;
