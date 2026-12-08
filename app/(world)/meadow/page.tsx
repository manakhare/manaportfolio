import type { Metadata } from "next";
import { MeadowPanel } from "@/components/panels/Panels";

export const metadata: Metadata = { title: "Contact" };

export default function MeadowPage() {
  return <MeadowPanel />;
}
