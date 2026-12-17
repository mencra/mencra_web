import { SHOTS, shotUrl, type ShotId } from "@/lib/shots";

/** One whole dashboard screen. Pressing it opens the full size. */
export const shotProps = (id: ShotId) => ({ src: shotUrl(id), srcSet: `${shotUrl(id, 640)} 640w, ${shotUrl(id)} 1100w, ${shotUrl(id, 2048)} 2048w`, alt: SHOTS[id].alt, width: 2048, height: 1560 });

export function Screen({ id, className = "", sizes }: { id: ShotId; className?: string; sizes: string }) {
  return (
    <a className={`open ${className}`} href={shotUrl(id, 2048)} target="_blank" rel="noopener" title="Open full size">
      <img {...shotProps(id)} sizes={sizes} loading="lazy" decoding="async" />
    </a>
  );
}
