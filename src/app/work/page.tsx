import type { Metadata } from "next";
import { WorkArchive } from "@/components/work/WorkArchive";

export const metadata: Metadata = {
  title: "Work — Ayan Humayoun",
  description:
    "Selected projects by Ayan Humayoun: AI applications, agents and machine learning.",
};

export default function WorkRoute() {
  return <WorkArchive />;
}
