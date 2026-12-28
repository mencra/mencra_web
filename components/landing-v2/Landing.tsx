import { cspNonce } from "@/lib/nonce";
import "./landing.css";
import { bricolage, jetbrainsMono } from "./fonts";
import { AsyncFont } from "./AsyncFont";
import { Nav } from "./Nav";
import { THEME_BOOT } from "./theme";
import { Hero } from "./Hero";
import { About } from "./About";
import { Plans } from "./Plans";
import { StickyCta } from "./StickyCta";
import { Services } from "./Services";
import { Faq } from "./Faq";
import { Closing } from "./Closing";
import { Footer } from "./Footer";

/** Home page: what it is, a normal day, the team by department, how it fits together, schedule and control, price and questions. Brand name comes from lib/brand.ts. */
export default function Landing() {
  return (
    <div className={`lv2 mk ${bricolage.variable} ${jetbrainsMono.variable}`}>
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Archivo:wght@400..700&family=Bebas+Neue&display=swap" />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-[14px] focus:font-semibold focus:text-[#0a0a0a] focus:shadow-lg">Skip to content</a>
      <script nonce={cspNonce()} dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      <Nav />
      <main id="main">
        <Hero />
        <Services />
        <About />
        <Plans />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <StickyCta />
    </div>
  );
}
