import React, { useRef } from "react";
import { recordRecordedDemoPlay } from "../../utils/shopNobiRecordedDemo.js";

/** A dated screen recording, shown only on the explicit experiment landing. */
export default function RecordedSearchDemo() {
  const dialogRef = useRef(null);
  const videoRef = useRef(null);
  const close = () => {
    videoRef.current?.pause();
    dialogRef.current?.close();
  };
  return (
    <>
      <button type="button" className="shop-nobi-recorded-demo-prompt" onClick={() => dialogRef.current?.showModal()}>
        <span aria-hidden="true" className="shop-nobi-recorded-demo-play">▶</span>
        <span><strong>See a real Shop Nobi search</strong><small>15-second recorded example · Nov 30</small></span>
      </button>
      <dialog ref={dialogRef} className="shop-nobi-recorded-demo-dialog" aria-labelledby="shop-nobi-recorded-demo-title"
        onClose={() => videoRef.current?.pause()}
        onClick={event => { if (event.target === dialogRef.current) close(); }}>
        <div className="shop-nobi-recorded-demo-dialog-content">
          <button type="button" className="shop-nobi-recorded-demo-close" onClick={close} aria-label="Close recorded example">×</button>
          <p className="shop-nobi-recorded-demo-eyebrow">Recorded search example · Nov 30, 2026</p>
          <h2 id="shop-nobi-recorded-demo-title">A specific query, a product card, and Buy</h2>
          <p>Watch a recorded serum query, its resulting card, and the Buy dialog. The final screen is a separately labeled verification after a search fix.</p>
          <video ref={videoRef} controls playsInline preload="none" poster="/media/serum-search-demo-review-poster.png"
            width="1440" height="1080" aria-label="Silent recorded Shop Nobi serum search example from November 30, 2026"
            onPlay={() => recordRecordedDemoPlay()}>
            <source src="/media/serum-search-demo-acquisition-review.mp4" type="video/mp4" />
            Your browser cannot play this recorded example.
          </video>
          <p className="shop-nobi-recorded-demo-note">Silent, captioned video from two separately labeled sessions. This dated recording is not a live price, stock, or skin-benefit claim. Check current details with the seller. Shop Nobi may earn a commission from qualifying purchases.</p>
          <a href="#shop-nobi-live-search" onClick={close}>Try your own search ↓</a>
        </div>
      </dialog>
    </>
  );
}
