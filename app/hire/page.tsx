import JsonLd from "@/components/seo/JsonLd";
import HirePage from "@/components/work/HirePage";
import { hireLd, hireMeta } from "@/lib/seo";

export const metadata = hireMeta;

// At its own address, for search engines and shared links. From inside the book
// the same page opens as a sheet (app/(book)/@sheet).
export default function HireAlone() {
  return (
    <main className="sand-page tear-alone">
      <JsonLd data={hireLd()} />
      <HirePage />
    </main>
  );
}
