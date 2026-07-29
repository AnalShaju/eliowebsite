import { AppOrbit } from "@/components/AppOrbit";
import { ConnectionDiagram } from "@/components/ConnectionDiagram";
import { CTA } from "@/components/CTA";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";

export default function Home() {
  return (
    <>
      <main className="bg-[#DDD3B8]">
        <Hero />
        <AppOrbit />
        <ConnectionDiagram />
        <Experience />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
