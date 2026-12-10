import React from "react";
import { ArrowRight } from "lucide-react";
import ScrollLink from "./ScrollLink";
import { FEATURE_SAMPLES } from "../features/featureSamples";
import { ALL_FEATURES_PATH, buildFeaturePath } from "../../content/features";

// The features the homepage shows after the search panels, each led by what it does for the business. Kept to four so
// the section scans at a glance; the rest are one click away. A proof point is shown only where a customer story backs
// it, and only one card carries one, so the eye has a single place to land.
const CARDS = [
  { slug: "automated-support", headline: "Answers questions before they become tickets", line: "Replies from your own pages and policies, and hands off to your team when it should." },
  { slug: "cart-assistant", headline: "Adds one more thing to every cart", line: "Suggests what goes with what's in the cart.", proof: { value: "8.5x", label: "ROI for Lucchese" } },
  { slug: "lead-capture", headline: "Turns browsers into leads", line: "Collects contact details and sends each lead to the right team." },
  { slug: "insights", headline: "Shows you what customers want", line: "What people search for, ask about, click and buy." },
];

const SAMPLE_WIDTH = 480;
const SAMPLE_SCALE = 0.58;
const SAMPLE_SHADOW = "0 24px 50px -30px rgba(20,16,40,0.35)";

/** One feature: a quiet picture of it, a bold headline, one plain line, and a proof number when there is one. */
function Card({ slug, headline, line, proof }) {
  const Sample = FEATURE_SAMPLES[slug];

  return (
    <ScrollLink to={buildFeaturePath(slug)} className="nb-feature-tile" style={{ display: "flex", flexDirection: "column", overflow: "hidden", background: "#ffffff", border: "1px solid rgba(20,16,40,0.09)", borderRadius: 20, textDecoration: "none" }}>
      <div aria-hidden="true" style={{ position: "relative", height: 210, overflow: "hidden", background: "#f5f3f9" }}>
        <div style={{ position: "absolute", top: 24, left: "50%", width: SAMPLE_WIDTH, transform: `translateX(-50%) scale(${SAMPLE_SCALE})`, transformOrigin: "top center", pointerEvents: "none" }}>
          <Sample shadow={SAMPLE_SHADOW} />
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: "16px 20px", padding: "24px 26px 26px" }}>
        <div style={{ flex: "1 1 240px" }}>
          <div style={{ fontSize: 21, fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.02em", color: "#1b1626" }}>{headline}</div>
          <p style={{ margin: "8px 0 0", fontSize: 15.5, lineHeight: 1.5, color: "#615b70" }}>{line}</p>
        </div>
        {proof && (
          <div style={{ flex: "none" }}>
            <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.03em", color: "#6d3bff" }}>{proof.value}</div>
            <div style={{ marginTop: 6, fontSize: 13, color: "#615b70", whiteSpace: "nowrap" }}>{proof.label}</div>
          </div>
        )}
      </div>
    </ScrollLink>
  );
}

/** The homepage section after the search panels: four features that keep selling after the search, and a link to all of them. */
export default function MoreFeatures() {
  return (
    <div style={{ background: "#ffffff", padding: "clamp(72px,8vw,110px) clamp(24px,5vw,80px)" }}>
      <div style={{ maxWidth: 1040, margin: "0 auto", width: "100%" }}>
        <h2 style={{ margin: 0, textAlign: "center", fontSize: "clamp(30px,3.6vw,46px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#1b1626", lineHeight: 1.05 }}>
          Search is just the start
        </h2>
        <div className="nb-grid2" style={{ marginTop: "clamp(36px,4.5vw,56px)", display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "clamp(16px,2vw,24px)" }}>
          {CARDS.map((card) => (
            <Card key={card.slug} {...card} />
          ))}
        </div>
        <div style={{ marginTop: "clamp(32px,4vw,44px)", textAlign: "center" }}>
          <ScrollLink to={ALL_FEATURES_PATH} style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#5a32c4", fontSize: 16, fontWeight: 600, textDecoration: "none" }}>
            See everything Nobi does <ArrowRight size={17} />
          </ScrollLink>
        </div>
      </div>
    </div>
  );
}
