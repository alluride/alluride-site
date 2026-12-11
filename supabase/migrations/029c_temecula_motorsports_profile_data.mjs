// Data (2026-12-09): fill in Temecula Motorsports' company profile (Eric asked).
// Facts from its own site (address, brands on its quote page, social links in its header) and the
// group's shared Paylocity board. Its address is in Murrieta, CA, just north of Temecula.
// Run from site/: node --env-file=.env.local supabase/migrations/029c_temecula_motorsports_profile_data.mjs
import { createClient } from "@supabase/supabase-js";

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

const { error } = await s.from("employer_sources").update({
  location: "Murrieta, CA",
  description: "Temecula Motorsports is a powersports dealership on Jefferson Avenue in Murrieta, California, just north of Temecula and about an hour north of San Diego. It sells new and pre-owned motorcycles, ATVs, side-by-sides, personal watercraft and boats from Honda, Yamaha, Kawasaki, Suzuki, Polaris, Can-Am, CFMOTO and Sea-Doo, with service, parts and riding gear. It is part of California Motorsports Group, which also runs Fun Bike Center in San Diego.",
  what_they_do: "Motorcycle, ATV, side-by-side, watercraft and boat sales, service and parts",
  known_for: "Honda, Yamaha, Kawasaki, Suzuki, Polaris, Can-Am, CFMOTO and Sea-Doo in the Temecula Valley",
  instagram_url: "https://www.instagram.com/temeculamotorsports/",
  facebook_url: "https://www.facebook.com/TemeculaMotorsports",
  youtube_url: "https://www.youtube.com/channel/UCzprRNcZXDOgu7914_e_6UQ",
}).eq("slug", "temecula-motorsports");
console.log(error ? "error: " + error.message : "Temecula Motorsports profile updated");
