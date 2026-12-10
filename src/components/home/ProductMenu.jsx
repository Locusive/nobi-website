import React, { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import ScrollLink from "./ScrollLink";
import { ALL_FEATURES_PATH, FEATURE_GROUPS, FeatureGroupId, buildFeaturePath, listFeaturesInGroup } from "../../content/features";
import { SwitchSeo } from "../../content/switch";

// How long the menu waits after the pointer leaves before closing, so a diagonal move to the panel does not close it.
const CLOSE_DELAY_MS = 140;

// The menu's three columns, each holding two feature groups, so the panel stays short.
const MENU_COLUMNS = [
  [FeatureGroupId.Search, FeatureGroupId.Insights],
  [FeatureGroupId.Support, FeatureGroupId.Ecommerce],
  [FeatureGroupId.Engagement, FeatureGroupId.Connectors],
];

const groupHeadingStyle = { padding: "0 10px 6px", fontSize: 11.5, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#8a8498" };

/** One feature group: a small heading, then each feature's name as a plain link. */
function MenuGroup({ group, onChoose }) {
  return (
    <div style={{ minWidth: 0 }}>
      <div style={groupHeadingStyle}>{group.name}</div>
      {listFeaturesInGroup(group.id).map((feature) => (
        <ScrollLink key={feature.slug} to={buildFeaturePath(feature.slug)} onClick={onChoose} className="nb-menu-link" style={{ display: "block", padding: "6px 10px", borderRadius: 8, fontSize: 15, fontWeight: 500, color: "#1b1626", textDecoration: "none", whiteSpace: "nowrap" }}>
          {feature.name}
        </ScrollLink>
      ))}
    </div>
  );
}

/** The open menu: feature names by group in three columns, with the all-features and switch links below. */
function MenuPanel({ id, onChoose }) {
  const groupsById = Object.fromEntries(FEATURE_GROUPS.map((group) => [group.id, group]));

  return (
    <div id={id} className="nb-product-menu" style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)", paddingTop: 12, width: "min(760px, calc(100vw - 24px))", zIndex: 10 }}>
      <div style={{ background: "#ffffff", border: "1px solid rgba(20,16,40,0.08)", borderRadius: 20, boxShadow: "0 30px 70px -20px rgba(60,40,110,0.35)", overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12, padding: "22px 16px 16px" }}>
          {MENU_COLUMNS.map((column) => (
            <div key={column.join()} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {column.map((groupId) => (
                <MenuGroup key={groupId} group={groupsById[groupId]} onChoose={onChoose} />
              ))}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", padding: "12px 26px", background: "#f7f5fc", borderTop: "1px solid rgba(20,16,40,0.06)" }}>
          <ScrollLink to={ALL_FEATURES_PATH} onClick={onChoose} className="nb-menu-link" style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 14.5, fontWeight: 700, color: "#6d3bff", textDecoration: "none", padding: "4px 0" }}>
            Explore all features <ArrowRight size={16} />
          </ScrollLink>
          <ScrollLink to={SwitchSeo.path} onClick={onChoose} className="nb-menu-link" style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 14.5, fontWeight: 600, color: "#3a3646", textDecoration: "none", padding: "4px 0" }}>
            Switching tools? Compare Nobi <ArrowRight size={16} />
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
