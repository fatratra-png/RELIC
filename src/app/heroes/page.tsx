import type { Metadata } from "next";
import { WingExperience } from "@/components/three/WingExperience";

export const metadata: Metadata = {
  title: "The Heroes",
  description: "Wing 02: six statues of legendary rulers, rivals and gentle giants.",
};

export default function Heroes() {
  return <WingExperience wing="heroes" />;
}
