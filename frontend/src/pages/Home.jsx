import { Nav } from "../site/Nav";
import { Intro } from "../site/Intro";
import { Hero } from "../site/Hero";
import { Ribbon } from "../site/Ribbon";
import { Services } from "../site/Services";
import { EventTypes } from "../site/EventTypes";
import { StyleCatalog } from "../site/StyleCatalog";
import { Palettes } from "../site/Palettes";
import { Gallery } from "../site/Gallery";
import { Testimonials } from "../site/Testimonials";
import { Studio } from "../site/Studio";
import { Coverage } from "../site/Coverage";
import { QuoteForm } from "../site/QuoteForm";
import { Moodboard } from "../site/Moodboard";
import { Footer } from "../site/Footer";
import { useLenis } from "../site/motion";

export default function Home() {
  useLenis();
  return (
    <main data-testid="home-page" className="overflow-x-clip">
      <Nav />
      <Intro />
      <Hero />
      <Ribbon />
      <EventTypes />
      <Services />
      <StyleCatalog />
      <Palettes />
      <Gallery />
      <Testimonials />
      <Studio />
      <Coverage />
      <QuoteForm />
      <Footer />
      <Moodboard />
    </main>
  );
}
