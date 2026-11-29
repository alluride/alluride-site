/** Web-address prefix of general application postings, e.g. "general-application-fay-myers-motorcycle-world". */
export const GENERAL_PREFIX = "general-application-";

/** Departments a company can take general applications for (Eric's list first). */
export const DEPARTMENTS = [
  "Sales",
  "Service",
  "Parts & Accessories",
  "Financing",
  "Administration/Office",
  "Apparel",
  "Customer Service",
  "Warehouse & Shipping",
  "Marketing",
  "Management",
  "Volunteer",
] as const;

/** A general application stays live this long, then Eric renews it in admin Companies. */
export const GENERAL_DAYS = 90;
