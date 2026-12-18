import type { Metadata } from "next";
import { WorkArchive } from "@/components/work/WorkArchive";

export const metadata: Metadata = {
  title: "Work — Ayan Humayoun",
  description: "A growing archive of Ayan Humayoun's engineering projects.",
};

export default function WorkRoute() {
  return <WorkArchive />;
}
