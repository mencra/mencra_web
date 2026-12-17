import "./landing.css";
import { bricolage, jetbrainsMono } from "./fonts";
import { AsyncFont } from "./AsyncFont";
import { Nav } from "./Nav";
import { Hero } from "./Hero";
import { About } from "./About";
import { Plans } from "./Plans";
import { StickyCta } from "./StickyCta";
import { Services } from "./Services";
import { Showcase } from "./Showcase";
import { Faq } from "./Faq";
import { Closing } from "./Closing";
import { Footer } from "./Footer";

/** Home page: what it is, a normal day, the team by department, how it fits together, schedule and control, price and questions. Brand name comes from lib/brand.ts. */
export default function Landing() {
  return (
    <div className={`lv2 ${bricolage.variable} ${jetbrainsMono.variable}`}>
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@300..800&family=Newsreader:opsz,wght@6..72,400..600&display=swap" />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-[14px] focus:font-semibold focus:text-[#0a0a0a] focus:shadow-lg">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Showcase />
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
