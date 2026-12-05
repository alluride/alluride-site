-- 028: "Tours, Guides & Rentals" job group (6 new job types) and "Tours & rentals" company type.
-- Plan: plans/guides-and-18-companies.md (2026-12-04).

alter table public.jobs drop constraint if exists jobs_category_check;
alter table public.jobs add constraint jobs_category_check
  check (category in ('technician', 'service-advisor', 'parts-accessories', 'dealership-sales', 'dealer-management', 'finance', 'engineering-design', 'marketing-brand', 'operations', 'tours-guides'));

alter table public.jobs drop constraint if exists jobs_job_category_check;
alter table public.jobs add constraint jobs_job_category_check
  check (job_category is null or job_category in ('dealer-accessories-sales', 'dealer-finance-f-and-i', 'dealer-general-manager', 'dealer-lot-porter', 'dealer-manager', 'dealer-parts-manager', 'dealer-parts-sales', 'dealer-sales', 'dealer-sales-manager', 'dealer-service-advisor-writer', 'dealer-service-manager', 'accounting', 'adventure-adv-motorcycle-guide', 'apparel-development', 'athlete-management', 'brand-manager', 'customer-service', 'delivery', 'ecommerce', 'editorial-publishing-printing', 'engineering', 'finance', 'graphic-design-web-design', 'hr-human-resources', 'inside-sales', 'inventory-control-inventory-management', 'it', 'legal', 'manager', 'manufacturing-production', 'marketing', 'mechanic-technician', 'motorcycle-tour-guide', 'merchandising-motorclothes-manager', 'off-road-atv-utv-guide', 'office-manager-admin', 'operations', 'other', 'outside-sales', 'pr-public-relations-advertising', 'product-design', 'product-development', 'product-manager', 'purchasing', 'quality-control', 'retail', 'snowmobile-guide', 'social-media-marketing', 'supply-chain', 'tour-and-rental-operations', 'warehouse', 'watercraft-pwc-guide'));

alter table public.employer_sources drop constraint if exists employer_sources_category_check;
alter table public.employer_sources add constraint employer_sources_category_check
  check (category in ('dealership', 'oem', 'parts', 'gear', 'distributor', 'racing', 'tours', 'nonprofit', 'other'));
