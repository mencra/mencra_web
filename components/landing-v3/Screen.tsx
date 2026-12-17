/** One whole dashboard screen from public/shots (made by scripts/art/shots.mjs). Pressing it opens the full size. */
export const shotProps = (id: string) => ({ src: `/shots/${id}-1100.webp`, srcSet: `/shots/${id}-640.webp 640w, /shots/${id}-1100.webp 1100w, /shots/${id}-2048.webp 2048w`, width: 2048, height: 1560 });

export function Screen({ id, alt, className = "", sizes }: { id: string; alt: string; className?: string; sizes: string }) {
  return (
    <a className={`open ${className}`} href={`/shots/${id}-2048.webp`} target="_blank" rel="noopener" title="Open full size">
      <img {...shotProps(id)} sizes={sizes} alt={alt} loading="lazy" decoding="async" />
    </a>
  );
}
