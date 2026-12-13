"use client";

import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT, ADSENSE_IN_ARTICLE_SLOT } from "@/lib/site";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export default function AdSenseInArticle() {
  const pushedRef = useRef(false);

  useEffect(() => {
    if (pushedRef.current) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script not loaded or blocked
    }
  }, []);

  return (
    <div className="my-6 overflow-hidden">
      <ins
        className="adsbygoogle"
        style={{ display: "block", textAlign: "center" }}
        data-ad-layout="in-article"
        data-ad-format="fluid"
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={ADSENSE_IN_ARTICLE_SLOT}
      />
    </div>
  );
}
