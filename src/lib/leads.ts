export const LEAD_STATUSES = ["New", "Contacted", "Interested", "Partner", "Not interested"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
