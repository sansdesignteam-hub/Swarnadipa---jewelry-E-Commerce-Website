import { StageProvider } from "@/components/StageContext";
import { SiteHeader } from "@/components/SiteHeader";
import { Hero, Wordmark } from "@/components/Hero";
import { Lifestyle } from "@/components/Lifestyle";
import { SpecialProduct } from "@/components/SpecialProduct";
import { RingStory } from "@/components/RingStory";
import { NewCollection } from "@/components/NewCollection";
import { Seasonal } from "@/components/Seasonal";
import { SiteFooter } from "@/components/SiteFooter";
import { Motion } from "@/components/Motion";
import { Cursor } from "@/components/Cursor";

export default function Home() {
  return (
    <StageProvider>
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main" className="page">
        <div id="top" className="opening">
          <Wordmark />
          <Hero />
          <Lifestyle />
        </div>
        <SpecialProduct />
        <RingStory />
        <NewCollection />
        <Seasonal />
      </main>
      <SiteFooter />
      <Motion />
      <Cursor />
    </StageProvider>
  );
}
