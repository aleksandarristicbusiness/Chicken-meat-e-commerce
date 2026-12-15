import { isTestMode } from "@/config/store";
import { campaigns, exampleReviews, reviews, trustPoints } from "@/data/marketing";

/** Real reviews only; labelled examples in test mode so the layout can be reviewed. */
export function visibleReviews() {
  if (reviews.length) return { items: reviews, examples: false };
  return isTestMode ? { items: exampleReviews, examples: true } : { items: [], examples: false };
}

/** Confirmed trust claims only; unconfirmed claims appear (tagged) in test mode. */
export function visibleTrustPoints() {
  return trustPoints.filter((p) => p.confirmed || isTestMode);
}

/** Example campaigns appear only in test mode. Expiry is handled client-side by the countdown. */
export function visibleCampaigns() {
  return campaigns.filter((c) => !c.example || isTestMode);
}
