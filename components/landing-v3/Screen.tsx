/** One dashboard screen from public/shots (made by scripts/art/shots.mjs). Small places and phones use the crop
 *  without the sidebar, so the words stay readable. */
const TALL = ["dashboard", "keywords", "article", "images"];

export function Screen({ id, alt, className, crop = false }: { id: string; alt: string; className?: string; crop?: boolean }) {
  const height = TALL.includes(id) ? 1042 : 731;
  if (crop) return <img className={className} src={`/shots/${id}-phone.webp`} width={780} height={height} alt={alt} loading="lazy" decoding="async" />;
  return (
    <picture>
      <source media="(max-width: 700px)" srcSet={`/shots/${id}-phone.webp`} width={780} height={height} />
      <img className={className} src={`/shots/${id}-1100.webp`} srcSet={`/shots/${id}-1100.webp 1100w, /shots/${id}-2048.webp 2048w`} sizes="(max-width: 900px) 94vw, 860px" width={2048} height={1560} alt={alt} loading="lazy" decoding="async" />
    </picture>
  );
}
