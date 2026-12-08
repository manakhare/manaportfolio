import type { Metadata } from "next";
import { ForestChoice } from "@/components/panels/Panels";

export const metadata: Metadata = { title: "The Deep Wood" };

export default function ForestPage() {
  return <ForestChoice />;
}
