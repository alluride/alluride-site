// Data (2026-12-10): Leatt USA (Reno, Nevada), sent by Eric.
// Facts read by hand from us.leatt.com, leatt-corp.com and Leatt's own LinkedIn page.
// No job added: neither Leatt site has a careers page, and Eric's Google Jobs link was blocked by a robot check.
// Openings seen on job boards are leads only and are never copied. Paused, with no careers page to check.
// Run from site/: node --env-file=.env.local supabase/migrations/030d_add_leatt_data.mjs <logo file>
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { prepareLogo } from "../../src/lib/logo-image.ts";

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
const { data: src, error } = await s.from("employer_sources").insert({
  company_name: "Leatt", slug: "leatt", category: "gear", company_type: "Protective gear & helmet brand",
  careers_url: null, website: "https://us.leatt.com/", location: "Reno, NV", founded_year: 2001, company_size: "medium",
  description: "Leatt makes protective gear for motocross, adventure and mountain bike riders. Dr. Chris Leatt founded the company in 2001, and it is best known for the Leatt-Brace neck brace. The range now includes helmets, body armor, knee braces, elbow guards, hydration systems and riding apparel. The US office and distribution center is in Reno, Nevada, with research and development in Cape Town, South Africa.",
  what_they_do: "Neck braces, helmets, body armor and riding apparel",
  known_for: "The Leatt-Brace neck brace",
  linkedin_url: "https://www.linkedin.com/company/leatt-corporation/", instagram_url: "https://www.instagram.com/leatt_moto/",
  facebook_url: "https://www.facebook.com/officialleatt", youtube_url: "https://www.youtube.com/@OfficialLeatt",
  active: false,
}).select("id").single();
if (error) throw new Error("company error: " + error.message);
const path = `sources/${src.id}-${Date.now()}.png`;
const up = await s.storage.from("logos").upload(path, await prepareLogo(await readFile(process.argv[2])), { contentType: "image/png" });
if (up.error) throw up.error;
const logo_url = s.storage.from("logos").getPublicUrl(path).data.publicUrl;
const { error: le } = await s.from("employer_sources").update({ logo_url }).eq("id", src.id);
console.log("Leatt added", src.id, le ? "logo error " + le.message : logo_url);
