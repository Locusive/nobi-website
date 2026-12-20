import React, { useState } from "react";

const Ink = "#1b1626";
const Muted = "#615b70";
const Violet = "#6d3bff";
const Hairline = "rgba(27,22,38,0.08)";
const Shadow = "0 30px 60px -30px rgba(40,20,90,0.35)";

const Layouts = [
  {
    key: "popup",
    label: "Pop-up",
    image: "/media/make-it-yours/popup.webp",
    caption: "Answers open over the page, with room for a full row of products.",
  },
  {
    key: "sidebar",
    label: "Sidebar",
    image: "/media/make-it-yours/sidebar.webp",
    caption: "The chat sits beside the page, so visitors keep browsing while they ask.",
  },
];

const Sources = ["Products", "Policies", "Pages", "Your answers", "Brand spellings"];

/** One button of the pop-up and sidebar switch. */
function LayoutTab({ layout, selected, onSelect }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      className="nb-miy-tab"
      onClick={onSelect}
      style={{
        border: "none",
        cursor: "pointer",
        padding: "10px 22px",
        borderRadius: 999,
        fontSize: 15,
        fontWeight: 600,
        fontFamily: "inherit",
        color: selected ? "#ffffff" : Ink,
        background: selected ? Violet : "transparent",
        transition: "background 160ms ease, color 160ms ease",
      }}
    >
      {layout.label}
    </button>
  );
}

/** A browser window holding the real screenshot of each layout. */
function BrowserFrame({ active }) {
  return (
    <div style={{ width: "100%", borderRadius: 16, overflow: "hidden", background: "#ffffff", border: `1px solid ${Hairline}`, boxShadow: Shadow }}>
      <div style={{ height: 34, display: "flex", alignItems: "center", gap: 7, padding: "0 14px", borderBottom: `1px solid ${Hairline}` }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((dot) => <span key={dot} style={{ width: 10, height: 10, borderRadius: 5, background: dot }} />)}
        <span style={{ marginLeft: 12, fontSize: 12, color: Muted }}>nobi.ai</span>
      </div>
      <div style={{ position: "relative", aspectRatio: "16 / 10" }}>
        {Layouts.map((layout) => (
          <img
            key={layout.key}
            src={layout.image}
            alt={`Nobi's chat as a ${layout.label.toLowerCase()} on nobi.ai, answering a question about boots`}
            loading="lazy"
            className="nb-miy-shot"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: layout.key === active ? 1 : 0, transition: "opacity 220ms ease" }}
          />
        ))}
      </div>
    </div>
  );
}

/** A switch between the two layouts, showing a real screenshot of each. */
function LayoutSwitch() {
  const [active, setActive] = useState(Layouts[1].key);
  const current = Layouts.find((layout) => layout.key === active);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <div role="tablist" aria-label="Chat layout" style={{ display: "inline-flex", padding: 4, borderRadius: 999, background: "#ffffff", border: `1px solid ${Hairline}` }}>
        {Layouts.map((layout) => (
          <LayoutTab key={layout.key} layout={layout} selected={layout.key === active} onSelect={() => setActive(layout.key)} />
        ))}
      </div>
      <BrowserFrame active={active} />
      <p aria-live="polite" style={{ margin: 0, fontSize: 16, color: Muted, textAlign: "center" }}>{current.caption}</p>
    </div>
  );
}

/** A real answer from Nobi, next to what it learns from. */
function TrainedOnYourStore() {
  return (
    <div className="nb-miy-trained" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 340px)", gap: 72, alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h3 style={{ margin: 0, fontSize: 32, fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.02em", color: Ink }}>Answers from your own pages</h3>
        <p style={{ margin: 0, fontSize: 17, lineHeight: 1.55, color: Muted, maxWidth: 460 }}>
          Nobi reads your store and answers from it, then links the page each answer came from. Add your own answers and brand spellings, and it uses those too.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
          {Sources.map((source) => (
            <span key={source} style={{ padding: "7px 14px", borderRadius: 999, background: "#ffffff", border: `1px solid ${Hairline}`, fontSize: 14, fontWeight: 600, color: Ink }}>{source}</span>
          ))}
        </div>
      </div>
      <img
        src="/media/make-it-yours/answer.webp"
        alt="Nobi answering what it costs, with a link to the pricing page it used"
        loading="lazy"
        style={{ width: "100%", borderRadius: 16, border: `1px solid ${Hairline}`, boxShadow: Shadow, background: "#ffffff" }}
      />
    </div>
  );
}

/** The product page section on how stores fit Nobi to their site. */
export default function MakeItYoursSection() {
  return (
    <section id="make-it-yours" style={{ background: "#f7f5fc", padding: "110px 24px" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexDirection: "column", gap: 72 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, textAlign: "center" }}>
          <h2 style={{ margin: 0, fontSize: "clamp(40px, 6vw, 72px)", fontWeight: 800, lineHeight: 1, letterSpacing: "-0.035em", color: Ink }}>Make it yours</h2>
          <p style={{ margin: 0, fontSize: 19, lineHeight: 1.5, color: Muted, maxWidth: 560 }}>
            Choose how Nobi opens on your site and what it knows. Change either one in your dashboard, no code.
          </p>
        </div>
        <LayoutSwitch />
        <TrainedOnYourStore />
      </div>
    </section>
  );
}
