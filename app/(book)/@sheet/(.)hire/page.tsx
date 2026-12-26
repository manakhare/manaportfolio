import HirePage from "@/components/work/HirePage";
import Sheet from "@/components/work/Sheet";
import { hireMeta } from "@/lib/seo";

export const metadata = hireMeta;

// Opened from inside the book; the same address on its own is app/hire.
export default function HireSheet() {
  return (
    <Sheet label="Hire Mana Khare">
      <HirePage inSheet />
    </Sheet>
  );
}
