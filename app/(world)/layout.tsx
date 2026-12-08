import WorldShell from "@/components/world/WorldShell";

export default function WorldLayout({ children }: { children: React.ReactNode }) {
  return <WorldShell>{children}</WorldShell>;
}
