import { Hero } from "@/components/hero/Hero";
import { ThemeSection } from "@/components/ui/ThemeSection";
import { PointOfView } from "@/components/home/PointOfView";
import { SelectedWork } from "@/components/home/SelectedWork";
import { TechStackSection } from "@/components/home/TechStackSection";

export default function Home() {
  return (
    <>
      <Hero />

      <main id="main">
        <ThemeSection id="about" theme="light" labelledBy="pov-title">
          <PointOfView />
        </ThemeSection>

        <ThemeSection
          id="work"
          theme="dark"
          tone="raised"
          labelledBy="work-title"
        >
          <SelectedWork />
        </ThemeSection>

        <TechStackSection />

      </main>
    </>
  );
}
