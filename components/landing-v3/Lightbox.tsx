"use client";
import { useEffect, useRef, useState } from "react";

/** Pressing any screenshot (`a.open`) shows the whole picture in a popup. Closes on ×, Esc or a press outside it.
 *  With a modifier key, or without JavaScript, the link simply opens the picture. */
export function Lightbox() {
  const box = useRef<HTMLDialogElement>(null);
  const [shot, setShot] = useState<{ src: string; alt: string } | null>(null);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a.open") as HTMLAnchorElement | null;
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      setShot({ src: a.getAttribute("href")!, alt: a.querySelector("img")?.alt || a.dataset.alt || "MenCra screen" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  useEffect(() => {
    if (shot && !box.current?.open) box.current?.showModal();
  }, [shot]);
  return (
    <dialog ref={box} className="lightbox" aria-label={shot?.alt} onClose={() => setShot(null)} onClick={(e) => { if (e.target === e.currentTarget) box.current?.close(); }}>
      {shot && (
        <figure>
          <button type="button" aria-label="Close" onClick={() => box.current?.close()}>×</button>
          <img src={shot.src} alt={shot.alt} width={2048} height={1560} />
        </figure>
      )}
    </dialog>
  );
}
