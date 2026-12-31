import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import HomePage from "../src/pages/HomePage.jsx";
import Pricing from "../src/pages/Pricing.jsx";
import Product from "../src/pages/Product.jsx";
import { FeaturePageContent } from "../src/pages/FeaturePage.jsx";
import { FEATURES, buildFeaturePath } from "../src/content/features.js";
import ShopPage from "../src/pages/ShopPage.jsx";
import Privacy from "../src/pages/Privacy.jsx";
import About from "../src/pages/About.jsx";
import Switch from "../src/pages/Switch.jsx";
import Terms from "../src/pages/Terms.jsx";
import Blog from "../src/pages/Blog.jsx";
import FAQs from "../src/pages/FAQs.jsx";
import Bot from "../src/pages/Bot.jsx";
import CoveCubbyComparison from "../src/pages/CoveCubbyComparison.jsx";
import MarleySpoonCost from "../src/pages/MarleySpoonCost.jsx";
import { MarleySpoonPath } from "../src/content/marleySpoonCost.js";
import { CoveCubbyPath } from "../src/content/coveCubbyComparison.js";

import BaseusTwoScreens from "../src/pages/BaseusTwoScreens.jsx";
import DuvetCoverSize from "../src/pages/DuvetCoverSize.jsx";
import UsbCPowerCheck from "../src/pages/UsbCPowerCheck.jsx";
import PhoneCaseCheck from "../src/pages/PhoneCaseCheck.jsx";
import GiftBudget from "../src/pages/GiftBudget.jsx";
import SearchFromLink from "../src/pages/SearchFromLink.jsx";
import ShopNobiFaaPowerBank from "../src/pages/ShopNobiFaaPowerBank.jsx";
import { FaaPowerBankPath } from "../src/utils/shopNobiFaaPowerBank.js";
import ShopNobiChromebookUpdates from "../src/pages/ShopNobiChromebookUpdates.jsx";
import { ChromebookUpdatesPath } from "../src/utils/shopNobiChromebookUpdates.js";
import ShopNobiSamsungStorefront from "../src/pages/ShopNobiSamsungStorefront.jsx";
import { SamsungStorefrontPath } from "../src/utils/shopNobiSamsungStorefront.js";
import ShopNobiPuzzleRentOrBuy from "../src/pages/ShopNobiPuzzleRentOrBuy.jsx";
import { PuzzleRentOrBuyPath } from "../src/utils/shopNobiPuzzleRentOrBuy.js";
import ShopNobiDormFridgePolicy from "../src/pages/ShopNobiDormFridgePolicy.jsx";
import { DormFridgePath } from "../src/utils/shopNobiDormFridgePolicy.js";
import ShopNobiConditionCompare from "../src/pages/ShopNobiConditionCompare.jsx";
import { ConditionComparePath } from "../src/utils/shopNobiConditionCompare.js";
import ShopNobiLandscapeEnergy from "../src/pages/ShopNobiLandscapeEnergy.jsx";
import { LandscapeEnergyPath } from "../src/utils/shopNobiLandscapeEnergy.js";
import ShopNobiPackingList from "../src/pages/ShopNobiPackingList.jsx";
import { PackingListPath } from "../src/utils/shopNobiPackingList.js";
import ShopNobiHolidayReturns from "../src/pages/ShopNobiHolidayReturns.jsx";
import { HolidayReturnsPath } from "../src/utils/shopNobiHolidayReturns.js";
import ShopNobiLocalPickup from "../src/pages/ShopNobiLocalPickup.jsx";
import { LocalPickupPath } from "../src/utils/shopNobiLocalPickup.js";
import ShopNobiRetailerCart from "../src/components/shopNobi/ShopNobiRetailerCart.jsx";
import { RetailerCartEntry } from "../src/utils/shopNobiRetailerCart.js";
import ShopNobiSpanishCatalog from "../src/pages/ShopNobiSpanishCatalog.jsx";
import { SpanishCatalogSeo } from "../src/utils/shopNobiSpanishCatalog.js";
import ShopNobiShippingCountry from "../src/pages/ShopNobiShippingCountry.jsx";
import { ShippingCountrySeo } from "../src/utils/shopNobiShippingCountry.js";
import ShopNobiPeerChoice from "../src/pages/ShopNobiPeerChoice.jsx";
import { PeerChoiceSeo } from "../src/utils/shopNobiPeerChoice.js";
import ShopNobiDreoFilterMatch from "../src/pages/ShopNobiDreoFilterMatch.jsx";
import { DreoFilterMatchSeo } from "../src/utils/shopNobiDreoFilterMatch.js";
import GiftGuides from "../src/pages/GiftGuides.jsx";
import ShopGiftGuide from "../src/pages/ShopGiftGuide.jsx";
import GiftChooser from "../src/pages/GiftChooser.jsx";
import { GiftChooserSeo } from "../src/content/giftChooserProducts.js";
import { BaseusScreenPath } from "../src/content/baseusScreens.js";

import CustomerStories from "../src/pages/customers/index.jsx";
import UNTUCKitCustomer from "../src/pages/customers/UNTUCKit.jsx";
import LuccheseCustomer from "../src/pages/customers/Lucchese.jsx";
import KilteCustomer from "../src/pages/customers/Kilte.jsx";
import { CustomerStoriesSeo, UntuckitStorySeo, LuccheseStorySeo, KilteStorySeo } from "../src/content/customerStories.js";

import MindTheColorFit from "../src/pages/MindTheColorFit.jsx";
import { MindTheColorPath } from "../src/content/mindTheColor.js";
import ElectionNight from "../src/pages/ElectionNight.jsx";
import { ElectionNightPath } from "../src/content/electionNight.js";
import ShopNobiMcp from "../src/pages/ShopNobiMcp.jsx";
import { ShopNobiMcpPath } from "../src/content/shopNobiMcp.js";

const Pages = { "/": HomePage, "/pricing": Pricing, "/product": Product, "/shop": ShopPage, "/privacy": Privacy, "/terms": Terms, "/faqs": FAQs, "/blog": Blog };
Pages["/about"] = About;
Pages["/bot"] = Bot;
Pages["/switch"] = Switch;
Pages[CoveCubbyPath] = CoveCubbyComparison;
Pages[MarleySpoonPath] = MarleySpoonCost;
Pages[BaseusScreenPath] = BaseusTwoScreens;
Pages["/tools/duvet-cover-size"] = DuvetCoverSize;
Pages["/tools/usb-c-power-check"] = UsbCPowerCheck;
Pages["/tools/phone-case-check"] = PhoneCaseCheck;
Pages["/tools/gift-budget"] = GiftBudget;
Pages["/tools/search-from-link"] = SearchFromLink;
Pages[FaaPowerBankPath] = ShopNobiFaaPowerBank;
Pages[ChromebookUpdatesPath] = ShopNobiChromebookUpdates;
Pages[SamsungStorefrontPath] = ShopNobiSamsungStorefront;
Pages[PuzzleRentOrBuyPath] = ShopNobiPuzzleRentOrBuy;
Pages[DormFridgePath] = ShopNobiDormFridgePolicy;
Pages[ConditionComparePath] = ShopNobiConditionCompare;
Pages[LandscapeEnergyPath] = ShopNobiLandscapeEnergy;
Pages[PackingListPath] = ShopNobiPackingList;
Pages[HolidayReturnsPath] = ShopNobiHolidayReturns;
Pages[LocalPickupPath] = ShopNobiLocalPickup;
Pages[RetailerCartEntry] = ShopNobiRetailerCart;
Pages[SpanishCatalogSeo.path] = ShopNobiSpanishCatalog;
Pages[ShippingCountrySeo.path] = ShopNobiShippingCountry;
Pages[PeerChoiceSeo.path] = ShopNobiPeerChoice;
Pages[DreoFilterMatchSeo.path] = ShopNobiDreoFilterMatch;
Pages["/gift-guides"] = GiftGuides;
Pages[GiftChooserSeo.path] = GiftChooser;
Pages[MindTheColorPath] = MindTheColorFit;
Pages[ElectionNightPath] = ElectionNight;
Pages[ShopNobiMcpPath] = ShopNobiMcp;
Pages[CustomerStoriesSeo.path] = CustomerStories;
Pages[UntuckitStorySeo.path] = UNTUCKitCustomer;
Pages[LuccheseStorySeo.path] = LuccheseCustomer;
Pages[KilteStorySeo.path] = KilteCustomer;
for (const feature of FEATURES) {
  Pages[buildFeaturePath(feature.slug)] = () => <FeaturePageContent slug={feature.slug} />;
}

/** Render the same components visitors see, without browser APIs or effects. */
export function renderPageBody(path) {
  const Page = Pages[path];
  if (!Page) throw new Error(`No page renderer registered for ${path}`);
  return renderToStaticMarkup(
    <StaticRouter location={path}>
      <Page />
    </StaticRouter>
  );
}

/** Render a prebuilt Shop Nobi page the way ShopPage shows it before the live search loads. */
export function renderPrebuiltPageBody(content) {
  return renderToStaticMarkup(
    <StaticRouter location={content.path}>
      <ShopPage prebuiltContent={content} />
    </StaticRouter>
  );
}

export function renderGiftGuideBody(guide) {
  return renderToStaticMarkup(<StaticRouter location={guide.path}><ShopGiftGuide guide={guide} /></StaticRouter>);
}
