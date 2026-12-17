import Link from "next/link";
import { Logo } from "@/components/landing-v2/Logo";
import { BRAND } from "@/lib/brand";
import { SERVICES } from "@/lib/services";

const COLUMNS: [string, [string, string][]][] = [
  ["Services", SERVICES.slice(0, 5).map((s): [string, string] => [s.name, `/services/${s.slug}`])],
  ["More services", SERVICES.slice(5).map((s): [string, string] => [s.name, `/services/${s.slug}`])],
  ["Product", [["About", "/about"], ["Blog", "/blog"], ["All services", "/services"], ["Pricing", "/pricing"], ["Help", "/help"], ["Contact", "/contact"], ["Log in", "/login"]]],
  ["Legal", [["Privacy policy", "/privacy"], ["Terms of service", "/terms"], ["Refund policy", "/refund"]]],
];

export function Footer() {
  return (
    <div className="footwrap">
      <div className="balls" aria-hidden />
      <div className="wrap">
        <footer>
          <div className="cols">{COLUMNS.map(([title, links]) => <nav key={title} aria-label={title}><h3>{title}</h3><ul>{links.map(([l, h]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul></nav>)}</div>
          <div className="legal"><Logo size={34} /><span>© {new Date().getFullYear()} {BRAND.name}</span><a href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a></div>
        </footer>
      </div>
    </div>
  );
}
