import React, { useState } from "react";
import { ArrowRight, Check, ChevronDown, Minus, X } from "lucide-react";
import PageLayout from "../components/PageLayout";
import ScrollLink from "../components/home/ScrollLink";
import StoreDemo from "../components/home/StoreDemo";
import nobiLogo from "../assets/nobi-logo@2x.webp";
import { SwitchSeo } from "../content/switch";
import { COMPARISON_ROWS, NOBI_CELLS, SWITCH_TOOLS, switchFaqs } from "../content/switchTools";
import { useSEO } from "../hooks/useSEO";
import { useDemoForm } from "../context/DemoFormContext";
import { trackDemoFormOpened } from "../utils/usageSignals";
import { getSignupUrl } from "../utils/signupUrl";
import "../components/home/homepage.css";

const INK = "#1b1626";
const MUTED = "#615b70";
const PURPLE = "#6d3bff";
const HERO_BG = "#6656ce";
const NOBI_TINT = "#f4f0ff";
// The font the homepage, pricing and product pages use.
const SITE_FONT = "'Schibsted Grotesk','Helvetica Neue',Helvetica,Arial,sans-serif";

const CUSTOMER_LOGOS = [
  { src: "/media/logos/untuckit.svg", alt: "UNTUCKit", height: 20 },
  { src: "/media/logos/lucchese.svg", alt: "Lucchese", height: 28 },
  { src: "/media/logos/toolup.svg", alt: "TOOLUP", height: 19 },
  { src: "/media/logos/kilte.webp", alt: "Kilte", height: 24 },
];

const SNIPPET = `<script src="https://assistant-script.nobi.ai/nobi.bundle.js"
  async onload="window.Nobi.initialize({ accountId: '…' })">
</script>`;

const H2 = { margin: 0, fontSize: "clamp(28px,3.4vw,42px)", fontWeight: 800, letterSpacing: "-0.03em", color: INK, lineHeight: 1.1 };

/** The page's two actions. The trial is self-serve; the call is for brands that want help planning the move. */
function Actions() {
  const { onOpen } = useDemoForm();
  const openDemo = () => {
    trackDemoFormOpened();
    onOpen();
  };
  return (
    <div style={{ display: "flex", gap: 13, flexWrap: "wrap", justifyContent: "center" }}>
      <a href={getSignupUrl()} style={{ display: "inline-block", background: "#fff", color: "#5a32c4", borderRadius: 12, padding: "14px 25px", fontSize: 15.5, fontWeight: 700, textDecoration: "none" }}>
        Start free trial
      </a>
      <span role="button" tabIndex={0} onClick={openDemo} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openDemo()} style={{ cursor: "pointer", display: "inline-block", background: "rgba(255,255,255,0.1)", color: "#fff7ee", border: "1px solid rgba(255,255,255,0.45)", borderRadius: 12, padding: "14px 25px", fontSize: 15.5, fontWeight: 600 }}>
        Talk to us about switching
      </span>
    </div>
  );
}

/** A tool's logo, or its name when there's no logo ("Something else"). */
function ToolMark({ tool, scale = 1 }) {
  if (!tool.logo) {
    return <span style={{ fontSize: 17 * scale, fontWeight: 700, color: INK }}>{tool.name}</span>;
  }
  return <img src={tool.logo.src} alt={tool.name} style={{ height: tool.logo.height * scale, width: "auto", maxWidth: "86%", display: "block" }} />;
}

const MARKS = {
  yes: { bg: "#e6f6ec", color: "#1f8a4c", Icon: Check, label: "Yes" },
  partial: { bg: "#fff3dc", color: "#b26a00", Icon: Minus, label: "Partly" },
  no: { bg: "#fdecec", color: "#c2410c", Icon: X, label: "No" },
  unknown: { bg: "#f1f0f4", color: "#a49dba", Icon: Minus, label: "Not stated" },
};

/** One table cell: a yes / partly / no mark and a short note. Pricing cells are plain text, with no mark. */
function Cell({ cell }) {
  const mark = MARKS[cell.v];
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
      {mark ? (
        <span role="img" aria-label={mark.label} style={{ flex: "none", width: 24, height: 24, borderRadius: 999, background: mark.bg, color: mark.color, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
          <mark.Icon size={15} strokeWidth={3} aria-hidden="true" />
        </span>
      ) : (
        <span aria-hidden="true" style={{ flex: "none", width: 24 }} />
      )}
      <span style={{ fontSize: 15, lineHeight: 1.45, color: cell.v === "unknown" ? "#8a8598" : INK, paddingTop: 2 }}>{cell.note}</span>
    </div>
  );
}

/** Nobi and the picked tool, feature by feature. On phones each feature's name sits above its two cells. */
function ComparisonTable({ tool }) {
  const hasOther = Boolean(tool.cells);
  const rows = [
    ...COMPARISON_ROWS.map((row) => ({ label: row.label, them: tool.cells?.[row.key], nobi: NOBI_CELLS[row.key] })),
    ...(tool.extraRows ?? []),
  ];
  const head = (content, nobi) => (
    <div style={{ padding: "18px 20px", display: "flex", alignItems: "center", minHeight: 72, height: "100%", boxSizing: "border-box", background: nobi ? NOBI_TINT : "transparent", borderRadius: nobi ? "16px 16px 0 0" : 0 }}>
      {content}
    </div>
  );
  return (
    <div className={`nb-switch-table${hasOther ? "" : " nb-switch-table-solo"}`} role="table" aria-label={hasOther ? `Nobi compared with ${tool.name}` : "What you get with Nobi"} style={{ display: "grid", gridTemplateColumns: hasOther ? "minmax(170px,0.8fr) 1fr 1fr" : "minmax(170px,0.8fr) 1fr" }}>
      <div role="row" style={{ display: "contents" }}>
        <div role="columnheader" className="nb-switch-corner">{head(null)}</div>
        {hasOther && <div role="columnheader">{head(<ToolMark tool={tool} scale={0.9} />)}</div>}
        <div role="columnheader">{head(<img src={nobiLogo} alt="Nobi" style={{ height: 46, width: "auto" }} />, true)}</div>
      </div>
      {rows.map((row, i) => {
        const line = { borderTop: "1px solid #ebe8f2", padding: "16px 20px" };
        const nobiCell = { ...line, background: NOBI_TINT, borderRadius: i === rows.length - 1 ? "0 0 16px 16px" : 0 };
        return (
          <div role="row" key={row.label} style={{ display: "contents" }}>
            <div role="rowheader" className="nb-switch-label" style={{ ...line, fontSize: 15, fontWeight: 700, color: INK }}>{row.label}</div>
            {hasOther && <div role="cell" style={line}><Cell cell={row.them} /></div>}
            <div role="cell" style={nobiCell}><Cell cell={row.nobi} /></div>
          </div>
        );
      })}
    </div>
  );
}

/** Under the table: where Nobi is stronger, and where the picked tool is. */
function Wins({ tool }) {
  const box = (title, points, nobi) => (
    <div style={{ borderRadius: 18, padding: "22px 24px", background: nobi ? NOBI_TINT : "#faf9fc", border: nobi ? "1px solid #e4dcff" : "1px solid #ebe8f2" }}>
      <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800, letterSpacing: "-0.01em", color: INK }}>{title}</h3>
      <ul style={{ listStyle: "none", margin: "14px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
        {points.map((point) => (
          <li key={point} style={{ display: "flex", gap: 10, fontSize: 15.5, lineHeight: 1.45, color: INK }}>
            <span aria-hidden="true" style={{ flex: "none", width: 22, height: 22, marginTop: 1, borderRadius: 999, background: nobi ? PURPLE : "#e6f6ec", color: nobi ? "#fff" : "#1f8a4c", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              <Check size={13} strokeWidth={3} />
            </span>
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="nb-grid2" style={{ marginTop: 32, display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16 }}>
      {box("Where Nobi is stronger", tool.wins.nobi, true)}
      {box(`Where ${tool.name} is stronger`, tool.wins.them, false)}
    </div>
  );
}

/** The three steps of a switch from the picked tool, each with a small picture. */
function SwitchSteps({ tool }) {
  const current = tool.cells ? tool.name : "Your current tool";
  const card = { flex: "1 1 280px", minWidth: 0, background: "#fff", borderRadius: 18, border: "1px solid #ebe8f2", padding: 24, display: "flex", flexDirection: "column" };
  const num = (n) => <span style={{ width: 34, height: 34, borderRadius: 999, background: PURPLE, color: "#fff", fontWeight: 800, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{n}</span>;
  const title = { margin: "16px 0 6px", fontSize: 19, fontWeight: 800, color: INK, letterSpacing: "-0.01em" };
  const text = { margin: 0, fontSize: 15.5, lineHeight: 1.5, color: MUTED };
  const pic = { marginTop: "auto", paddingTop: 22 };
  return (
    <section style={{ background: "#f8f7fb", padding: "clamp(64px,7vw,96px) 24px" }}>
      <div style={{ maxWidth: 1040, margin: "0 auto" }}>
        <h2 style={{ ...H2, textAlign: "center", textWrap: "balance" }}>{tool.move?.title ?? "How switching works"}</h2>
        {tool.move?.text && <p style={{ margin: "12px auto 0", maxWidth: "56ch", textAlign: "center", fontSize: 17, lineHeight: 1.5, color: MUTED }}>{tool.move.text}</p>}
        <div className="nb-feat-row" style={{ marginTop: 40, display: "flex", gap: 20, alignItems: "stretch" }}>
          <div className="nb-feat-col" style={card}>
            {num(1)}
            <h3 style={title}>Add the snippet</h3>
            <p style={text}>Paste it into your theme. There&rsquo;s no app to install.</p>
            <div style={pic}>
              <pre style={{ margin: 0, background: "#17122f", color: "#e9e4ff", borderRadius: 12, padding: "14px 16px", fontSize: 11.5, lineHeight: 1.6, fontFamily: "'SF Mono',ui-monospace,Menlo,monospace", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>{SNIPPET}</pre>
            </div>
          </div>
          <div className="nb-feat-col" style={card}>
            {num(2)}
            <h3 style={title}>Connect your catalog</h3>
            <p style={text}>Automatic on Shopify. Any other platform connects a product feed.</p>
            <div style={{ ...pic, display: "flex", alignItems: "center", gap: 14 }}>
              <img src="/media/logos/switch/shopify.svg" alt="Shopify" style={{ height: 30, width: "auto" }} />
              <span style={{ fontSize: 14, color: MUTED }}>or any product feed</span>
            </div>
          </div>
          <div className="nb-feat-col" style={card}>
            {num(3)}
            <h3 style={title}>Test, then switch</h3>
            <p style={text}>Nobi plugs into your A/B testing tool, or we run the test for you.</p>
            <div style={{ ...pic, display: "flex", flexDirection: "column", gap: 10 }}>
              {[[current, "#cfcadb"], ["Nobi", PURPLE]].map(([label, color]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 120, fontSize: 13.5, color: MUTED }}>{label}</span>
                  <span style={{ flex: 1, height: 10, borderRadius: 999, background: "#f1eff5", overflow: "hidden" }}>
                    <span style={{ display: "block", width: "50%", height: "100%", background: color }} />
                  </span>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: INK }}>50%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The questions a brand asks before switching from the picked tool. */
function SwitchFaqs({ tool }) {
  return (
    <section style={{ background: "#fff", padding: "clamp(64px,7vw,96px) 24px" }}>
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <h2 style={{ ...H2, textAlign: "center", textWrap: "balance" }}>{tool.cells ? `Questions about switching from ${tool.name}` : "Questions about switching"}</h2>
        <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 10 }}>
          {switchFaqs(tool).map((faq) => (
            <details key={faq.q} className="nb-switch-faq" style={{ background: "#fff", borderRadius: 14, border: "1px solid #ebe8f2" }}>
              <summary style={{ cursor: "pointer", listStyle: "none", display: "flex", alignItems: "center", gap: 12, padding: "18px 20px", fontSize: 17, fontWeight: 700, color: INK }}>
                <span style={{ flex: 1 }}>{faq.q}</span>
                <ChevronDown size={20} className="nb-switch-faq-icon" aria-hidden="true" style={{ color: MUTED, flex: "none" }} />
              </summary>
              <p style={{ margin: 0, padding: "0 20px 20px", fontSize: 16, lineHeight: 1.6, color: MUTED }}>{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The page for brands moving to Nobi from another search or shopping assistant. */
export default function Switch() {
  useSEO(SwitchSeo);
  const [toolId, setToolId] = useState(SWITCH_TOOLS[0].id);
  const tool = SWITCH_TOOLS.find((t) => t.id === toolId);
  const pick = (id) => {
    setToolId(id);
    document.getElementById("switch-comparison")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div style={{ fontFamily: SITE_FONT }}>
      <PageLayout contentTop={0}>
        {/* Hero: pick the tool you use today */}
        <section style={{ position: "relative", overflow: "hidden", background: HERO_BG }}>
          <div aria-hidden="true" style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(60% 55% at 92% 12%, rgba(255,168,120,0.45), rgba(255,168,120,0) 70%), radial-gradient(55% 50% at 8% 92%, rgba(233,140,205,0.4), rgba(233,140,205,0) 72%)" }} />
          <div style={{ position: "relative", maxWidth: 940, margin: "0 auto", padding: "clamp(140px,13vw,176px) 24px clamp(56px,6vw,80px)", textAlign: "center" }}>
            <div style={{ color: "rgba(255,247,238,0.82)", fontSize: 13, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase" }}>Switch to Nobi</div>
            <h1 style={{ margin: "20px auto 0", color: "#fff7ee", fontSize: "clamp(34px,4.8vw,60px)", fontWeight: 800, lineHeight: 1.04, letterSpacing: "-0.035em", textWrap: "balance" }}>
              Compare Nobi to what you use today
            </h1>
            <p style={{ margin: "16px auto 0", color: "rgba(255,247,238,0.86)", fontSize: "clamp(17px,1.4vw,20px)", lineHeight: 1.5 }}>
              Pick your current tool
            </p>
            <div role="tablist" aria-label="Your current tool" className="nb-switch-picker" style={{ marginTop: 32, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
              {SWITCH_TOOLS.map((t) => {
                const selected = t.id === toolId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="switch-comparison"
                    onClick={() => pick(t.id)}
                    style={{ position: "relative", cursor: "pointer", fontFamily: "inherit", height: 84, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", background: "#fff", border: "none", outline: selected ? "4px solid #ffd2b0" : "none", boxShadow: selected ? "0 20px 40px -18px rgba(30,12,80,0.7)" : "0 10px 24px -20px rgba(30,12,80,0.6)" }}
                  >
                    <ToolMark tool={t} />
                    {selected && (
                      <span aria-hidden="true" style={{ position: "absolute", top: 8, right: 8, width: 22, height: 22, borderRadius: 999, background: PURPLE, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* The comparison for the picked tool */}
        <section id="switch-comparison" role="tabpanel" style={{ scrollMarginTop: 90, background: "#fff", padding: "clamp(56px,6vw,88px) 24px" }}>
          <div style={{ maxWidth: 1040, margin: "0 auto" }}>
            <h2 style={{ ...H2, textAlign: "center" }}>{tool.cells ? `Nobi vs. ${tool.name}` : "What you get with Nobi"}</h2>
            {tool.guide && (
              <div style={{ marginTop: 20, textAlign: "center" }}>
                <ScrollLink to={`/blog/${tool.guide}`} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, maxWidth: "100%", boxSizing: "border-box", padding: "12px 20px", borderRadius: 999, background: "#f3eeff", border: `1.5px solid ${PURPLE}`, color: "#5a32c4", fontSize: 15.5, fontWeight: 700, lineHeight: 1.3, textAlign: "center", textDecoration: "none" }}>
                  Read the full guide to switching from {tool.name} <ArrowRight size={17} style={{ flexShrink: 0 }} />
                </ScrollLink>
              </div>
            )}
            <div style={{ marginTop: 36 }}>
              <ComparisonTable tool={tool} />
            </div>
            {tool.wins && <Wins tool={tool} />}
            {tool.proof && (
              <ScrollLink to={tool.proof.to} style={{ display: "flex", justifyContent: "center", alignItems: "baseline", flexWrap: "wrap", gap: "4px 12px", marginTop: 32, textDecoration: "none" }}>
                <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em", color: PURPLE }}>{tool.proof.value}</span>
                <span style={{ fontSize: 15.5, color: MUTED }}>{tool.proof.text} &rarr;</span>
              </ScrollLink>
            )}
            {(tool.blog || tool.guide) && (
              <div style={{ marginTop: 20, display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: "10px 24px" }}>
                {tool.blog && (
                  <ScrollLink to={`/blog/${tool.blog}`} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#5a32c4", fontSize: 15, fontWeight: 600, textDecoration: "none" }}>
                    Read the full Nobi vs. {tool.name} comparison <ArrowRight size={16} />
                  </ScrollLink>
                )}
                {tool.guide && (
                  <ScrollLink to={`/blog/${tool.guide}`} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#5a32c4", fontSize: 15, fontWeight: 600, textDecoration: "none" }}>
                    Read the switching guide <ArrowRight size={16} />
                  </ScrollLink>
                )}
              </div>
            )}
          </div>
        </section>

        <div style={{ background: "#f8f7fb", paddingTop: "clamp(56px,6vw,80px)" }}>
          <StoreDemo
            title="See Nobi on your own store"
            text="Search a real store the way shoppers would, or enter yours and compare it with what your shoppers see today."
            background="#f8f7fb"
          />
        </div>

        <SwitchSteps tool={tool} />
        <SwitchFaqs tool={tool} />

        {/* Proof */}
        <section style={{ background: "#f8f7fb", padding: "clamp(56px,6vw,80px) 24px", textAlign: "center" }}>
          <div style={{ fontSize: "clamp(24px,2.8vw,34px)", fontWeight: 800, letterSpacing: "-0.03em", color: INK }}>
            On average, <span style={{ color: PURPLE }}>21.7% more conversions</span> with Nobi
          </div>
          <div style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: "20px 48px", justifyContent: "center", alignItems: "center" }}>
            {CUSTOMER_LOGOS.map((logo) => (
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
          <Actions />
        </section>
      </PageLayout>
    </div>
  );
}
