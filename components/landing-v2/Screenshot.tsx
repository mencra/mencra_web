import { SCREENS } from "@/lib/screens";

/** A real product screenshot in a plain window frame, or nothing when there is none. */
export function Screenshot({ id, eager = false }: { id: string; eager?: boolean }) {
  const s = SCREENS[id];
  if (!s) return null;
  return (
    <figure className="overflow-hidden rounded-xl border border-[#dcdce2] bg-white shadow-[0_20px_50px_-30px_rgba(15,17,23,0.45)]">
      <img src={s.src} width={s.width} height={s.height} alt={s.alt} loading={eager ? "eager" : "lazy"} className="block h-auto w-full" />
    </figure>
  );
}
