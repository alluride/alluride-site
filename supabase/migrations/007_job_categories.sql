-- Alluride database setup, part 7: detailed job categories (Eric's list of 46) in 9 groups.
-- jobs.category = the broad group (home tiles, group pages); jobs.job_category = the detailed category.

alter table public.jobs drop constraint jobs_category_check;
alter table public.jobs add constraint jobs_category_check
  check (category in ('technician', 'service-advisor', 'parts-accessories', 'dealership-sales', 'dealer-management', 'finance', 'engineering-design', 'marketing-brand', 'operations'));

alter table public.jobs add column job_category text
  check (job_category is null or job_category in ('dealer-accessories-sales', 'dealer-finance-f-and-i', 'dealer-general-manager', 'dealer-lot-porter', 'dealer-manager', 'dealer-parts-manager', 'dealer-parts-sales', 'dealer-sales', 'dealer-sales-manager', 'dealer-service-advisor-writer', 'dealer-service-manager', 'accounting', 'apparel-development', 'athlete-management', 'brand-manager', 'customer-service', 'delivery', 'ecommerce', 'editorial-publishing-printing', 'engineering', 'finance', 'graphic-design-web-design', 'hr-human-resources', 'inside-sales', 'inventory-control-inventory-management', 'it', 'legal', 'manager', 'manufacturing-production', 'marketing', 'mechanic-technician', 'merchandising-motorclothes-manager', 'office-manager-admin', 'operations', 'other', 'outside-sales', 'pr-public-relations-advertising', 'product-design', 'product-development', 'product-manager', 'purchasing', 'quality-control', 'retail', 'social-media-marketing', 'supply-chain', 'warehouse'));

create index jobs_job_category_idx on public.jobs (job_category);
