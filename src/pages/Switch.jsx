import React from "react";
import { ArrowRight } from "lucide-react";
import PageLayout from "../components/PageLayout";
import ScrollLink from "../components/home/ScrollLink";
import { FEATURE_SAMPLES } from "../components/features/featureSamples";
import { SwitchSeo } from "../content/switch";
import { ALL_FEATURES_PATH, buildFeaturePath } from "../content/features";
import { useSEO } from "../hooks/useSEO";
import { useDemoForm } from "../context/DemoFormContext";
import { trackDemoFormOpened } from "../utils/usageSignals";
import { getSignupUrl } from "../utils/signupUrl";
import "../components/home/homepage.css";

const INK = "#1b1626";
const MUTED = "#615b70";
const PURPLE = "#6d3bff";

// Results from the published customer stories. Each brand ran an A/B test of Nobi against the search it had before.
const RESULTS = [
  { logo: "/media/logos/lucchese.svg", alt: "Lucchese", height: 26, value: "+21%", label: "conversions vs. their previous search", to: "/customers/lucchese" },
  { logo: "/media/logos/untuckit.svg", alt: "UNTUCKit", height: 18, value: "+17.1%", label: "conversion rate in a two-month A/B test", to: "/customers/untuckit" },
  { logo: "/media/logos/kilte.webp", alt: "Kilte", height: 24, value: "+21.7%", label: "conversions vs. Shopify search", to: "/customers/kilte" },
];

// What Nobi does once it's live, shown as the screens that do it.
const CAPABILITIES = [
  { slug: "ai-search", headline: "Finds the right product", line: "Search that understands what shoppers mean." },
  { slug: "automated-support", headline: "Answers product questions", line: "Fit, materials, shipping, from your own content." },
  { slug: "cart-assistant", headline: "Suggests what to add", line: "Recommendations on product pages and in the cart." },
];

const STEPS = [
  { title: "Install in minutes", line: "Add one snippet. Shopify catalogs sync on their own; other stores use a product feed." },
  { title: "Split your traffic", line: "Nobi on one half, your current tool on the other. We help you set it up." },
  { title: "Keep the winner", line: "Compare conversions and revenue, then decide." },
];

const SAMPLE_WIDTH = 480;
const SAMPLE_SCALE = 0.62;
const SAMPLE_SHADOW = "0 24px 50px -30px rgba(20,16,40,0.35)";

/** The page's two actions: set up the test with us, or start the trial and set it up yourself. */
function TestButtons() {
  const { onOpen } = useDemoForm();
  const openDemo = () => {
    trackDemoFormOpened();
    onOpen();
  };
  return (
    <>
      <span role="button" tabIndex={0} onClick={openDemo} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openDemo()} style={{ cursor: "pointer", display: "inline-block", background: "#fff", color: "#5a32c4", borderRadius: 12, padding: "14px 25px", fontSize: 15.5, fontWeight: 700, boxShadow: "0 14px 30px -14px rgba(40,16,90,0.5)" }}>
        Set up my A/B test
      </span>
      <a href={getSignupUrl()} style={{ display: "inline-block", background: "rgba(255,255,255,0.1)", color: "#fff7ee", border: "1px solid rgba(255,255,255,0.45)", borderRadius: 12, padding: "14px 25px", fontSize: 15.5, fontWeight: 600, textDecoration: "none" }}>
        Start free trial
      </a>
    </>
  );
}

/** The hero's picture: Lucchese's A/B test, Nobi against the search it replaced. */
function AbTestPicture() {
  const rows = [
    { name: "Their previous search", width: "68%", color: "rgba(27,22,38,0.18)", note: "Before" },
    { name: "Nobi", width: "82%", color: PURPLE, note: "+21%" },
  ];
  return (
    <div role="img" aria-label="Lucchese's A/B test: Nobi converted 21% more shoppers than their previous search" style={{ width: "100%", maxWidth: 460, background: "#fff", borderRadius: 22, padding: "26px 28px 24px", boxShadow: "0 40px 80px -40px rgba(30,12,80,0.6)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <img src="/media/logos/lucchese.svg" alt="" style={{ height: 22, width: "auto" }} />
        <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: MUTED }}>A/B test</span>
      </div>
      <div style={{ marginTop: 22, fontSize: 13, color: MUTED }}>Conversion rate, Nobi vs. their previous search</div>
      <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 16 }}>
        {rows.map((row) => (
          <div key={row.name}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 600, color: INK }}>
              <span>{row.name}</span>
              <span style={{ color: row.name === "Nobi" ? PURPLE : MUTED }}>{row.note}</span>
            </div>
            <div style={{ marginTop: 8, height: 14, borderRadius: 999, background: "#f1eef8" }}>
              <div style={{ width: row.width, height: "100%", borderRadius: 999, background: row.color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The page for brands that run an AI shopping assistant today and are switching, or looking for something new. */
export default function Switch() {
  useSEO(SwitchSeo);

  return (
    <PageLayout contentTop={0}>
      {/* Hero: who it's for, the offer, and the proof */}
      <section style={{ position: "relative", overflow: "hidden", background: "#6656ce" }}>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(60% 55% at 92% 12%, rgba(255,168,120,0.45), rgba(255,168,120,0) 70%), radial-gradient(55% 50% at 8% 92%, rgba(233,140,205,0.4), rgba(233,140,205,0) 72%)" }} />
        <div className="nb-feat-row" style={{ position: "relative", maxWidth: 1120, margin: "0 auto", padding: "clamp(150px,14vw,190px) 24px clamp(80px,9vw,120px)", display: "flex", alignItems: "center", gap: "clamp(40px,6vw,80px)" }}>
          <div className="nb-feat-col" style={{ flex: "1 1 420px", minWidth: 280 }}>
            <div style={{ color: "rgba(255,247,238,0.82)", fontSize: 13, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase" }}>
              For brands switching AI shopping assistants
            </div>
            <h1 style={{ margin: "20px 0 0", color: "#fff7ee", fontSize: "clamp(36px,4.6vw,60px)", fontWeight: 800, lineHeight: 1.02, letterSpacing: "-0.035em" }}>
              Test Nobi against your current assistant
            </h1>
            <p style={{ margin: "20px 0 0", maxWidth: "40ch", color: "rgba(255,247,238,0.86)", fontSize: "clamp(17px,1.4vw,20px)", lineHeight: 1.5 }}>
              Run an A/B test on your store during a free 30-day trial, and keep whichever sells more.
            </p>
            <div style={{ marginTop: 32, display: "flex", gap: 13, flexWrap: "wrap" }}>
              <TestButtons />
            </div>
            <div style={{ marginTop: 16, fontSize: 14, color: "rgba(255,247,238,0.75)" }}>Free 30-day trial with 100,000 messages</div>
          </div>
          <div className="nb-feat-col" style={{ flex: "1 1 360px", minWidth: 280, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <AbTestPicture />
          </div>
        </div>
      </section>

      {/* Results */}
      <section style={{ background: "#fff", padding: "clamp(64px,7vw,96px) 24px" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto" }}>
          <h2 style={{ margin: 0, textAlign: "center", fontSize: "clamp(28px,3.2vw,40px)", fontWeight: 700, letterSpacing: "-0.03em", color: INK }}>
            Three brands ran the test. All three kept Nobi.
          </h2>
          <div className="nb-grid3" style={{ marginTop: "clamp(32px,4vw,48px)", display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
            {RESULTS.map((result) => (
              <ScrollLink key={result.alt} to={result.to} className="nb-feature-tile" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 18, padding: "28px 28px 26px", border: "1px solid rgba(20,16,40,0.09)", borderRadius: 20, textDecoration: "none" }}>
                <img src={result.logo} alt={result.alt} style={{ height: result.height, width: "auto" }} />
                <div>
                  <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.03em", color: PURPLE }}>{result.value}</div>
                  <div style={{ marginTop: 8, fontSize: 15, color: MUTED }}>{result.label}</div>
                </div>
                <span style={{ marginTop: "auto", fontSize: 14, fontWeight: 600, color: "#5a32c4" }}>Read how they tested &rarr;</span>
              </ScrollLink>
            ))}
          </div>
        </div>
      </section>

      {/* What it does */}
      <section style={{ background: "#f8f7fb", padding: "clamp(64px,7vw,96px) 24px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <h2 style={{ margin: 0, textAlign: "center", fontSize: "clamp(28px,3.2vw,40px)", fontWeight: 700, letterSpacing: "-0.03em", color: INK }}>
            Search, answers and upsells in one install
          </h2>
          <div className="nb-grid3" style={{ marginTop: "clamp(32px,4vw,48px)", display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
            {CAPABILITIES.map(({ slug, headline, line }) => {
              const Sample = FEATURE_SAMPLES[slug];
              return (
                <ScrollLink key={slug} to={buildFeaturePath(slug)} className="nb-feature-tile" style={{ display: "flex", flexDirection: "column", overflow: "hidden", background: "#fff", border: "1px solid rgba(20,16,40,0.09)", borderRadius: 20, textDecoration: "none" }}>
                  <div aria-hidden="true" style={{ position: "relative", height: 220, overflow: "hidden", background: "#f1eef8" }}>
                    <div style={{ position: "absolute", top: 24, left: "50%", width: SAMPLE_WIDTH, transform: `translateX(-50%) scale(${SAMPLE_SCALE})`, transformOrigin: "top center", pointerEvents: "none" }}>
                      <Sample shadow={SAMPLE_SHADOW} />
                    </div>
                  </div>
                  <div style={{ padding: "22px 24px 24px" }}>
                    <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", color: INK }}>{headline}</div>
                    <p style={{ margin: "6px 0 0", fontSize: 15, lineHeight: 1.5, color: MUTED }}>{line}</p>
                  </div>
                </ScrollLink>
              );
            })}
          </div>
          <div style={{ marginTop: 32, textAlign: "center" }}>
            <ScrollLink to={ALL_FEATURES_PATH} style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#5a32c4", fontSize: 16, fontWeight: 600, textDecoration: "none" }}>
              See everything Nobi does <ArrowRight size={17} />
            </ScrollLink>
          </div>
        </div>
      </section>

      {/* How switching works */}
      <section style={{ background: "#fff", padding: "clamp(64px,7vw,96px) 24px" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto" }}>
          <h2 style={{ margin: 0, textAlign: "center", fontSize: "clamp(28px,3.2vw,40px)", fontWeight: 700, letterSpacing: "-0.03em", color: INK }}>
            How the test works
          </h2>
          <ol className="nb-grid3" style={{ listStyle: "none", margin: "clamp(32px,4vw,48px) 0 0", padding: 0, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 32 }}>
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.03em", color: PURPLE }}>{i + 1}</div>
                <div style={{ marginTop: 14, fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", color: INK }}>{step.title}</div>
                <p style={{ margin: "6px 0 0", fontSize: 15.5, lineHeight: 1.5, color: MUTED }}>{step.line}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section style={{ background: "#6656ce", padding: "clamp(72px,8vw,110px) 24px", textAlign: "center" }}>
        <h2 style={{ margin: 0, color: "#fff7ee", fontSize: "clamp(30px,3.8vw,48px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
          Run the test on your store
        </h2>
        <p style={{ margin: "16px auto 0", maxWidth: "40ch", color: "rgba(255,247,238,0.86)", fontSize: "clamp(16px,1.3vw,19px)", lineHeight: 1.5 }}>
          Tell us what you run today, and we'll help you set up the A/B test.
        </p>
        <div style={{ marginTop: 30, display: "flex", gap: 13, flexWrap: "wrap", justifyContent: "center" }}>
          <TestButtons />
        </div>
      </section>
    </PageLayout>
  );
}
