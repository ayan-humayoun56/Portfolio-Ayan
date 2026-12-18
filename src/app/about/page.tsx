import type { Metadata } from "next";
import { AboutPage } from "@/components/about/AboutPage";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Ayan Humayoun, a Computer Science student and AI Engineer based in Karachi, and the tools behind his work.",
};

export default function About() {
  return <AboutPage />;
}
