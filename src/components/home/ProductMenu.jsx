import React, { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import ScrollLink from "./ScrollLink";
import { ALL_FEATURES_PATH, FEATURE_GROUPS, FeatureGroupId, buildFeaturePath, listFeaturesInGroup } from "../../content/features";
import { SwitchSeo } from "../../content/switch";

// How long the menu waits after the pointer leaves before closing, so a diagonal move to the panel does not close it.
const CLOSE_DELAY_MS = 140;

// The menu's three columns of feature groups, balanced so the panel stays short.
const MENU_COLUMNS = [
  [FeatureGroupId.Search, FeatureGroupId.Insights],
  [FeatureGroupId.Support, FeatureGroupId.Ecommerce, FeatureGroupId.Connectors],
  [FeatureGroupId.Engagement, FeatureGroupId.Customization],
];

const groupHeadingStyle = { margin: "0 8px 8px", paddingBottom: 8, borderBottom: "1px solid rgba(20,16,40,0.1)", fontSize: 16, fontWeight: 700, letterSpacing: "-0.01em", color: "#1b1626" };

// A few of the tools the switch page compares, shown small in the menu's switch card.
const SWITCH_CARD_LOGOS = [
  { src: "/media/logos/switch/algolia.svg", alt: "Algolia", height: 15 },
  { src: "/media/logos/switch/klevu.png", alt: "Klevu", height: 18 },
  { src: "/media/logos/switch/constructor.svg", alt: "Constructor", height: 13 },
  { src: "/media/logos/switch/boost.svg", alt: "Boost", height: 18 },
];

/** One feature group: a small heading, then each feature's icon and name as a link. */
function MenuGroup({ group, onChoose }) {
  return (
    <div style={{ minWidth: 0 }}>
      <div style={groupHeadingStyle}>{group.name}</div>
      {listFeaturesInGroup(group.id).map((feature) => (
        <ScrollLink key={feature.slug} to={buildFeaturePath(feature.slug)} onClick={onChoose} className="nb-menu-link" style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 8px", borderRadius: 10, fontSize: 14.5, fontWeight: 500, lineHeight: 1.25, color: "#3a3646", textDecoration: "none", whiteSpace: "normal" }}>
          <span style={{ flex: "none", width: 28, height: 28, borderRadius: 8, background: "#f1ecff", color: "#6d3bff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <feature.icon size={15} strokeWidth={2.1} />
          </span>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 14.5, fontWeight: 600, color: "#1b1626" }}>{feature.name}</span>
            <span style={{ display: "block", marginTop: 2, fontSize: 12.5, fontWeight: 400, color: "#7a748a" }}>{feature.menuHint}</span>
          </span>
        </ScrollLink>
      ))}
    </div>
  );
}

/** A card beside the features that points visitors who use another tool to the switch page. */
function SwitchCard({ onChoose }) {
  return (
    <ScrollLink to={SwitchSeo.path} onClick={onChoose} className="nb-menu-card" style={{ display: "flex", flexDirection: "column", gap: 10, padding: 18, borderRadius: 16, background: "#f7f5fc", border: "1px solid rgba(109,59,255,0.12)", textDecoration: "none", color: "#1b1626" }}>
      <span style={{ fontSize: 15.5, fontWeight: 700, lineHeight: 1.25 }}>Using another tool?</span>
      <span style={{ fontSize: 13.5, lineHeight: 1.45, color: "#615b70", whiteSpace: "normal" }}>See how Nobi compares, side by side.</span>
      <span style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, margin: "4px 0" }}>
        {SWITCH_CARD_LOGOS.map((logo) => (
          <span key={logo.alt} style={{ height: 34, borderRadius: 8, background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <img src={logo.src} alt={logo.alt} style={{ height: logo.height, width: "auto", maxWidth: "80%" }} loading="lazy" />
          </span>
        ))}
      </span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: "auto", fontSize: 14, fontWeight: 700, color: "#6d3bff" }}>
        Compare Nobi <ArrowRight size={15} />
      </span>
    </ScrollLink>
  );
}

/** The open menu: features by group in three columns, a switch card, and the all-features link below. */
function MenuPanel({ id, onChoose }) {
  const groupsById = Object.fromEntries(FEATURE_GROUPS.map((group) => [group.id, group]));

  return (
    <div id={id} className="nb-product-menu" style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)", paddingTop: 12, width: "min(1080px, calc(100vw - 24px))", zIndex: 10 }}>
      <div style={{ background: "#ffffff", border: "1px solid rgba(20,16,40,0.08)", borderRadius: 20, boxShadow: "0 30px 70px -20px rgba(60,40,110,0.35)", overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr)) 210px", gap: 12, padding: "22px 18px 18px" }}>
          {MENU_COLUMNS.map((column) => (
            <div key={column.join()} style={{ display: "flex", flexDirection: "column", gap: 26 }}>
              {column.map((groupId) => (
                <MenuGroup key={groupId} group={groupsById[groupId]} onChoose={onChoose} />
              ))}
            </div>
          ))}
          <SwitchCard onChoose={onChoose} />
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", padding: "12px 26px", background: "#f7f5fc", borderTop: "1px solid rgba(20,16,40,0.06)" }}>
          <ScrollLink to={ALL_FEATURES_PATH} onClick={onChoose} className="nb-menu-link" style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 14.5, fontWeight: 700, color: "#6d3bff", textDecoration: "none", padding: "4px 0" }}>
            Explore all features <ArrowRight size={16} />
          </ScrollLink>
        </div>
      </div>
    </div>
  );
}

/** Closes the menu when the visitor presses Escape or clicks anywhere outside it. */
function useCloseOnEscapeOrOutsideClick(isOpen, wrapperRef, triggerRef, close) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      close();
      triggerRef.current?.focus();
    };
    const onPointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) close();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, wrapperRef, triggerRef, close]);
}

/** The Product item in the desktop nav. It opens on hover or click and lists every feature by group. */
export default function ProductMenu({ linkStyle }) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const closeTimer = useRef(null);
  const panelId = useId();

  const cancelClose = () => clearTimeout(closeTimer.current);
  const open = () => {
    cancelClose();
    setIsOpen(true);
  };
  const close = () => {
    cancelClose();
    setIsOpen(false);
  };
  const closeSoon = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setIsOpen(false), CLOSE_DELAY_MS);
  };

  useCloseOnEscapeOrOutsideClick(isOpen, wrapperRef, triggerRef, close);
  useEffect(() => cancelClose, []);

  return (
    <div ref={wrapperRef} onPointerEnter={(event) => event.pointerType === "mouse" && open()} onPointerLeave={(event) => event.pointerType === "mouse" && closeSoon()}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => (isOpen ? close() : open())}
        className="nb-menu-trigger"
        style={{ ...linkStyle, display: "inline-flex", alignItems: "center", gap: 5, background: "none", border: "none", padding: 0, fontFamily: "inherit", fontSize: "inherit" }}
      >
        Product
        <ChevronDown size={15} strokeWidth={2.4} style={{ transition: "transform .18s ease", transform: isOpen ? "rotate(180deg)" : "none" }} />
      </button>
      {isOpen && <MenuPanel id={panelId} onChoose={close} />}
    </div>
  );
}
