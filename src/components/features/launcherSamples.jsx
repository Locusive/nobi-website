import React from "react";
import { ArrowUp, Search, Sparkles } from "lucide-react";
import { INK, MUTED, SampleCard, VIOLET } from "./sampleParts";
import { ProductImage, SAMPLE_PRODUCT as P } from "./productTiles";

// The Where Nobi appears sample: a store page with each launch element named, and the rules for when and where they show.

const HAIRLINE = "1px solid rgba(20,16,40,0.07)";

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
