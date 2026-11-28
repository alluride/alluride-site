import { permanentRedirect } from "next/navigation";

// Anyone who types alluride.com/pricing lands on the pricing section of For employers.
export default function PricingRedirect() {
  permanentRedirect("/for-employers#pricing");
}
