"use client";

import { useEffect, useRef } from "react";

/**
 * Comments and reactions powered by Giscus (GitHub Discussions).
 * Fill these in from https://giscus.app after enabling Discussions on a PUBLIC repo
 * and installing the Giscus app on it. Until `repoId` is set, nothing renders.
 */
const GISCUS = {
  repo: "", // e.g. "shaittoo/portfolio"
  repoId: "",
  category: "Announcements",
  categoryId: "",
};

function currentTheme() {
  const picked = document.documentElement.dataset.theme;
  const dark = picked ? picked === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  return dark ? "dark" : "light";
}

export default function Comments({ term }: { term: string }) {
  const box = useRef<HTMLDivElement>(null);
  const configured = Boolean(GISCUS.repo && GISCUS.repoId && GISCUS.categoryId);

  useEffect(() => {
    const el = box.current;
    if (!configured || !el) return;

    const s = document.createElement("script");
    s.src = "https://giscus.app/client.js";
    s.async = true;
    s.crossOrigin = "anonymous";
    const attrs: Record<string, string> = {
      "data-repo": GISCUS.repo,
      "data-repo-id": GISCUS.repoId,
      "data-category": GISCUS.category,
      "data-category-id": GISCUS.categoryId,
      "data-mapping": "specific",
      "data-term": term,
      "data-strict": "1",
      "data-reactions-enabled": "1",
      "data-emit-metadata": "0",
      "data-input-position": "bottom",
      "data-theme": currentTheme(),
      "data-lang": "en",
      "data-loading": "lazy",
    };
    for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
    el.appendChild(s);

    // Keep Giscus in step with the site's light/dark switch.
    const mo = new MutationObserver(() => {
      const frame = el.querySelector<HTMLIFrameElement>("iframe.giscus-frame");
      frame?.contentWindow?.postMessage({ giscus: { setConfig: { theme: currentTheme() } } }, "https://giscus.app");
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      mo.disconnect();
      el.replaceChildren();
    };
  }, [configured, term]);

  if (!configured) return null;
  return (
    <section aria-label="Comments" className="mt-20 border-t border-line pt-12">
      <div ref={box} />
    </section>
  );
}
