import { getLiveJob } from "@/lib/jobs";
import { ogCard, OG_SIZE } from "@/lib/og-card";
import { formatLocation, formatPay } from "@/lib/sample-jobs";

export const alt = "Job listing on Alluride";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const job = await getLiveJob((await params).slug);
  if (!job) return ogCard({ eyebrow: "Job listing", title: "Motorcycle & powersports jobs" });
  const pay = formatPay(job);
  return ogCard({
    eyebrow: job.company,
    title: job.title,
    lines: [[formatLocation(job), job.type, pay === "Pay not listed" ? "" : pay].filter(Boolean).join("  ·  ")],
    badge: job.featured ? "Featured" : job.type === "Volunteer" ? "Volunteer" : "Now hiring",
  });
}
