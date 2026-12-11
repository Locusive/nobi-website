import React, { StrictMode, Suspense, lazy, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigationType } from "react-router-dom";

// HomePage is eagerly loaded — it's the first thing every visitor sees
import HomePage from "./pages/HomePage.jsx";

// Everything else is lazy-loaded — only downloaded when navigated to
const Bot                = lazy(() => import("./pages/Bot.jsx"));
const Terms              = lazy(() => import("./pages/Terms.jsx"));
const Privacy            = lazy(() => import("./pages/Privacy.jsx"));
const About              = lazy(() => import("./pages/About.jsx"));
const Switch             = lazy(() => import("./pages/Switch.jsx"));
const FAQs               = lazy(() => import("./pages/FAQs.jsx"));
const Blog               = lazy(() => import("./pages/Blog.jsx"));
const BlogPost           = lazy(() => import("./pages/BlogPost.jsx"));
const Glossary           = lazy(() => import("./pages/Glossary.jsx"));
const GlossaryTerm       = lazy(() => import("./pages/GlossaryTerm.jsx"));
const CustomersIndex     = lazy(() => import("./pages/customers/index.jsx"));
const LuccheseCustomer   = lazy(() => import("./pages/customers/Lucchese.jsx"));
const UNTUCKitCustomer   = lazy(() => import("./pages/customers/UNTUCKit.jsx"));
const KilteCustomer      = lazy(() => import("./pages/customers/Kilte.jsx"));
const Pricing            = lazy(() => import("./pages/Pricing.jsx"));
const Product            = lazy(() => import("./pages/Product.jsx"));
const FeaturePage        = lazy(() => import("./pages/FeaturePage.jsx"));
const Webinar            = lazy(() => import("./pages/Webinar.jsx"));
const WebinarIPullRank   = lazy(() => import("./pages/WebinarIPullRank.jsx"));
const ShopPage           = lazy(() => import("./pages/ShopPage.jsx"));
const ShopExactProductPage = lazy(() => import("./pages/ShopExactProductPage.jsx"));
const ShopNobiMcp        = lazy(() => import("./pages/ShopNobiMcp.jsx"));
const CoveCubbyComparison = lazy(() => import("./pages/CoveCubbyComparison.jsx"));
const BaseusTwoScreens = lazy(() => import("./pages/BaseusTwoScreens.jsx"));
const DuvetCoverSize = lazy(() => import("./pages/DuvetCoverSize.jsx"));
const UsbCPowerCheck = lazy(() => import("./pages/UsbCPowerCheck.jsx"));
const PhoneCaseCheck = lazy(() => import("./pages/PhoneCaseCheck.jsx"));
const GiftBudget = lazy(() => import("./pages/GiftBudget.jsx"));
const SearchFromLink = lazy(() => import("./pages/SearchFromLink.jsx"));
const ShopNobiFaaPowerBank = lazy(() => import("./pages/ShopNobiFaaPowerBank.jsx"));
const ShopNobiChromebookUpdates = lazy(() => import("./pages/ShopNobiChromebookUpdates.jsx"));
const ShopNobiSamsungStorefront = lazy(() => import("./pages/ShopNobiSamsungStorefront.jsx"));
const ShopNobiPuzzleRentOrBuy = lazy(() => import("./pages/ShopNobiPuzzleRentOrBuy.jsx"));
const ShopNobiDormFridgePolicy = lazy(() => import("./pages/ShopNobiDormFridgePolicy.jsx"));
const ShopNobiConditionCompare = lazy(() => import("./pages/ShopNobiConditionCompare.jsx"));
const ShopNobiLandscapeEnergy = lazy(() => import("./pages/ShopNobiLandscapeEnergy.jsx"));
const ShopNobiPackingList = lazy(() => import("./pages/ShopNobiPackingList.jsx"));
const ShopNobiHolidayReturns = lazy(() => import("./pages/ShopNobiHolidayReturns.jsx"));
const ShopNobiLocalPickup = lazy(() => import("./pages/ShopNobiLocalPickup.jsx"));
const ShopNobiRetailerCart = lazy(() => import("./components/shopNobi/ShopNobiRetailerCart.jsx"));
const ShopNobiSpanishCatalog = lazy(() => import("./pages/ShopNobiSpanishCatalog.jsx"));
const ShopNobiShippingCountry = lazy(() => import("./pages/ShopNobiShippingCountry.jsx"));
const ShopNobiPeerChoice = lazy(() => import("./pages/ShopNobiPeerChoice.jsx"));
const ShopNobiDreoFilterMatch = lazy(() => import("./pages/ShopNobiDreoFilterMatch.jsx"));
const GiftGuides = lazy(() => import("./pages/GiftGuides.jsx"));
const ShopGiftGuide = lazy(() => import("./pages/ShopGiftGuide.jsx"));
const GiftChooser = lazy(() => import("./pages/GiftChooser.jsx"));
const MarleySpoonCost = lazy(() => import("./pages/MarleySpoonCost.jsx"));
const MindTheColorFit = lazy(() => import("./pages/MindTheColorFit.jsx"));
const ElectionNight = lazy(() => import("./pages/ElectionNight.jsx"));
const NotFound           = lazy(() => import("./pages/NotFound.jsx"));

import { RequestDemoModal } from "./components/DemoModals.jsx";
import { DemoFormProvider } from "./context/DemoFormContext.jsx";
import { useAssistantModeReload } from "./hooks/useAssistantModeReload.js";
import "./index.css";
// Keep the static checklist styled before its lazy route loads, including without JavaScript.
import "./pages/ElectionNight.css";
import "./pages/GiftChooser.css";
import "./pages/ShopGiftGuide.css";
// The prerendered agent connection page needs its layout before the lazy route loads.
import "./pages/ShopNobiMcp.css";

const SCROLL_KEY_PREFIX = "nobi-scroll:";

// The browser's own automatic scroll restoration can fire asynchronously and
// fight a router-driven scrollTo (it did — see the effects below). Take full
// manual control instead: we decide scroll position on every navigation.
if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

function App() {
  const location = useLocation();
  const navigationType = useNavigationType();
  useAssistantModeReload();

  const [isFormOpen, setIsFormOpen] = useState(() => {
    const params = new URLSearchParams(location.search);
    return isContactParamTrue(params);
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (isContactParamTrue(params)) {
      setIsFormOpen(true);
    }
  }, [location.search]);

  // Decide the scroll position on every navigation: forward (PUSH or REPLACE) opens the new page at the top,
  // while back and forward (POP) restore where the visitor was, read from sessionStorage so it survives a reload.
  useEffect(() => {
    const saved = navigationType === "POP" ? sessionStorage.getItem(SCROLL_KEY_PREFIX + location.pathname) : null;
    window.scrollTo({ top: saved ? parseInt(saved, 10) : 0, left: 0, behavior: "instant" });
  }, [location.pathname, navigationType]);

  // Continuously remember scroll position per path so the restore above has
  // something real to read.
  useEffect(() => {
    const key = SCROLL_KEY_PREFIX + location.pathname;
    let raf = null;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        sessionStorage.setItem(key, String(window.scrollY));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [location.pathname]);

  return (
    <DemoFormProvider isOpen={isFormOpen} onOpen={() => setIsFormOpen(true)}>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/glossary/:slug" element={<GlossaryTerm />} />
          <Route path="/customers" element={<CustomersIndex />} />
          <Route path="/customers/lucchese" element={<LuccheseCustomer />} />
          <Route path="/customers/untuckit" element={<UNTUCKitCustomer />} />
          <Route path="/customers/kilte" element={<KilteCustomer />} />
          <Route path="/bot" element={<Bot />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/about" element={<About />} />
          <Route path="/switch" element={<Switch />} />
          <Route path="/pricing" element={<Pricing />} />
          {["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname) && (
            <Route path="/pricing/ideas" element={<Navigate to="/pricing" replace />} />
          )}
          <Route path="/product" element={<Product />} />
          <Route path="/product/:slug" element={<FeaturePage />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route path="/webinar" element={<Webinar />} />
          <Route path="/webinar/ipullrank" element={<WebinarIPullRank />} />
          <Route path="/tools/cove-vs-cubby" element={<CoveCubbyComparison />} />
          <Route path="/tools/marley-spoon-cost" element={<MarleySpoonCost />} />
          <Route path="/tools/baseus-two-screens" element={<BaseusTwoScreens />} />
          <Route path="/tools/duvet-cover-size" element={<DuvetCoverSize />} />
          <Route path="/tools/usb-c-power-check" element={<UsbCPowerCheck />} />
          <Route path="/tools/phone-case-check" element={<PhoneCaseCheck />} />
          <Route path="/tools/gift-budget" element={<GiftBudget />} />
          <Route path="/tools/search-from-link" element={<SearchFromLink />} />
          <Route path="/tools/power-bank-carry-on-rating" element={<ShopNobiFaaPowerBank />} />
          <Route path="/tools/chromebook-update-support" element={<ShopNobiChromebookUpdates />} />
          <Route path="/tools/samsung-appliance-seller-check" element={<ShopNobiSamsungStorefront />} />
          <Route path="/tools/wooden-puzzle-rent-or-buy" element={<ShopNobiPuzzleRentOrBuy />} />
          <Route path="/tools/dorm-fridge-capacity" element={<ShopNobiDormFridgePolicy />} />
          <Route path="/tools/bose-new-vs-refurbished" element={<ShopNobiConditionCompare />} />
          <Route path="/tools/landscape-lighting-cost" element={<ShopNobiLandscapeEnergy />} />
          <Route path="/tools/travel-packing-list" element={<ShopNobiPackingList />} />
          <Route path="/tools/holiday-return-dates" element={<ShopNobiHolidayReturns />} />
          <Route path="/tools/local-pickup" element={<ShopNobiLocalPickup />} />
          <Route path="/tools/cart-lookup" element={<ShopNobiRetailerCart />} />
          <Route path="/tools/comprar-en-espanol" element={<ShopNobiSpanishCatalog />} />
          <Route path="/tools/shipping-country" element={<ShopNobiShippingCountry />} />
          <Route path="/tools/headphone-choice" element={<ShopNobiPeerChoice />} />
          <Route path="/tools/dreo-filter-match" element={<ShopNobiDreoFilterMatch />} />
          <Route path="/gift-guides" element={<GiftGuides />} />
          <Route path="/gift-guides/:slug" element={<ShopGiftGuide />} />
          <Route path="/tools/gift-chooser" element={<GiftChooser />} />
          <Route path="/tools/mindthecolor-fit" element={<MindTheColorFit />} />
          <Route path="/election-night-survival-kit" element={<ElectionNight />} />
          {/* The assistant bundle fills these pages (see index.html); the
              route only mounts the SEO shell. /shop/* covers the sub-paths
              the Shop Nobi experience may navigate to. */}
          <Route path="/shop/mcp" element={<ShopNobiMcp />} />
          <Route path="/shop/item/:variantId" element={<ShopExactProductPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/shop/*" element={<ShopPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>

      <RequestDemoModal open={isFormOpen} onClose={() => setIsFormOpen(false)} />
    </DemoFormProvider>
  );
}


function isContactParamTrue(params) {
  const value = params.get("contact-us");
  if (!value) return false;
  return ["1", "true", "yes", "open"].includes(value.toLowerCase());
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
