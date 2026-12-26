"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { useStore } from "@/lib/store";

/** The QR pairing flow as a modal, reused by both the WhatsApp page and the Connect page.
 *
 *  Self-contained: it owns its own status poll and QR rendering, so a caller only has to open it
 *  and be told when the link succeeds. Poll runs only while the modal is open (the interval is
 *  torn down on close), so a closed modal costs nothing.
 *
 *  It links a WhatsApp; it does not send anything. */
type Status = { status: string; qr: string | null; phone: string | null };

export default function WhatsAppConnectModal({
  open,
  onClose,
  onConnected,
}: {
  open: boolean;
  onClose: () => void;
  onConnected?: (phone: string | null) => void;
}) {
  const { toast } = useStore();
  const [status, setStatus] = useState<Status | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [connecting, setConnecting] = useState(false);
  /** Why the code did not come (shown in the window, not only in a toast that disappears). The server restarts for a minute after every update, so two quiet retries come first. */
  const [problem, setProblem] = useState("");
  const retries = useRef(0);

  const poll = useCallback(async () => {
    try {
      const r = await fetch("/api/whatsapp/status").then((x) => x.json());
      if (r.ok) setStatus({ status: r.status, qr: r.qr ?? null, phone: r.phone ?? null });
    } catch { /* transient */ }
  }, []);

  // Poll only while open; faster while a QR is on screen (it rotates ~20s).
  useEffect(() => {
    if (!open) return;
    poll();
    const id = setInterval(poll, status?.status === "pairing" ? 2500 : 6000);
    return () => clearInterval(id);
  }, [open, poll, status?.status]);

  useEffect(() => {
    if (status?.qr) {
      QRCode.toDataURL(status.qr, { width: 528, margin: 1, errorCorrectionLevel: "H", color: { dark: "#111b21", light: "#ffffff" } })
        .then(setQrDataUrl)
        .catch(() => setQrDataUrl(""));
    } else setQrDataUrl("");
  }, [status?.qr]);

  // Tell the caller the moment we connect, then let them close.
  useEffect(() => {
    if (status?.status === "connected") onConnected?.(status.phone);
  }, [status?.status, status?.phone, onConnected]);

  // Esc to close; lock body scroll while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  const startConnect = async () => {
    setConnecting(true);
    setProblem("");
    let failed = "";
    try {
      const r = await fetch("/api/whatsapp/connect", { method: "POST" }).then((x) => x.json());
      if (!r.ok) failed = r.error ?? "Could not start pairing.";
      else { retries.current = 0; setStatus({ status: r.status, qr: r.qr ?? null, phone: r.phone ?? null }); }
    } catch (e: any) {
      failed = e?.message ?? "Network error.";
    } finally {
      if (failed && retries.current < 2) { retries.current += 1; setTimeout(() => { void startConnect(); }, 5000); } // keeps the spinner while it retries
      else { if (failed) setProblem(failed); setConnecting(false); }
    }
  };

  // Like WhatsApp Web, the code appears by itself: opening this window asks for it once. A failure leaves a reload button.
  const asked = useRef(false);
  useEffect(() => {
    if (!open) { asked.current = false; retries.current = 0; setProblem(""); return; }
    if (asked.current || !status) return;
    if (status.status === "disconnected" || status.status === "logged_out") { asked.current = true; void startConnect(); }
  }, [open, status]);

  if (!open) return null;

  const st = status?.status ?? "disconnected";
  const pairing = st === "pairing";
  const connected = st === "connected";

  const logo = (size: number) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 21a9 9 0 10-8-4.9L3 21l4.9-1A9 9 0 0012 21z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 8.5c-.5 3 3.500 7 6.500 6.500l.700-1.400-2-1-.900 1c-1-.400-2.200-1.600-2.600-2.600l1-.900-1-2z" fill="currentColor" />
    </svg>
  );
  const strong = { fontWeight: 600 } as const;
  const steps = [
    <>Open <b style={strong}>WhatsApp</b> on your phone</>,
    <>On Android tap <b style={strong}>Menu ⋮</b>. On iPhone tap <b style={strong}>Settings</b></>,
    <>Tap <b style={strong}>Linked devices</b>, then <b style={strong}>Link a device</b></>,
    <>Scan the QR code to confirm</>,
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3" style={{ background: "rgba(27,26,24,.55)" }} onClick={onClose}>
      <div
        role="dialog" aria-modal="true" aria-label="Link your WhatsApp"
        className="relative max-h-full w-full max-w-[760px] overflow-y-auto rounded-[20px] bg-white"
        style={{ color: "#111b21", colorScheme: "light", boxShadow: "0 24px 64px rgba(0,0,0,.4)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="absolute right-4 top-3.5 rounded-xl p-2.5 hover:bg-[#f4f3f0]" style={{ color: "#54656f" }} onClick={onClose} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>

        <div className="px-6 py-4 pr-16" style={{ borderBottom: "1px solid #e9e7e1" }}>
          <h2 className="text-[20px] font-bold">Link your WhatsApp</h2>
        </div>

        {connected ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full text-white" style={{ background: "#25d366" }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <h2 className="text-[22px] font-bold">Connected{status?.phone ? ` · ${status.phone}` : ""}</h2>
            <p className="text-[13px]" style={{ color: "#667781" }}>Mr. WhatsApp is linked. You can close this.</p>
            <button className="mt-2 rounded-xl px-8 py-2.5 text-[14px] font-semibold text-white" style={{ background: "#1b1a18" }} onClick={onClose}>Done</button>
          </div>
        ) : (
          <>
            <div className="flex flex-col-reverse items-center gap-7 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-bold">On your phone</h3>
                <ol className="mt-4 space-y-3.5 text-[14px]">
                  {steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-4">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold" style={{ background: "#eef773" }}>{i + 1}</span>
                      <span className="leading-7">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="relative flex h-[264px] w-[264px] shrink-0 items-center justify-center overflow-hidden rounded-[20px]" style={{ border: "1px solid #e9e7e1" }}>
                {pairing && qrDataUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={qrDataUrl} alt="WhatsApp pairing QR code" width={264} height={264} />
                    <span className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-white" style={{ color: "#111b21" }}>{logo(38)}</span>
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-5 text-center text-[13px]" style={{ background: "#faf9fc", color: "#667781" }}>
                    {st === "banned" ? (
                      <span style={{ color: "#b91c1c" }}>WhatsApp has blocked this number. Try a different one.</span>
                    ) : problem ? (
                      <>
                        <span style={{ color: "#b91c1c" }}>{problem}</span>
                        <span>MenCra may be restarting after an update. Wait a minute and try again.</span>
                        <button className="rounded-xl px-6 py-3 text-[14px] font-semibold text-white" style={{ background: "#1b1a18" }} onClick={() => { retries.current = 0; void startConnect(); }}>Try again</button>
                      </>
                    ) : connecting || pairing || !status ? (
                      <>
                        <span className="h-9 w-9 animate-spin rounded-full" style={{ border: "3px solid #d9dee1", borderTopColor: "#1b1a18" }} />
                        Getting your code…
                      </>
                    ) : (
                      <button className="rounded-xl px-6 py-3 text-[14px] font-semibold text-white" style={{ background: "#1b1a18" }} onClick={startConnect}>
                        {st === "logged_out" ? "Reconnect" : "Show QR code"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            <p className="px-6 py-4 text-center text-[12.5px]" style={{ borderTop: "1px solid #e9e7e1", background: "#faf9fc", color: "#57554f" }}>
              Keep this window open while you scan. The code refreshes by itself.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
