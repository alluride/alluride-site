// Creates the sign-in account(s) for everyone listed in ADMIN_EMAILS (skips ones that already exist).
// Run from the site folder:  node --env-file=.env.local scripts/create-admin-user.mjs
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});
const emails = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
if (emails.length === 0) throw new Error("Add ADMIN_EMAILS to .env.local first.");

const { data, error } = await supabase.auth.admin.listUsers({ perPage: 1000 });
if (error) throw error;
const existing = new Set(data.users.map((u) => u.email?.toLowerCase()));

for (const email of emails) {
  if (existing.has(email)) {
    console.log(`${email}: already has a sign-in account`);
    continue;
  }
  const { error: e } = await supabase.auth.admin.createUser({ email, email_confirm: true });
  console.log(`${email}: ${e ? "FAILED " + e.message : "sign-in account created"}`);
}
