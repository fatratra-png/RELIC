import type { Metadata } from "next";
import { ArchiveView } from "./ArchiveView";

export const metadata: Metadata = {
  title: "Archive",
  description: "Search every object held by RELIC across both wings.",
};

export default function ArchivePage() {
  return <ArchiveView />;
}
