import type { Metadata } from "next";
import { WingExperience } from "@/components/three/WingExperience";

export const metadata: Metadata = {
  title: "The Internet Age",
  description: "Wing 01: memes, devices, interfaces and viral moments, 1981–2026.",
};

export default function InternetAge() {
  return <WingExperience wing="internet" />;
}
