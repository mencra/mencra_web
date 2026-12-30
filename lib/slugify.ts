/** Same shape Mr. Writer's meta step produces: lowercase, hyphen-separated, nothing a URL would have to escape. */
export function slugify(s: string): string {
  return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 96).replace(/-+$/g, "");
}
