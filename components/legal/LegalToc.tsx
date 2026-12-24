"use client";
import { useEffect, useState } from "react";

/** "On this page": built from the page's own h2 headings, with the one being read highlighted. Hidden when there are fewer than three. */
export default function LegalToc() {
  const [items, setItems] = useState<{ id: string; text: string }[]>([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const hs = Array.from(document.querySelectorAll<HTMLElement>(".legal-body h2"));
    const used = new Set<string>();
    const list = hs.map((h, i) => {
      let id = h.id || (h.textContent || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `s${i}`;
      while (used.has(id)) id += "-x";
      used.add(id); h.id = id;
      return { id, text: (h.textContent || "").trim() };
    });
    setItems(list);
    if (!hs.length) return;
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (vis) setActive(vis.target.id);
    }, { rootMargin: "-90px 0px -65% 0px" });
    hs.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, []);

  if (items.length < 3) return null;
  return (
    <nav className="legal-toc" aria-label="On this page">
      <b>On this page</b>
      <ol>
        {items.map((it) => (
          <li key={it.id}><a href={`#${it.id}`} aria-current={active === it.id ? "true" : undefined}>{it.text}</a></li>
        ))}
      </ol>
    </nav>
  );
}
