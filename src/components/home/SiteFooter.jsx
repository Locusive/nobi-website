import React from "react";
import ScrollLink from "./ScrollLink";
import { ExternalLink } from "lucide-react";
import logo from "../../assets/nobi-logo@2x.webp";
import { ALL_FEATURES_PATH } from "../../content/features";
import { SwitchSeo } from "../../content/switch";

// The footer's link columns. `to` is an in-app link; `href` is a plain link, used for Shop Nobi pages (so the page
// loads fresh and the assistant starts as Shop Nobi) and for other sites. Add every new public page to a column.
const COLUMNS = [
  {
    title: "Product",
    links: [
      { to: ALL_FEATURES_PATH, label: "All features" },
      { to: "/pricing", label: "Pricing" },
      { to: SwitchSeo.path, label: "Switch to Nobi" },
      { to: "/faqs", label: "FAQs" },
      { href: "https://docs.nobi.ai", label: "Docs", external: true },
    ],
  },
  {
    title: "Customers",
    links: [
      { to: "/customers", label: "Case studies" },
      { to: "/customers/lucchese", label: "Lucchese" },
      { to: "/customers/untuckit", label: "UNTUCKit" },
      { to: "/customers/kilte", label: "Kilte" },
    ],
  },
  {
    title: "Resources",
    links: [
      { to: "/blog", label: "Blog" },
      { to: "/glossary", label: "Glossary" },
      { to: "/bot", label: "NobiBot" },
    ],
  },
  {
    title: "Shop Nobi",
    links: [
      { href: "/shop", label: "Shop Nobi searches" },
      { href: "/shop/mcp", label: "Shop Nobi for AI agents" },
      { href: "/gift-guides", label: "Gift guides" },
      { href: "/about", label: "About Shop Nobi" },
    ],
  },
];

const linkStyle = { color: "inherit", textDecoration: "none" };

function FooterLink({ link }) {
  if (link.to) {
    return <ScrollLink to={link.to} style={linkStyle}>{link.label}</ScrollLink>;
  }
  return (
    <a href={link.href} style={{ ...linkStyle, display: "inline-flex", alignItems: "center", gap: 5 }}>
      {link.label}
      {link.external && <ExternalLink size={12} style={{ flex: "none" }} />}
    </a>
  );
}

const iconStyle = { display: "inline-flex", width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.08)", color: "#fff", textDecoration: "none" };

export default function SiteFooter() {
  return (
    <footer style={{ background: "#100a24", color: "rgba(255,255,255,0.6)", padding: "clamp(48px,6vw,64px) clamp(24px,5vw,80px) 32px" }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", display: "flex", gap: "40px 56px", flexWrap: "wrap", justifyContent: "space-between" }}>
        <div style={{ flex: "0 0 auto", display: "flex", flexDirection: "column", gap: 20 }}>
          <ScrollLink to="/" style={{ display: "block" }}>
            <img src={logo} alt="Nobi" style={{ height: 40, width: "auto", display: "block", filter: "brightness(0) invert(1)" }} />
          </ScrollLink>
          <div style={{ display: "flex", gap: 11 }}>
            <a href="https://www.youtube.com/@trynobi/videos" aria-label="YouTube" style={iconStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M23 12s0-3.2-.4-4.7a2.5 2.5 0 0 0-1.8-1.8C19.3 5 12 5 12 5s-7.3 0-8.8.5A2.5 2.5 0 0 0 1.4 7.3C1 8.8 1 12 1 12s0 3.2.4 4.7a2.5 2.5 0 0 0 1.8 1.8C4.7 19 12 19 12 19s7.3 0 8.8-.5a2.5 2.5 0 0 0 1.8-1.8C23 15.2 23 12 23 12zM9.8 15.3V8.7l5.7 3.3z" />
              </svg>
            </a>
            <a href="https://www.linkedin.com/company/nobiai/" aria-label="LinkedIn" style={iconStyle}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM10 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4 0 4.75 2.65 4.75 6.1V21H18v-5.5c0-1.3 0-3-1.85-3s-2.15 1.45-2.15 2.9V21H10z" />
              </svg>
            </a>
          </div>
        </div>
        <nav aria-label="Footer" className="nb-footer-cols" style={{ flex: "1 1 600px", display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "32px 28px", fontSize: 14 }}>
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(255,255,255,0.9)" }}>{column.title}</div>
              <ul style={{ listStyle: "none", margin: "14px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                {column.links.map((link) => (
                  <li key={link.label}><FooterLink link={link} /></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div style={{ maxWidth: 1160, margin: "40px auto 0", paddingTop: 20, borderTop: "1px solid rgba(255,255,255,0.1)", display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", fontSize: 13 }}>
        <span>
          Nobi is made with ❤️ by the friendly folks at{" "}
          <a href="https://locusive.com/" style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}>Locusive</a>
        </span>
        <div style={{ display: "flex", gap: 22 }}>
          <ScrollLink to="/privacy" style={linkStyle}>Privacy</ScrollLink>
          <ScrollLink to="/terms" style={linkStyle}>Terms</ScrollLink>
        </div>
      </div>
    </footer>
  );
}
