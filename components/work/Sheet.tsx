"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

// A page torn out of the scrapbook and held up over it. A modal <dialog>, so
// the browser keeps focus inside and the book behind it out of reach. Closing
// goes back in history, which puts the book's own address back.
export default function Sheet({ label, children }: { label: string; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);
  const open = /^\/((case-studies|journey)\/.|hire$)/.test(pathname);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    // The card that was pressed: the page grows out of it.
    const from = document.activeElement as HTMLElement | null;
    const box = from?.closest("[data-tear]")?.getBoundingClientRect();
    if (box) {
      dialog.style.setProperty("--from-x", `${box.left + box.width / 2 - innerWidth / 2}px`);
      dialog.style.setProperty("--from-y", `${box.top + box.height / 2 - innerHeight / 2}px`);
    }
    if (!dialog.open) dialog.showModal();
    document.documentElement.dataset.sheet = ""; // the book stops turning (BookController)
    return () => {
      delete document.documentElement.dataset.sheet;
      if (box) from?.focus({ preventScroll: true });
    };
  }, [open]);

  // Moving on to another project or job starts at the top of its page.
  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [pathname]);

  const close = async () => {
    const dialog = ref.current;
    if (!dialog || closing.current) return;
    closing.current = true;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const gone = [{ transform: "none", opacity: 1 }, { transform: "translateY(46px) rotate(1.6deg) scale(0.97)", opacity: 0 }];
      // A hidden tab never finishes an animation, so don't wait on it for long.
      await Promise.race([
        dialog.querySelector(".tear")?.animate(gone, { duration: 210, easing: "ease-in", fill: "forwards" }).finished.catch(() => {}),
        new Promise((r) => setTimeout(r, 260)),
      ]);
    }
    dialog.close(); // onClose goes back
  };

  if (!open) return null;
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        void close();
      }}
      onClose={() => router.back()}
      // Caught on the way down, before the cross's own link can navigate.
      onClickCapture={(e) => {
        const t = e.target as Element;
        if (t.closest("[data-close]") || !t.closest(".tear")) {
          e.preventDefault();
          void close();
        }
      }}
    >
      {children}
    </dialog>
  );
}
