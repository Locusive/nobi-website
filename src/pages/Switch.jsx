import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import PageLayout from "../components/PageLayout";
import ScrollLink from "../components/home/ScrollLink";
import { SwitchSeo } from "../content/switch";
import { DEFAULT_MOVE, SWITCH_TOOLS } from "../content/switchTools";
import { useSEO } from "../hooks/useSEO";
import { useDemoForm } from "../context/DemoFormContext";
import { trackDemoFormOpened } from "../utils/usageSignals";
import { getSignupUrl } from "../utils/signupUrl";
import "../components/home/homepage.css";

const INK = "#1b1626";
const MUTED = "#615b70";
const PURPLE = "#6d3bff";
const HERO_BG = "#6656ce";

const LOGOS = [
  { src: "/media/logos/untuckit.svg", alt: "UNTUCKit", height: 20 },
  { src: "/media/logos/lucchese.svg", alt: "Lucchese", height: 28 },
  { src: "/media/logos/toolup.svg", alt: "TOOLUP", height: 19 },
  { src: "/media/logos/kilte.webp", alt: "Kilte", height: 24 },
];

const SNIPPET = `<script src="https://assistant-script.nobi.ai/nobi.bundle.js"
  async onload="window.Nobi.initialize({
    accountId: 'YOUR_ACCOUNT_ID'
  })"></script>`;

/** The page's two actions. The trial is self-serve; the call is for brands that want help planning the move. */
function Actions({ onDark }) {
  const { onOpen } = useDemoForm();
  const openDemo = () => {
    trackDemoFormOpened();
    onOpen();
  };
  return (
    <div style={{ display: "flex", gap: 13, flexWrap: "wrap", justifyContent: "center" }}>
      <a href={getSignupUrl()} style={{ display: "inline-block", background: onDark ? "#fff" : PURPLE, color: onDark ? "#5a32c4" : "#fff", borderRadius: 12, padding: "14px 25px", fontSize: 15.5, fontWeight: 700, textDecoration: "none" }}>
        Start free trial
      </a>
      <span role="button" tabIndex={0} onClick={openDemo} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openDemo()} style={{ cursor: "pointer", display: "inline-block", background: onDark ? "rgba(255,255,255,0.1)" : "#fff", color: onDark ? "#fff7ee" : INK, border: onDark ? "1px solid rgba(255,255,255,0.45)" : "1px solid #e2e0ea", borderRadius: 12, padding: "14px 25px", fontSize: 15.5, fontWeight: 600 }}>
        Talk to us about switching
      </span>
    </div>
  );
}

/** One column of the comparison: a small heading and a short list. */
function Column({ title, items, numbered }) {
  return (
    <div>
      <div style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: MUTED }}>{title}</div>
      <ul style={{ listStyle: "none", margin: "14px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
        {items.map((item, i) => (
          <li key={item} style={{ display: "flex", gap: 10, fontSize: 16, lineHeight: 1.45, color: INK }}>
            <span style={{ flex: "none", width: 22, height: 22, marginTop: 1, borderRadius: 999, display: "inline-flex", alignItems: "center", justifyContent: "center", background: "#efe9ff", color: PURPLE, fontSize: 12.5, fontWeight: 800 }}>
              {numbered ? i + 1 : <Check size={14} strokeWidth={3} />}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The page for brands moving to Nobi from another search or shopping assistant. */
export default function Switch() {
  useSEO(SwitchSeo);
  const [toolId, setToolId] = useState(SWITCH_TOOLS[0].id);
  const tool = SWITCH_TOOLS.find((t) => t.id === toolId);

  return (
    <PageLayout contentTop={0}>
      {/* Hero: pick the tool you use today */}
      <section style={{ position: "relative", overflow: "hidden", background: HERO_BG }}>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(60% 55% at 92% 12%, rgba(255,168,120,0.45), rgba(255,168,120,0) 70%), radial-gradient(55% 50% at 8% 92%, rgba(233,140,205,0.4), rgba(233,140,205,0) 72%)" }} />
        <div style={{ position: "relative", maxWidth: 980, margin: "0 auto", padding: "clamp(140px,13vw,180px) 24px clamp(56px,6vw,80px)", textAlign: "center" }}>
          <div style={{ color: "rgba(255,247,238,0.82)", fontSize: 13, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase" }}>Switch to Nobi</div>
          <h1 style={{ margin: "20px auto 0", maxWidth: "18ch", color: "#fff7ee", fontSize: "clamp(36px,5vw,64px)", fontWeight: 800, lineHeight: 1.02, letterSpacing: "-0.035em" }}>
            What are you using today?
          </h1>
          <p style={{ margin: "18px auto 0", maxWidth: "44ch", color: "rgba(255,247,238,0.86)", fontSize: "clamp(17px,1.4vw,20px)", lineHeight: 1.5 }}>
            Pick your current tool to see what changes with Nobi, and what moving over takes.
          </p>
          <div role="tablist" aria-label="Your current tool" className="nb-switch-picker" style={{ marginTop: 36, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
            {SWITCH_TOOLS.map((t) => {
              const selected = t.id === toolId;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="switch-comparison"
                  onClick={() => {
                    setToolId(t.id);
                    document.getElementById("switch-comparison")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  style={{ cursor: "pointer", fontFamily: "inherit", padding: "18px 16px", borderRadius: 14, fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em", border: selected ? "2px solid #fff" : "1px solid rgba(255,255,255,0.4)", background: selected ? "#fff" : "rgba(255,255,255,0.1)", color: selected ? "#5a32c4" : "#fff7ee", boxShadow: selected ? "0 18px 36px -18px rgba(30,12,80,0.6)" : "none" }}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* The comparison for the chosen tool */}
      <section id="switch-comparison" role="tabpanel" style={{ scrollMarginTop: 90, background: "#fff", padding: "clamp(56px,6vw,88px) 24px" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto" }}>
          <h2 style={{ margin: 0, fontSize: "clamp(28px,3.4vw,42px)", fontWeight: 800, letterSpacing: "-0.03em", color: INK, lineHeight: 1.1 }}>
            {tool.id === "other" ? "Moving to Nobi" : `${tool.name} to Nobi`}
          </h2>
          <p style={{ margin: "10px 0 0", fontSize: 17, color: MUTED }}>
            <strong style={{ color: INK }}>What you have now:</strong> {tool.have}
          </p>
          <div className="nb-grid2" style={{ marginTop: 36, display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "32px 56px" }}>
            <Column title="What you get with Nobi" items={tool.get} />
            <Column title="What moving over takes" items={tool.move ?? DEFAULT_MOVE} numbered />
          </div>
          {(tool.proof || tool.stay) && (
            <div style={{ marginTop: 36, paddingTop: 24, borderTop: "1px solid #eeecf3", display: "flex", flexWrap: "wrap", gap: "16px 40px", alignItems: "center" }}>
              {tool.proof && (
                <ScrollLink to={tool.proof.to} style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "4px 12px", textDecoration: "none" }}>
                  <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.03em", color: PURPLE }}>{tool.proof.value}</span>
                  <span style={{ fontSize: 15.5, color: MUTED }}>{tool.proof.text} &rarr;</span>
                </ScrollLink>
              )}
              {tool.stay && <p style={{ margin: 0, fontSize: 15, color: MUTED }}>{tool.stay}</p>}
            </div>
          )}
        </div>
      </section>

      {/* How easy the move is */}
      <section style={{ background: "#f8f7fb", padding: "clamp(64px,7vw,96px) 24px" }}>
        <div className="nb-feat-row" style={{ maxWidth: 1040, margin: "0 auto", display: "flex", alignItems: "center", gap: "clamp(32px,5vw,64px)" }}>
          <div className="nb-feat-col" style={{ flex: "1 1 380px", minWidth: 280 }}>
            <h2 style={{ margin: 0, fontSize: "clamp(28px,3.4vw,42px)", fontWeight: 800, letterSpacing: "-0.03em", color: INK, lineHeight: 1.1 }}>
              Live in hours, not months
            </h2>
            <p style={{ margin: "14px 0 0", fontSize: 17, lineHeight: 1.55, color: MUTED }}>
              Paste one snippet and Nobi is on your site. Keep your current tool running until you're ready to switch.
            </p>
          </div>
          <div className="nb-feat-col" style={{ flex: "1 1 460px", minWidth: 280 }}>
            <div role="img" aria-label="The one snippet that adds Nobi to a site" style={{ background: "#17122f", borderRadius: 16, padding: "18px 20px", boxShadow: "0 30px 60px -36px rgba(20,10,60,0.6)" }}>
              <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.5)", fontFamily: "'SF Mono',ui-monospace,Menlo,monospace" }}>your-site.html</div>
              <pre style={{ margin: "12px 0 0", color: "#e9e4ff", fontSize: 13, lineHeight: 1.6, fontFamily: "'SF Mono',ui-monospace,Menlo,monospace", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>{SNIPPET}</pre>
            </div>
          </div>
        </div>
      </section>

      {/* Proof */}
      <section style={{ background: "#fff", padding: "clamp(56px,6vw,80px) 24px", textAlign: "center" }}>
        <div style={{ fontSize: "clamp(24px,2.8vw,34px)", fontWeight: 800, letterSpacing: "-0.03em", color: INK }}>
          On average, <span style={{ color: PURPLE }}>21.7% more conversions</span> with Nobi
        </div>
        <div style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: "20px 48px", justifyContent: "center", alignItems: "center" }}>
          {LOGOS.map((logo) => (
            <img key={logo.alt} src={logo.src} alt={logo.alt} style={{ height: logo.height, width: "auto", filter: "grayscale(1)", opacity: 0.65 }} />
          ))}
        </div>
        <ScrollLink to="/customers" style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 28, color: "#5a32c4", fontSize: 16, fontWeight: 600, textDecoration: "none" }}>
          Read the customer stories <ArrowRight size={17} />
        </ScrollLink>
      </section>

      {/* Close */}
      <section style={{ background: HERO_BG, padding: "clamp(72px,8vw,110px) 24px", textAlign: "center" }}>
        <h2 style={{ margin: 0, color: "#fff7ee", fontSize: "clamp(30px,3.8vw,48px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
          Try Nobi next to what you have
        </h2>
        <p style={{ margin: "16px auto 30px", maxWidth: "42ch", color: "rgba(255,247,238,0.86)", fontSize: "clamp(16px,1.3vw,19px)", lineHeight: 1.5 }}>
          Free for 30 days, with 100,000 messages. No need to turn anything off.
        </p>
        <Actions onDark />
      </section>
    </PageLayout>
  );
}
