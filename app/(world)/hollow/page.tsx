import type { Metadata } from "next";
import { HollowPanel } from "@/components/panels/Panels";

export const metadata: Metadata = { title: "About" };

export default function HollowPage() {
  return <HollowPanel />;
}
