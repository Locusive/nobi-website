import React from "react";

const Ink = "#1b1626";
const Muted = "#615b70";
const Violet = "#6d3bff";
const CardStyle = { background: "#ffffff", border: "1px solid rgba(27,22,38,0.08)", borderRadius: 20, padding: 24, display: "flex", flexDirection: "column", gap: 18 };
const PictureStyle = { height: 132, borderRadius: 14, background: "#f7f5fc", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, overflow: "hidden" };

/** Three small chat windows, each in another store's colors. */
function LookPicture() {
  const looks = [["#1b1626", "#f3efe8"], ["#0f6b5c", "#e8f4f1"], ["#b4235a", "#fbeaf0"]];
  return (
    <div style={PictureStyle}>
      {looks.map(([accent, tint]) => (
        <div key={accent} style={{ width: 62, height: 92, borderRadius: 10, background: "#fff", boxShadow: "0 8px 18px -10px rgba(40,20,90,0.35)", padding: 7, display: "flex", flexDirection: "column", gap: 5 }}>
          <div style={{ height: 8, borderRadius: 4, background: tint, width: "80%" }} />
          <div style={{ height: 8, borderRadius: 4, background: tint, width: "60%" }} />
          <div style={{ height: 10, borderRadius: 5, background: accent, width: "55%", alignSelf: "flex-end" }} />
          <div style={{ marginTop: "auto", height: 12, borderRadius: 6, border: `1.5px solid ${accent}` }} />
        </div>
      ))}
    </div>
  );
}

/** A page with the chat in a centered pop-up, beside a page with the chat as a panel on the right. */
function LayoutPicture() {
  const page = { width: 96, height: 72, borderRadius: 8, background: "#fff", boxShadow: "0 8px 18px -10px rgba(40,20,90,0.35)", position: "relative", overflow: "hidden" };
  const lines = (
    <div style={{ padding: 8, display: "flex", flexDirection: "column", gap: 5 }}>
      <div style={{ height: 5, borderRadius: 3, background: "#e6e1f2", width: "70%" }} />
      <div style={{ height: 5, borderRadius: 3, background: "#e6e1f2", width: "50%" }} />
    </div>
  );
  return (
    <div style={PictureStyle}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div style={page}>{lines}<div style={{ position: "absolute", left: 18, right: 18, top: 16, bottom: 12, borderRadius: 6, background: Violet, opacity: 0.9 }} /></div>
        <span style={{ fontSize: 12, color: Muted }}>Pop-up</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div style={page}>{lines}<div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 34, background: Violet, opacity: 0.9 }} /></div>
        <span style={{ fontSize: 12, color: Muted }}>Sidebar</span>
      </div>
    </div>
  );
}

/** The sources Nobi learns from, each as a small labeled chip. */
function TrainingPicture() {
  const sources = ["Products", "Policies", "Pages", "Your answers", "Brand spellings"];
  return (
    <div style={{ ...PictureStyle, flexWrap: "wrap", alignContent: "center", padding: "0 14px" }}>
      {sources.map((source) => (
        <span key={source} style={{ fontSize: 12.5, fontWeight: 600, color: Ink, background: "#fff", borderRadius: 999, padding: "6px 11px", boxShadow: "0 6px 14px -10px rgba(40,20,90,0.4)" }}>{source}</span>
      ))}
    </div>
  );
}

/** A short settings list with switches, as in the dashboard. */
function SettingsPicture() {
  const settings = [["Lead capture", true], ["Suggestion pills", true], ["Powered by Nobi", false]];
  return (
    <div style={{ ...PictureStyle, flexDirection: "column", alignItems: "stretch", gap: 8, padding: "0 20px" }}>
      {settings.map(([name, on]) => (
        <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", borderRadius: 10, padding: "7px 10px", boxShadow: "0 6px 14px -10px rgba(40,20,90,0.4)" }}>
          <span style={{ fontSize: 12.5, color: Ink }}>{name}</span>
          <span style={{ width: 26, height: 15, borderRadius: 999, background: on ? Violet : "#d9d4e6", position: "relative" }}>
            <span style={{ position: "absolute", top: 2, left: on ? 13 : 2, width: 11, height: 11, borderRadius: "50%", background: "#fff" }} />
          </span>
        </div>
      ))}
    </div>
  );
}

const Cards = [
  { title: "Your look", body: "Colors and chat box text that match your brand, so Nobi feels like part of your site.", Picture: LookPicture },
  { title: "Pop-up or sidebar", body: "Open the chat as a pop-up or a sidebar beside the page, at the width you pick.", Picture: LayoutPicture },
  { title: "Trained on your store", body: "Nobi learns your products, policies and pages, plus the answers and spellings you set.", Picture: TrainingPicture },
  { title: "Change it anytime", body: "Every setting lives in your dashboard. Change it in a few clicks, no code.", Picture: SettingsPicture },
];

/** The All features page's section on how much of Nobi a site can set to its own taste. */
export default function MakeItYoursSection() {
  return (
    <section id="make-it-yours" style={{ background: "#f7f5fc", padding: "clamp(88px,10vw,130px) clamp(24px,5vw,80px)" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <h2 style={{ margin: 0, fontSize: "clamp(44px,5.4vw,80px)", fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1, color: Ink }}>Make it yours</h2>
        <p style={{ margin: "18px 0 0", maxWidth: "46ch", fontSize: "clamp(17px,1.4vw,21px)", lineHeight: 1.5, color: Muted }}>
          Nobi fits your brand and your site, and you can change any of it whenever you like.
        </p>
        <div className="nb-grid4" style={{ marginTop: "clamp(36px,4vw,52px)", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
          {Cards.map(({ title, body, Picture }) => (
            <div key={title} style={CardStyle}>
              <Picture />
              <div>
                <h3 style={{ margin: 0, fontSize: 19, fontWeight: 700, letterSpacing: "-0.01em", color: Ink }}>{title}</h3>
                <p style={{ margin: "8px 0 0", fontSize: 15, lineHeight: 1.5, color: Muted }}>{body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
