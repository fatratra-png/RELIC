import type { Metadata } from "next";
import { WingExperience } from "@/components/three/WingExperience";

export const metadata: Metadata = {
  title: "The Relics",
  description: "Wing 01: living crystals, a beating forge, a mended mask and the four arms of the seasons.",
};

export default function Relics() {
  return <WingExperience wing="relics" />;
}
