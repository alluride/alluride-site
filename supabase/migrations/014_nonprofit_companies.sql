-- Alluride database setup, part 14: first motorcycle nonprofits (Eric's list, 2026-11-27).
-- Details from each organization's own website. NOT verified yet: Eric checks each EIN in the
-- IRS Tax Exempt Organization Search, then ticks "Verified" in admin > Sources.
-- Imports are paused (active = false) so they use no Firecrawl credits.
-- nonprofit_type is filled only where the organization's own site states it.

insert into public.employer_sources
  (company_name, slug, company_type, category, website, careers_url, active, location, nonprofit_type, what_they_do, description)
values
  ('Motorcycle Missions', 'motorcycle-missions', 'Nonprofit', 'nonprofit', 'https://motorcyclemissions.org',
   'https://motorcyclemissions.org/pages/volunteer', false, null, null,
   'Motorcycle programs for veterans and first responders',
   'Uses motorcycles, from building bikes to riding them, to help veterans and first responders on their path to post-traumatic growth.'),
  ('American Motorcyclist Association', 'american-motorcyclist-association', 'Nonprofit', 'nonprofit', 'https://americanmotorcyclist.com',
   null, false, 'Pickerington, OH', '501(c)(4)',
   'Rider advocacy, racing sanction and member programs',
   'Member organization that promotes the motorcycle lifestyle, protects riders'' rights and sanctions racing and recreational events across the US.'),
  ('Motorcycle Relief Project', 'motorcycle-relief-project', 'Nonprofit', 'nonprofit', 'https://www.motorelief.org',
   null, false, 'Fountain, CO', null,
   'Healing motorcycle rides for veterans and first responders',
   'Takes military veterans and first responders on guided motorcycle rides to help them heal. Its volunteers are past ride participants.'),
  ('Patriot Guard Riders', 'patriot-guard-riders', 'Nonprofit', 'nonprofit', 'https://patriotguard.org',
   null, false, null, '501(c)(3)',
   'Honor escorts and flag lines for fallen heroes',
   'All-volunteer group of riders in all 50 states who attend funerals and ceremonies for veterans and first responders at the family''s invitation.'),
  ('BikerDown', 'bikerdown', 'Nonprofit', 'nonprofit', 'https://bikerdown.org',
   'https://bikerdown.org/join-us/volunteer/', false, null, null,
   'Support for injured riders and their families',
   'Helps motorcyclists injured in crashes, and their families, get through recovery with practical support and resources.'),
  ('NOHVCC', 'nohvcc', 'Nonprofit', 'nonprofit', 'https://www.nohvcc.org',
   'https://www.nohvcc.org/jobs', false, null, null,
   'Off-highway vehicle trail education and partnerships',
   'The National Off-Highway Vehicle Conservation Council works with riders, clubs and land managers to build and keep responsible OHV recreation.'),
  ('BlueRibbon Coalition', 'blueribbon-coalition', 'Nonprofit', 'nonprofit', 'https://blueribboncoalition.org',
   'https://blueribboncoalition.org/careers/', false, null, null,
   'Public lands and trail access advocacy',
   'Defends access to the public lands and trails riders use, through legal action, comment campaigns and work with land managers.'),
  ('Rally for Rangers', 'rally-for-rangers', 'Nonprofit', 'nonprofit', 'https://rallyforrangers.org',
   null, false, 'Tucson, AZ', '501(c)(3)',
   'Motorcycles and gear for park rangers worldwide',
   'Delivers new motorcycles and equipment to park rangers protecting wild places around the world. A project of the Mongol Ecology Center.'),
  ('2 Wheels Down Foundation', '2-wheels-down-foundation', 'Nonprofit', 'nonprofit', 'https://www.2wheelsdownfoundation.com',
   null, false, null, '501(c)(3)',
   'Grants for injured riders, training and road safety',
   'Gives direct grants to motorcyclists for medical bills and gear or bike replacement, and helps cover the cost of rider training.')
on conflict (slug) do nothing;
