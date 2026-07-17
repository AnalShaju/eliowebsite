import { CTA } from "@/components/CTA";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { MemorySection } from "@/components/MemorySection";

export default function Home() {
  return (
    <>
      <main className="bg-[#DDD3B8]">
        <Hero />
        <Experience />
        <MemorySection />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
