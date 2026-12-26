"use client";
import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { C } from "./shared";

/** The one dialog the Leads page uses: small, centred, soft backdrop, header / scrolling body / actions. On a phone it sits
 *  at the bottom of the screen. Escape and a click outside close only the dialog on top. */
const stack: string[] = [];

export default function Modal({ title, subtitle, onClose, children, footer, width = 440, z = 100 }: {
  title: React.ReactNode; subtitle?: React.ReactNode; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; width?: number; z?: number;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    stack.push(id);
    const before = document.activeElement as HTMLElement | null;
    if (!box.current?.contains(document.activeElement)) box.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && stack[stack.length - 1] === id) close.current(); };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      stack.splice(stack.indexOf(id), 1);
      before?.focus?.();
    };
  }, [id]);

  return (
    <div className="fixed inset-0 flex items-end justify-center sm:items-center sm:p-4" style={{ zIndex: z, background: "rgba(27,26,24,.45)", colorScheme: "light", animation: "lx-fade .15s ease-out" }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <style>{`@keyframes lx-fade{from{opacity:0}}@keyframes lx-pop{from{opacity:0;transform:translateY(8px) scale(.98)}}@media (prefers-reduced-motion:reduce){.lx-modal{animation:none !important}}`}</style>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={`${id}-t`} className="lx-modal flex max-h-[88dvh] w-full flex-col rounded-t-[20px] outline-none sm:rounded-[20px] overflow-hidden" style={{ maxWidth: width <= 400 ? 460 : Math.max(width, 680), background: C.panel, color: C.ink, boxShadow: "0 16px 48px rgba(0,0,0,.18)", animation: "lx-pop .18s ease-out" }}>
        <div className="flex items-start justify-between gap-3 px-6 pb-4 pt-5" style={{ borderBottom: `1px solid ${C.line}` }}>
          <div className="min-w-0">
            <h2 id={`${id}-t`} className="truncate text-[20px] font-bold">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[13px]" style={{ color: C.sub }}>{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className="-mr-1.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors hover:bg-[#f4f3f0]" style={{ color: C.sub }} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="flex items-center justify-end gap-3 px-6 pb-[calc(16px+env(safe-area-inset-bottom))] pt-4" style={{ background: "#faf9fc", borderTop: `1px solid ${C.line}` }}>{footer}</div>}
      </div>
    </div>
  );
}
