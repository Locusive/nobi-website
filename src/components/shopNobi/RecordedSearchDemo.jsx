import React from "react";
import { recordRecordedDemoPlay } from "../../utils/shopNobiRecordedDemo.js";

/** A dated screen recording, shown only on the explicit experiment landing. */
export default function RecordedSearchDemo() {
  return (
    <section className="shop-nobi-recorded-demo" aria-labelledby="shop-nobi-recorded-demo-title">
      <div className="shop-nobi-recorded-demo-copy">
        <p className="shop-nobi-recorded-demo-eyebrow">A recorded search example · Nov 30, 2026</p>
        <h1 id="shop-nobi-recorded-demo-title">See a specific search lead to a product card</h1>
        <p>Watch a recorded serum query, the resulting product card, and the Buy dialog. The final screen is a separately labeled verification after a search fix.</p>
        <p className="shop-nobi-recorded-demo-note">This is a dated recording, not a live price, stock, or skin-benefit claim. Check current details with the seller. Shop Nobi may earn a commission from qualifying purchases.</p>
        <a href="#shop-nobi-live-search">Try your own search ↓</a>
      </div>
      <div className="shop-nobi-recorded-demo-media">
        <video controls playsInline preload="none" poster="/media/serum-search-demo-review-poster.png"
          width="1440" height="1080" aria-label="Silent recorded Shop Nobi serum search example from November 30, 2026"
          onPlay={() => recordRecordedDemoPlay()}>
          <source src="/media/serum-search-demo-acquisition-review.mp4" type="video/mp4" />
          Your browser cannot play this recorded example.
        </video>
        <p>Silent video; each step is captioned. The two search sessions are labeled separately.</p>
      </div>
    </section>
  );
}
