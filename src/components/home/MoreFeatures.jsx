import React from "react";
import { ArrowRight } from "lucide-react";
import ScrollLink from "./ScrollLink";
import FeatureCard from "../features/FeatureCard";
import { ALL_FEATURES_PATH } from "../../content/features";

// The features the homepage grid shows, each led by what it does for the business. The search panels above it already
// cover AI search, merchandising and site answers. Proof points come from the customer stories; add one only when a
// story backs it.
const GRID_FEATURES = [
  { slug: "automated-support", headline: "Answers questions before they become tickets" },
  { slug: "cart-assistant", headline: "Adds one more thing to every cart", proof: "$108K for Lucchese at 8.5x ROI" },
  { slug: "product-recommendations", headline: "Sells the second item for you" },
  { slug: "product-page-qa", headline: "Settles every \u201cbut will it\u2026\u201d on the product page" },
  { slug: "lead-capture", headline: "Turns browsers into leads your team can call" },
  { slug: "insights", headline: "Shows you exactly what customers want" },
];

/** The homepage section after the search panels: six more features, led by what each does for you, with a link to every feature. */
export default function MoreFeatures() {
  return (
    <div style={{ background: "#ffffff", padding: "clamp(72px,8vw,110px) clamp(24px,5vw,80px)" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto", width: "100%" }}>
        <div style={{ textAlign: "center", maxWidth: 760, margin: "0 auto" }}>
          <span style={{ fontFamily: "'SF Mono',ui-monospace,Menlo,monospace", fontSize: 12.5, letterSpacing: "0.2em", textTransform: "uppercase", color: "#6d3bff", fontWeight: 600 }}>
            Search is just the start
          </span>
          <h2 style={{ margin: "14px 0 0", fontSize: "clamp(30px,3.6vw,46px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#1b1626", lineHeight: 1.05 }}>
            Then Nobi keeps selling
          </h2>
        </div>
        <div className="nb-grid3" style={{ marginTop: "clamp(40px,5vw,60px)", display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "clamp(16px,2vw,24px)" }}>
          {GRID_FEATURES.map((card) => (
            <FeatureCard key={card.slug} {...card} />
          ))}
        </div>
        <div style={{ marginTop: "clamp(36px,4vw,48px)", textAlign: "center" }}>
          <ScrollLink to={ALL_FEATURES_PATH} className="nb-hero-action" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#6d3bff", color: "#ffffff", borderRadius: 12, padding: "14px 24px", fontSize: 15.5, fontWeight: 700, textDecoration: "none" }}>
            Explore all features <ArrowRight size={17} />
          </ScrollLink>
        </div>
      </div>
    </div>
  );
}
