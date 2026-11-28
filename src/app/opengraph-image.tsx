import { ogCard, OG_SIZE } from "@/lib/og-card";

export const alt = "Alluride: the job board built for the powersports and motorcycle industry";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    eyebrow: "The industry's job board",
    title: "The ultimate ride starts here",
    lines: ["Jobs at dealerships, manufacturers and aftermarket brands"],
  });
}
