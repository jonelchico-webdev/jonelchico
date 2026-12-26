import { AboutMeSection } from "./components/AboutMe";
import { ContactSection } from "./components/Contact";
import { ExperienceSection } from "./components/Experience";
import { HeroSection } from "./components/Hero";
import { ProjectsSection } from "./components/Projects";
import { TechStackSection } from "./components/TechStack";

/** Rebuilt daily, so the career chart keeps ending at today. */
export const revalidate = 86400;

export default function Home() {
  return (
    <main id="content">
      <HeroSection />
      <AboutMeSection />
      <ExperienceSection />
      <ProjectsSection />
      <TechStackSection />
      <ContactSection />
    </main>
  );
}
