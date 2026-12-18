import { AboutShell } from "./AboutShell";
import { AboutSection } from "./sections/AboutSection";
import { JourneySection } from "./sections/JourneySection";
import { ToolkitSection } from "./sections/ToolkitSection";

export function AboutPage() {
  return (
    <AboutShell>
      <AboutSection />
      <JourneySection />
      <ToolkitSection />
    </AboutShell>
  );
}
