// Data (2026-12-05): BoxoUSA (Eric's request). Tool brand with motorcycle, UTV and karting tool sets.
// No careers page or open jobs on boxousa.com, so it goes in the Companies directory only (paused, no jobs).
// Run from site/: node --env-file=.env.local supabase/migrations/028f_add_boxousa_data.mjs <logo.png>
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { prepareLogo } from "../../src/lib/logo-image.ts";

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

const company = {
  company_name: "BoxoUSA", slug: "boxousa", category: "parts", company_type: "Tools & tool storage brand",
  careers_url: null, website: "https://boxousa.com/", location: "Irvine, CA", founded_year: 2017,
  description: "BoxoUSA makes professional hand tools, tool boxes and tool sets in CNC-cut EVA foam, including motorcycle, UTV and karting kits such as the MotoBox and KartBox. Launched in 2017 as the U.S. arm of Boxo, a tool storage maker with over 40 years of manufacturing in Taiwan, it is based in Irvine, California and backs its tools with a lifetime warranty.",
  what_they_do: "Hand tools, tool boxes and foam-organized tool sets for powersports, automotive, aviation and industry",
  known_for: "MotoBox motorcycle tool sets, UTV and karting tool kits, EVA foam tool control",
  instagram_url: "https://www.instagram.com/boxousadirect/", facebook_url: "https://www.facebook.com/boxousa/",
  youtube_url: "https://www.youtube.com/c/BOXOUSA",
};

const { data: src, error } = await s.from("employer_sources").insert({ ...company, active: false }).select("id").single();
if (error) throw error;
const png = await prepareLogo(await readFile(process.argv[2]));
const path = `sources/${src.id}-${Date.now()}.png`;
const up = await s.storage.from("logos").upload(path, png, { contentType: "image/png" });
if (up.error) throw up.error;
const logoUrl = s.storage.from("logos").getPublicUrl(path).data.publicUrl;
await s.from("employer_sources").update({ logo_url: logoUrl }).eq("id", src.id);
console.log("company added with logo", logoUrl);
