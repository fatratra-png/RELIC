import type { Metadata } from "next";
import { WingExperience } from "@/components/three/WingExperience";

export const metadata: Metadata = {
  title: "The Forgotten Collection",
  description: "Wing 02: lost things, preserved memories, unexplained objects and classified records.",
};

export default function Forgotten() {
  return <WingExperience wing="forgotten" />;
}
