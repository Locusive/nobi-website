import React from "react";
import ScrollLink from "../home/ScrollLink";
import EnterpriseTag from "./EnterpriseTag";
import { FEATURE_SAMPLES } from "./featureSamples";
import { PanelTheme } from "./panelThemes";
import { buildFeaturePath, findFeature } from "../../content/features";
import { FEATURE_PAGES } from "../../content/featurePages";

// The sample screens are drawn at their full size, then scaled down to fit a card.
const SAMPLE_WIDTH = 480;
const SAMPLE_SCALE = 0.6;

/** A card's picture: the feature's sample screen, scaled down on the feature's panel color. */
function CardPicture({ slug }) {
  const Sample = FEATURE_SAMPLES[slug];
  const theme = PanelTheme[FEATURE_PAGES[slug].theme];

  return (
    <div aria-hidden="true" style={{ position: "relative", height: 230, overflow: "hidden", background: theme.bg, backgroundImage: theme.glow }}>
      <div style={{ position: "absolute", top: 26, left: "50%", width: SAMPLE_WIDTH, transform: `translateX(-50%) scale(${SAMPLE_SCALE})`, transformOrigin: "top center", pointerEvents: "none" }}>
        <Sample shadow={theme.shadow} />
      </div>
    </div>
  );
}

/**
 * A card for one feature: a picture of it, its name, its tag when it is an enterprise feature, and what it does.
 * A card can also lead with a benefit headline and a proof point, as the homepage does.
 */
export default function FeatureCard({ slug, headline, proof }) {
  const feature = findFeature(slug);

  return (
    <ScrollLink to={buildFeaturePath(slug)} className="nb-feature-tile" style={{ display: "flex", flexDirection: "column", overflow: "hidden", background: "#ffffff", border: "1px solid rgba(20,16,40,0.09)", borderRadius: 22, textDecoration: "none" }}>
      <CardPicture slug={slug} />
      {headline && (
        <div style={{ padding: "24px 24px 0", fontSize: 23, fontWeight: 800, lineHeight: 1.15, letterSpacing: "-0.025em", color: "#1b1626" }}>
          {headline}
        </div>
      )}
      {proof && (
        <div style={{ margin: "14px 24px 0", alignSelf: "flex-start", padding: "6px 11px", borderRadius: 999, background: "#efe9ff", color: "#5a32c4", fontSize: 13, fontWeight: 700 }}>
          {proof}
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: headline ? "14px 24px 24px" : "22px 24px 24px" }}>
        <span style={headline
          ? { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#6d3bff" }
          : { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", color: "#1b1626" }}>
          {feature.name}
          {feature.enterprise && <EnterpriseTag />}
        </span>
        <span style={{ fontSize: 15, lineHeight: 1.5, color: "#615b70" }}>{feature.menuLine}</span>
      </div>
    </ScrollLink>
  );
}
