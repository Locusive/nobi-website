import React from "react";
import {
  AppWindow, ArrowRight, ArrowUp, BookOpen, BriefcaseBusiness, Check, ClipboardList, Filter, Grid3x3, Info, Layers,
  MessageSquare, Package, Replace, Search, ShieldCheck, Sparkles, SpellCheck, Tag, TextCursorInput, Zap,
} from "lucide-react";
import { INK, MUTED, SampleCard, VIOLET } from "./sampleParts";
import { ProductImage, SAMPLE_PRODUCT as P } from "./productTiles";

// Sample screens for the Customization features. They copy the real dashboard's labels and layout, so what a
// visitor sees here is what they will find after signing up. Each one is a labeled picture.

const HAIRLINE = "1px solid rgba(20,16,40,0.07)";
const TINT = "#f1ecff";

/** The top of a sample dashboard page: where it lives in the dashboard, then the page name. */
function DashboardHeader({ area, title }) {
  return (
    <div style={{ padding: "14px 20px 13px", borderBottom: HAIRLINE }}>
      <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#a49dba" }}>{area}</div>
      <div style={{ marginTop: 3, fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em", color: INK }}>{title}</div>
    </div>
  );
}

/** One row of a dashboard's side menu: its icon and name, tinted when it is the open section. */
function NavItem({ Icon, name, active, indent }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 9px", marginLeft: indent ? 10 : 0, borderRadius: 9, background: active ? TINT : "transparent", color: active ? VIOLET : "#4a4558", fontSize: 13, fontWeight: active ? 700 : 500, whiteSpace: "nowrap" }}>
      {Icon && <Icon size={14} strokeWidth={2.2} style={{ flex: "none" }} />}
      {name}
    </div>
  );
}

/** A dashboard page with its side menu on the left and the open section on the right. */
function SplitPane({ nav, children }) {
  return (
    <div className="nb-cz-split" style={{ display: "grid", gridTemplateColumns: "164px 1fr" }}>
      <div className="nb-cz-nav" style={{ padding: "12px 8px 14px 10px", borderRight: HAIRLINE, display: "flex", flexDirection: "column", gap: 2 }}>{nav}</div>
      <div style={{ padding: "16px 18px 18px", minWidth: 0 }}>{children}</div>
    </div>
  );
}

/** A section title and its one-line description, as the dashboard shows them. */
function SectionTitle({ title, description }) {
  return (
    <>
      <div style={{ fontSize: 15, fontWeight: 700, color: INK }}>{title}</div>
      <div style={{ marginTop: 3, fontSize: 12.5, lineHeight: 1.45, color: MUTED }}>{description}</div>
    </>
  );
}

const CHAT_WINDOW_TABS = [
  { Icon: AppWindow, name: "Layout" },
  { Icon: MessageSquare, name: "Welcome screen" },
  { Icon: TextCursorInput, name: "Chat box" },
  { Icon: Info, name: "AI disclaimer" },
  { Icon: Sparkles, name: "Suggestion pills" },
  { Icon: Zap, name: "Powered by Nobi" },
];

/** A tiny drawing of a web page with the chat open in one of the two layouts. */
function LayoutDrawing({ sidePanel }) {
  const line = (width) => <span style={{ display: "block", height: 4, width, borderRadius: 2, background: "#e3dff0" }} />;
  return (
    <div style={{ position: "relative", height: 70, borderRadius: 8, background: "#faf9fd", border: "1px solid rgba(20,16,40,0.08)", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 9, left: 9, display: "flex", flexDirection: "column", gap: 5, width: sidePanel ? "52%" : "80%" }}>
        {line("70%")}
        {line("90%")}
        {line("55%")}
      </div>
      {sidePanel ? (
        <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "34%", background: "#ffffff", borderLeft: "1px solid rgba(109,59,255,0.35)", boxShadow: "-6px 0 14px -8px rgba(60,30,140,0.4)" }}>
          <span style={{ position: "absolute", top: 8, left: 7, right: 7, height: 6, borderRadius: 3, background: TINT }} />
          <span style={{ position: "absolute", bottom: 7, left: 7, right: 7, height: 9, borderRadius: 4, border: "1px solid #d9d2f2" }} />
        </div>
      ) : (
        <div style={{ position: "absolute", inset: 0, background: "rgba(27,22,38,0.28)" }}>
          <div style={{ position: "absolute", top: 10, left: "14%", right: "14%", bottom: 10, borderRadius: 6, background: "#ffffff" }}>
            <span style={{ position: "absolute", top: 7, left: 8, width: "45%", height: 6, borderRadius: 3, background: TINT }} />
            <span style={{ position: "absolute", bottom: 7, left: "22%", right: "22%", height: 9, borderRadius: 4, border: "1px solid #d9d2f2" }} />
          </div>
        </div>
      )}
    </div>
  );
}

/** One choice of layout: a drawing of it, a radio dot and its dashboard name. */
function LayoutOption({ label, sidePanel, selected }) {
  return (
    <div style={{ padding: 8, borderRadius: 12, border: selected ? `2px solid ${VIOLET}` : "2px solid rgba(20,16,40,0.08)", background: selected ? "#fbf9ff" : "#ffffff" }}>
      <LayoutDrawing sidePanel={sidePanel} />
      <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 8, fontSize: 12.5, fontWeight: 700, color: INK, whiteSpace: "nowrap" }}>
        <span style={{ flex: "none", width: 13, height: 13, borderRadius: 7, border: selected ? `4px solid ${VIOLET}` : "1.5px solid #b9b3c9", boxSizing: "border-box" }} />
        {label}
      </div>
    </div>
  );
}

/** A small rounded choice, filled when it is the one picked. */
function Chip({ children, selected }) {
  return (
    <span style={{ padding: "6px 11px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap", color: selected ? "#ffffff" : "#4a4558", background: selected ? VIOLET : "#f4f2f8" }}>{children}</span>
  );
}

/** Look and layout: the dashboard's Chat window page, with the side panel layout picked. */
export function LookAndLayoutSample({ shadow }) {
  return (
    <SampleCard label="Example of the Chat window settings in the Nobi dashboard, with the side panel layout chosen" shadow={shadow}>
      <DashboardHeader area="Website UX" title="Chat window" />
      <SplitPane nav={CHAT_WINDOW_TABS.map((tab, index) => <NavItem key={tab.name} {...tab} active={index === 0} />)}>
        <SectionTitle title="Layout" description="How the chat window opens on a computer screen." />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
          <LayoutOption label="Centered window" />
          <LayoutOption label="Side panel" sidePanel selected />
        </div>
        <div style={{ marginTop: 14, fontSize: 12.5, fontWeight: 700, color: INK }}>Side panel width</div>
        <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
          <Chip>Narrow</Chip>
          <Chip selected>Standard</Chip>
          <Chip>Wide</Chip>
        </div>
      </SplitPane>
    </SampleCard>
  );
}

/** A small violet tag naming the launch element it points at. */
function ElementTag({ children, style }) {
  return (
    <span style={{ position: "absolute", zIndex: 2, padding: "3px 8px", borderRadius: 999, background: INK, color: "#ffffff", fontSize: 10.5, fontWeight: 700, letterSpacing: "0.02em", whiteSpace: "nowrap", boxShadow: "0 6px 14px -6px rgba(20,10,50,0.6)", ...style }}>{children}</span>
  );
}

/** A sample product page with each kind of Nobi launch element on it. Each tag is anchored to the element it names. */
function StorefrontWithLaunchers() {
  return (
    <div style={{ position: "relative", margin: "14px 14px 0", borderRadius: 12, border: "1px solid rgba(20,16,40,0.1)", background: "#ffffff" }}>
      <div style={{ height: 24, display: "flex", alignItems: "center", gap: 5, padding: "0 10px", background: "#f6f5f9", borderBottom: HAIRLINE, borderRadius: "12px 12px 0 0" }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((dot) => <span key={dot} style={{ width: 7, height: 7, borderRadius: 4, background: dot }} />)}
        <span style={{ marginLeft: 8, fontSize: 10.5, color: MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>yourstore.com/products/daypack</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 40px 10px 12px" }}>
        <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.08em", color: INK }}>STORE</span>
        <span style={{ position: "relative", flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 6, padding: "7px 10px", borderRadius: 999, border: `1.5px solid ${VIOLET}`, fontSize: 12, color: MUTED, whiteSpace: "nowrap" }}>
          <Search size={12} color={VIOLET} style={{ flex: "none" }} /> Ask anything or search
          <ElementTag style={{ top: -11, right: 10 }}>Search bar</ElementTag>
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "92px 1fr", gap: 14, padding: "4px 40px 26px 12px" }}>
        <ProductImage product={P.backpack} radius={10} />
        <div style={{ paddingTop: 2, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: INK }}>{P.backpack.name}</div>
          <div style={{ fontSize: 12.5, color: MUTED, marginTop: 2 }}>{P.backpack.price}</div>
          <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
            <span style={{ padding: "7px 10px", borderRadius: 8, background: INK, color: "#ffffff", fontSize: 11.5, fontWeight: 700, whiteSpace: "nowrap" }}>Add to cart</span>
            <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 4, padding: "6px 9px", borderRadius: 8, border: `1.5px solid ${VIOLET}`, color: VIOLET, fontSize: 11.5, fontWeight: 700, whiteSpace: "nowrap" }}>
              <Sparkles size={11} /> Ask AI
              <ElementTag style={{ top: "calc(100% + 6px)", left: -4 }}>Ask AI button</ElementTag>
            </span>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", right: 0, top: 84, width: 22, height: 74, borderRadius: "8px 0 0 8px", background: VIOLET, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", color: "#ffffff", fontSize: 10, fontWeight: 700, letterSpacing: "0.04em" }}>Ask us</span>
        <ElementTag style={{ right: "calc(100% + 6px)", top: 25 }}>Sticky tab</ElementTag>
      </div>
      <div style={{ position: "relative", margin: "0 12px 12px", display: "flex", alignItems: "center", gap: 8, padding: "8px 8px 8px 12px", borderRadius: 999, background: "#ffffff", border: "1px solid rgba(20,16,40,0.12)", boxShadow: "0 10px 22px -12px rgba(40,20,90,0.45)" }}>
        <Sparkles size={13} color={VIOLET} />
        <span style={{ flex: 1, fontSize: 12, color: MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Ask about this product</span>
        <span style={{ flex: "none", width: 22, height: 22, borderRadius: 11, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ArrowUp size={12} color="#ffffff" />
        </span>
        <ElementTag style={{ top: -12, left: 14 }}>Floating Bar</ElementTag>
      </div>
    </div>
  );
}

const PLACEMENT_RULES = [
  { label: "Show when", value: "After time on page" },
  { label: "Allowed pages", value: "/products/*" },
  { label: "Hide on pages", value: "/checkout" },
];

/** Where Nobi appears: a sample product page with each launch element, then the rules for when and where they show. */
export function WhereNobiAppearsSample({ shadow }) {
  return (
    <SampleCard label="Example of Nobi's launch elements on a sample store's product page, with the rules for when and where they show" shadow={shadow}>
      <StorefrontWithLaunchers />
      <div style={{ padding: "10px 20px 14px" }}>
        {PLACEMENT_RULES.map((rule, index) => (
          <div key={rule.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "9px 0", borderTop: index === 0 ? "none" : HAIRLINE }}>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: INK }}>{rule.label}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#3b3550", background: "#f4f2f8", borderRadius: 8, padding: "4px 9px", fontFamily: rule.value.startsWith("/") ? "'SF Mono',ui-monospace,Menlo,monospace" : "inherit" }}>{rule.value}</span>
          </div>
        ))}
      </div>
    </SampleCard>
  );
}

const GLOSSARY_ROWS = [
  { written: "Hermes", yours: "Hermès" },
  { written: "tee shirt", yours: "T-shirt" },
  { written: "gortex", yours: "GORE-TEX" },
];

/** Training: the dashboard's Training menu with the Glossary open, and fact checking always on. */
export function TrainingSample({ shadow }) {
  const nav = (
    <>
      <div className="nb-cz-nav-heading" style={{ padding: "4px 9px 4px", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#a49dba" }}>General Context</div>
      <NavItem Icon={BriefcaseBusiness} name="Business Context" />
      <NavItem Icon={ClipboardList} name="Sales Playbook" />
      <NavItem Icon={ShieldCheck} name="Fact Checking" />
      <NavItem Icon={SpellCheck} name="Glossary" active />
      <div className="nb-cz-nav-divider" style={{ height: 1, background: "rgba(20,16,40,0.07)", margin: "6px 4px" }} />
      <NavItem Icon={BookOpen} name="Knowledge Base" />
      <NavItem Icon={Replace} name="Query Overrides" />
    </>
  );

  return (
    <SampleCard label="Example of the Training settings in the Nobi dashboard, with a store's glossary of brand spellings" shadow={shadow}>
      <DashboardHeader area="Dashboard" title="Training" />
      <SplitPane nav={nav}>
        <SectionTitle title="Glossary" description="Shoppers see your spelling in product names and chat answers." />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 14px 1fr", gap: 6, marginTop: 12, fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "#a49dba" }}>
          <span>Often written as</span>
          <span />
          <span>Your spelling</span>
        </div>
        {GLOSSARY_ROWS.map((row) => (
          <div key={row.written} style={{ display: "grid", gridTemplateColumns: "1fr 14px 1fr", gap: 6, alignItems: "center", marginTop: 7 }}>
            <span style={{ padding: "7px 9px", borderRadius: 8, border: "1px solid rgba(20,16,40,0.12)", fontSize: 13, color: MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.written}</span>
            <ArrowRight size={13} color="#b9b3c9" />
            <span style={{ padding: "7px 9px", borderRadius: 8, border: `1px solid rgba(109,59,255,0.35)`, background: "#fbf9ff", fontSize: 13, fontWeight: 700, color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.yours}</span>
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14, padding: "9px 10px", borderRadius: 10, background: "#ecfdf5" }}>
          <ShieldCheck size={15} color="#0f8a54" />
          <span style={{ flex: 1, fontSize: 12.5, fontWeight: 600, color: "#0b5e3b" }}>Fact checking</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#0f8a54", background: "#ffffff", borderRadius: 999, padding: "3px 8px" }}>Always on</span>
        </div>
      </SplitPane>
    </SampleCard>
  );
}

const PRODUCT_TABS = [
  { Icon: Package, name: "Catalog" },
  { Icon: Grid3x3, name: "Merchandising" },
  { Icon: Filter, name: "Filters" },
  { Icon: Tag, name: "Synonyms" },
  { Icon: Layers, name: "Similarity Rules", active: true },
];

const SIMILARITY_DETAILS = [
  { name: "Color", ticked: true },
  { name: "Material", ticked: true },
  { name: "Product type", ticked: true },
  { name: "Size", ticked: false },
  { name: "Pattern", ticked: false },
  { name: "Brand", ticked: false },
];

/** One product detail a store can tick for similar items. */
function DetailCheckbox({ name, ticked }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 9, border: ticked ? "1px solid rgba(12,79,70,0.3)" : "1px solid rgba(20,16,40,0.1)", background: ticked ? "#effaf6" : "#ffffff" }}>
      <span style={{ flex: "none", width: 15, height: 15, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", background: ticked ? "#0c4f46" : "#ffffff", border: ticked ? "none" : "1.5px solid #c3bdd2" }}>
        {ticked && <Check size={11} color="#ffffff" strokeWidth={3.2} />}
      </span>
      <span style={{ fontSize: 13, fontWeight: ticked ? 700 : 500, color: ticked ? INK : MUTED }}>{name}</span>
    </div>
  );
}

/** Product rules: the dashboard's Products page on Similarity Rules, with the catalog's sync source below. */
export function ProductRulesSample({ shadow }) {
  return (
    <SampleCard label="Example of the Products settings in the Nobi dashboard, choosing which details similar items must share" shadow={shadow}>
      <DashboardHeader area="Account" title="Products" />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 2, padding: "10px 12px", borderBottom: HAIRLINE }}>
        {PRODUCT_TABS.map(({ Icon, name, active }) => (
          <span key={name} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "6px 7px", borderRadius: 8, background: active ? "#e0f7ef" : "transparent", color: active ? "#0c4f46" : "#4a4558", fontSize: 12, fontWeight: active ? 700 : 500, whiteSpace: "nowrap" }}>
            <Icon size={12} strokeWidth={2.2} /> {name}
          </span>
        ))}
      </div>
      <div style={{ padding: "16px 20px 18px" }}>
        <SectionTitle title="Similarity Rules" description="When a shopper asks for more like it, Nobi shows products that match every detail you tick." />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(122px,1fr))", gap: 7, marginTop: 13 }}>
          {SIMILARITY_DETAILS.map((detail) => (
            <DetailCheckbox key={detail.name} {...detail} />
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 9px", marginTop: 14, paddingTop: 13, borderTop: HAIRLINE }}>
          <Package size={15} color="#0c4f46" />
          <span style={{ fontSize: 13, fontWeight: 700, color: INK, whiteSpace: "nowrap" }}>Product Feed</span>
          <span style={{ fontSize: 13, color: MUTED }}>Shopify</span>
          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: "#0f8a54", whiteSpace: "nowrap" }}>
            <span style={{ width: 7, height: 7, borderRadius: 4, background: "#0f8a54" }} /> Last synced 2 hours ago
          </span>
        </div>
      </div>
    </SampleCard>
  );
}
