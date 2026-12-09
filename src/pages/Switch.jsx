import React from "react";
import { Link } from "react-router-dom";
import PageLayout from "../components/PageLayout";
import { SwitchSeo } from "../content/switch";
import { useSEO } from "../hooks/useSEO";
import { getSignupUrl } from "../utils/signupUrl";
import { useDemoForm } from "../context/DemoFormContext";
import { FEATURES, buildFeaturePath } from "../content/features";

const featureName = (slug) => FEATURES.find((feature) => feature.slug === slug)?.name ?? slug;

const GRADIENT = "bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent";

// What a brand runs today, and the Nobi features that take each job over.
const REPLACEMENTS = [
  {
    today: "An AI sales agent or stylist",
    nobi: "Support agent and product Q&A",
    body: "Answers fit, materials, compatibility and shipping questions from your own catalog, pages and policies, with a source for every answer.",
    slugs: ["automated-support", "product-page-qa"],
  },
  {
    today: "AI search",
    nobi: "AI search, typeahead and AI filters",
    body: "Understands what shoppers mean, sets filters from plain language, and never returns a dead end.",
    slugs: ["ai-search", "search-as-you-type", "ask-ai-filters"],
  },
  {
    today: "Upsells and recommendations",
    nobi: "Recommendations and cart assistant",
    body: "Related products on product pages and a helpful nudge in the cart, so more orders leave with more in them.",
    slugs: ["product-recommendations", "cart-assistant"],
  },
  {
    today: "Revenue reporting",
    nobi: "Insights",
    body: "What shoppers search for, ask about, click and buy, and the revenue that runs through Nobi.",
    slugs: ["insights"],
  },
  {
    today: "Agentic commerce",
    nobi: "ChatGPT and Claude connectors",
    body: "Your store inside ChatGPT and Claude, under your own name.",
    slugs: ["ai-connectors"],
  },
];

const REASONS = [
  {
    title: "Proven in A/B tests, not just dashboards",
    body: "Lucchese saw a 21% conversion lift against Shopify search in an A/B test. Kilte won a head-to-head by 21.7%. UNTUCKit saw +17.1% in a two-month pilot.",
  },
  {
    title: "Answers only from your content",
    body: "Nobi answers from your catalog, pages and policies, and says so when it doesn't know. You control what shows, where and when.",
  },
  {
    title: "Live in minutes, on any platform",
    body: "Paste one snippet. Shopify catalogs sync automatically, and any other store, headless included, points Nobi to its product feed.",
  },
  {
    title: "Simple, usage-based pricing",
    body: "Message bundles from $29 a month, with 100,000 free messages during your 30-day trial.",
  },
];

const STEPS = [
  { title: "Try it on your store", body: "Sign up free and see Nobi on your own catalog in the dashboard, with no credit card." },
  { title: "Test it against what you run today", body: "Hook Nobi into your A/B testing tool, or let us run the test with you." },
  { title: "Move your traffic when the numbers say so", body: "Roll out search, answers, recommendations and the cart assistant at your own pace." },
];

/** The page for brands moving off another AI shopping assistant or site search. */
export default function Switch() {
  const { onOpen } = useDemoForm();
  useSEO(SwitchSeo);

  return (
    <PageLayout>
      <div className="bg-gradient-to-b from-white via-white to-slate-50 text-black min-h-screen">
        <section className="relative overflow-hidden">
          <div className="absolute -left-32 -top-24 w-80 h-80 bg-purple-200/50 blur-3xl" aria-hidden />
          <div className="absolute right-[-120px] top-16 w-96 h-96 bg-blue-200/50 blur-3xl" aria-hidden />
          <div className="relative mx-auto max-w-4xl px-6 pb-16 pt-16 sm:pt-20 text-center space-y-6">
            <p className="text-sm font-semibold tracking-[0.2em] text-fuchsia-600 uppercase">Switching or looking for something new?</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05] text-slate-900 text-balance">
              Keep everything your shoppers rely on. <span className={GRADIENT}>Get more of it.</span>
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Nobi brings AI search, product answers, recommendations and cart help together in one install, and proves
              it in an A/B test against the tool you run today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
              <button
                onClick={onOpen}
                className="inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition bg-black text-white hover:opacity-90 shadow-sm h-12 px-7 text-base"
              >
                Talk to us about switching
              </button>
              <a
                href={getSignupUrl()}
                className="inline-flex items-center justify-center gap-2 rounded-2xl font-medium transition border border-slate-300 bg-white text-slate-900 hover:border-slate-400 h-12 px-7 text-base"
              >
                Start free
              </a>
            </div>
          </div>
        </section>

        <section className="bg-white border-t border-slate-100 py-16">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="text-3xl sm:text-4xl font-semibold text-slate-900 text-center">What you run today, on Nobi</h2>
            <div className="mt-10 divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white">
              {REPLACEMENTS.map((row) => (
                <div key={row.today} className="grid md:grid-cols-[1fr_1.6fr] gap-3 md:gap-8 p-6 sm:p-8">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">You have</div>
                    <div className="mt-1 text-lg font-semibold text-slate-900">{row.today}</div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">On Nobi</div>
                    <div className="mt-1 text-lg font-semibold text-slate-900">{row.nobi}</div>
                    <p className="mt-2 text-slate-600 leading-relaxed">{row.body}</p>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                      {row.slugs.map((slug) => (
                        <Link key={slug} to={buildFeaturePath(slug)} className="text-violet-600 hover:text-violet-800">
                          {featureName(slug)} →
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="text-3xl sm:text-4xl font-semibold text-slate-900 text-center">Why brands choose Nobi</h2>
            <div className="mt-10 grid sm:grid-cols-2 gap-5">
              {REASONS.map((reason) => (
                <div key={reason.title} className="rounded-3xl border border-slate-200 bg-white p-7">
                  <div className="text-lg font-semibold text-slate-900">{reason.title}</div>
                  <p className="mt-2 text-slate-600 leading-relaxed">{reason.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-center">
              <Link to="/customers" className="font-semibold text-violet-600 hover:text-violet-800">Read the customer stories →</Link>
            </p>
          </div>
        </section>

        <section className="bg-white border-t border-slate-100 py-16">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="text-3xl sm:text-4xl font-semibold text-slate-900 text-center">How switching works</h2>
            <ol className="mt-10 grid md:grid-cols-3 gap-5">
              {STEPS.map((step, i) => (
                <li key={step.title} className="rounded-3xl border border-slate-200 bg-slate-50 p-7">
                  <div className="text-sm font-semibold text-violet-600">0{i + 1}</div>
                  <div className="mt-2 text-lg font-semibold text-slate-900">{step.title}</div>
                  <p className="mt-2 text-slate-600 leading-relaxed">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-gradient-to-b from-[#17122f] to-[#1c1540] text-white py-20">
          <div className="mx-auto max-w-2xl px-6 text-center space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl sm:text-4xl font-semibold">Make the switch without the risk</h2>
              <p className="text-lg text-white/70">See Nobi on your own store, then let the numbers decide.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={onOpen}
                className="inline-flex items-center justify-center gap-2 rounded-2xl font-medium transition bg-white text-black hover:bg-white/90 shadow-sm h-12 px-6 text-base"
              >
                Talk to us about switching
              </button>
              <a
                href={getSignupUrl()}
                className="inline-flex items-center justify-center gap-2 rounded-2xl font-medium transition border border-white/30 bg-white/10 text-white h-12 px-6 text-base hover:border-white/50"
              >
                Start free
              </a>
            </div>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
