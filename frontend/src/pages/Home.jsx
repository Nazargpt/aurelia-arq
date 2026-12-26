import { Nav } from "../site/Nav";
import { Hero } from "../site/Hero";
import { Ribbon } from "../site/Ribbon";
import { Services } from "../site/Services";
import { Palettes } from "../site/Palettes";
import { Gallery } from "../site/Gallery";
import { Studio } from "../site/Studio";
import { Coverage } from "../site/Coverage";
import { QuoteForm } from "../site/QuoteForm";
import { Footer } from "../site/Footer";
import { useLenis } from "../site/motion";

export default function Home() {
  useLenis();
  return (
    <main data-testid="home-page" className="overflow-x-clip">
      <Nav />
      <Hero />
      <Ribbon />
      <Services />
      <Palettes />
      <Gallery />
      <Studio />
      <Coverage />
      <QuoteForm />
      <Footer />
    </main>
  );
}
