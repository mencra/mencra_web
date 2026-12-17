/** One dashboard screen from public/shots (made by scripts/art/shots.mjs). Each view is a zoomed part of the
 *  window, so the words can be read at the size it is shown. */
const SIZE = { wide: [1664, 1040], close: [1000, 833], card: [720, 450] } as const;

export function Screen({ id, alt, className, view }: { id: string; alt: string; className?: string; view?: "close" | "card" }) {
  if (view) return <img className={className} src={`/shots/${id}-${view}.webp`} width={SIZE[view][0]} height={SIZE[view][1]} alt={alt} loading="lazy" decoding="async" />;
  return (
    <picture>
      <source media="(max-width: 700px)" srcSet={`/shots/${id}-close.webp`} width={SIZE.close[0]} height={SIZE.close[1]} />
      <img className={className} src={`/shots/${id}-wide.webp`} width={SIZE.wide[0]} height={SIZE.wide[1]} alt={alt} loading="lazy" decoding="async" />
    </picture>
  );
}
