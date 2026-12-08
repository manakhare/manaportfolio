import type { Metadata } from "next";
import { FallsPanel } from "@/components/panels/Panels";

export const metadata: Metadata = { title: "Projects" };

export default function FallsPage() {
  return <FallsPanel />;
}
