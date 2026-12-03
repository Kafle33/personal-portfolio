import { useState, useEffect, lazy, Suspense } from "react";
import { AnimatePresence } from "framer-motion";
import { GeospatialPreloader } from "@/components/ui/geospatial-preloader";
import { PortfolioItem } from "../data/portfolio";
import { GeospatialBackground } from "@/components/ui/geospatial-background";
import { useSmoothScroll } from "@/hooks/use-smooth-scroll";
import { usePerformanceTier } from "@/hooks/use-performance-tier";

const AmbientBackground = lazy(() => import("../components/three/AmbientBackground"));
const DroneCompanion = lazy(() => import("../components/three/DroneCompanion"));

// Layout Components
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { FlightPathProgress } from "../components/layout/FlightPathProgress";
import { CommandPalette } from "../components/layout/CommandPalette";

// Section Components
import { Hero } from "../components/sections/Hero";
import { About } from "../components/sections/About";
import { Education } from "../components/sections/Education";
import { Skills } from "../components/sections/Skills";
import { Experience } from "../components/sections/Experience";
import { ResearchInterests } from "../components/sections/ResearchInterests";
import { Projects } from "../components/sections/Projects";
import { Certifications } from "../components/sections/Certifications";
import { Contact } from "../components/sections/Contact";

// Portfolio Components
import { DetailsDialog } from "../components/portfolio/DetailsDialog";

export default function Home() {
  const [activeSection, setActiveSection] = useState("hero");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const { scrollTo } = useSmoothScroll();
  const tier = usePerformanceTier();

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["hero", "about", "education", "skills", "experience", "research", "projects", "certifications", "contact"];
      const current = sections.find(section => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 150 && rect.bottom >= 150;
        }
        return false;
      });
      if (current) setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Belt-and-braces with main.tsx's scrollRestoration=manual: the overlay
  // hides this jump, so the exit always reveals the hero at the very top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const scrollToSection = (sectionId: string) => {
    scrollTo(`#${sectionId}`, -80);
  };

  return (
    <div className="min-h-screen transition-colors duration-300 relative">
      {/* Page renders beneath the globe preloader; exit zoom reveals a ready hero. */}
      <AnimatePresence>
        {isLoading && (
          <GeospatialPreloader onComplete={() => setIsLoading(false)} />
        )}
      </AnimatePresence>

      <GeospatialBackground />
      {/* Ambient per-section 3D layer: one shared canvas, crossfades with scroll */}
      {tier === "high" && !isLoading && (
        <Suspense fallback={null}>
          <AmbientBackground activeSection={activeSection} />
        </Suspense>
      )}
      {/* Guide drone: escorts on every device; cursor play activates on fine pointers */}
      {tier === "high" && !isLoading && (
        <Suspense fallback={null}>
          <DroneCompanion activeSection={activeSection} />
        </Suspense>
      )}
      <Navbar activeSection={activeSection} scrollToSection={scrollToSection} />
      <FlightPathProgress activeSection={activeSection} scrollToSection={scrollToSection} />
      <CommandPalette scrollToSection={scrollToSection} />

      <main>
        <Hero start={!isLoading} />
        <About />
        <Education />
        <Skills />
        <Experience onItemClick={setSelectedItem} />
        <ResearchInterests />
        <Projects onItemClick={setSelectedItem} />
        <Certifications onItemClick={setSelectedItem} />
        <Contact />
      </main>

      <Footer />

      <DetailsDialog
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}
