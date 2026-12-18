import { existsSync } from "node:fs";
import { join } from "node:path";
import { Container } from "@/components/layout/Container";
import { ThemeSection } from "@/components/ui/ThemeSection";
import { stackCategories, stackItems } from "@/content/stack";
import { TechStackExperience } from "./TechStackExperience";

function getLogoManifest() {
  const manifest: Record<string, boolean> = {};
  for (const item of stackItems) {
    if (item.kind !== "brand" || !item.logo) continue;
    manifest[item.id] = existsSync(join(process.cwd(), "public", item.logo));
  }
  return manifest;
}

export function TechStackSection() {
  const logos = getLogoManifest();

  return (
    <ThemeSection
      id="stack"
      theme="light"
      tone="raised"
      labelledBy="stack-title"
    >
      <Container>
        <TechStackExperience categories={stackCategories} logos={logos} />
      </Container>
    </ThemeSection>
  );
}
