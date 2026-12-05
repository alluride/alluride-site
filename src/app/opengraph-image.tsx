import { ogCard, OG_SIZE } from "@/lib/og-card";

export const alt = "Alluride: the job board built for the powersports and motorcycle industry";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    eyebrow: "Motorcycle & powersports jobs",
    title: "The ultimate ride starts here",
    home: true,
  });
}
