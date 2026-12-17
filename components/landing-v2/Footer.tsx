import "@/components/landing-v3/v3.css";
import { Footer as SiteFooter } from "@/components/landing-v3/Footer";
import { AsyncFont } from "./AsyncFont";

/** The site has ONE footer (components/landing-v3/Footer.tsx). This wrapper gives the older pages the styles it needs. */
export function Footer() {
  return (
    <div className="v3 v3-foot">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <SiteFooter />
    </div>
  );
}
