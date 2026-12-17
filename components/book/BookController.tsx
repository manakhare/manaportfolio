"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { bookState } from "@/lib/book-state";
import { liveSpreads, spreadIndex } from "@/lib/spreads";

// Turns the server-rendered HTML pages like a real book.
//
// Every spread is its own route, so a page turn is a navigation. Just before
// the new spread is painted we lay copies of the old pages over it: the old
// left page stays put while a leaf lifts from the right, carrying the old
// right page on its front and the new left page on its back, and swings over
// the spine in CSS 3D (same camera as the WebGL book). When it lands the
// copies go and the real new spread is underneath. Text stays real HTML the
// whole time.
//
// On phones you look at one page of the open book; moving to the facing page
// slides the book across, and the real turn happens between spreads.

const INTRO_MS = 1700;
const TURN_MS = 1050;
const SLIDE_MS = 480;
const SINGLE_QUERY = "(max-width: 767px), (max-aspect-ratio: 9/10)";

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function animate(ms: number, frame: (e: number) => void) {
  return new Promise<void>((resolve) => {
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min((now - t0) / ms, 1);
      frame(easeInOut(p));
      if (p < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

// A lifeless copy of a page for the turning layer: no ids, not focusable,
// hidden from assistive tech (the real page is right underneath).
function copyPage(page: Element, kind: "is-old" | "is-new") {
  const c = page.cloneNode(true) as HTMLElement;
  c.removeAttribute("style");
  c.classList.add(kind);
  c.setAttribute("aria-hidden", "true");
  c.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  c.querySelectorAll("a, button, [tabindex]").forEach((el) => el.setAttribute("tabindex", "-1"));
  return c;
}

const div = (className: string) => {
  const d = document.createElement("div");
  d.className = className;
  return d;
};

type Snapshot = { left: HTMLElement; right: HTMLElement };

export default function BookController() {
  const pathname = usePathname();
  const router = useRouter();
  const st = useRef({
    busy: false,
    side: 0,
    single: false,
    reduced: false,
    path: null as string | null,
    snapshot: null as Snapshot | null,
    pendingSide: null as number | null,
    startIntro: null as null | (() => void),
  });
  const [side, setSide] = useState(0);
  const index = spreadIndex(pathname);

  const book = () => document.querySelector<HTMLElement>(".book");
  const pw = () => (book()?.offsetWidth ?? 0) / 2;
  const restX = (s: number) => (st.current.single ? pw() * (0.5 - s) : 0);
  const place = (x: number) => {
    const b = book();
    if (b) b.style.translate = `${x}px 0`;
  };
  const publish = (s: number) => {
    st.current.side = s;
    setSide(s);
    document.documentElement.dataset.side = String(s);
  };
  const introActive = () => {
    const v = document.documentElement.dataset.intro;
    return v === "closed" || v === "opening";
  };
  const takeSnapshot = () => {
    const spread = book()?.querySelector(".spread");
    const l = spread?.querySelector(".page-left");
    const r = spread?.querySelector(".page-right");
    st.current.snapshot = l && r ? { left: copyPage(l, "is-old"), right: copyPage(r, "is-old") } : null;
  };
  const prefetchNeighbours = useCallback(
    (i: number) => {
      for (const n of [liveSpreads[i - 1], liveSpreads[i + 1]]) if (n) router.prefetch(n.path);
    },
    [router],
  );

  const slideTo = async (s: number) => {
    const from = restX(st.current.side);
    const to = restX(s);
    publish(s);
    if (st.current.reduced || !st.current.single) return place(to);
    st.current.busy = true;
    await animate(SLIDE_MS, (e) => place(from + (to - from) * e));
    st.current.busy = false;
  };

  // ---- Layout mode (one page or two) ----
  useEffect(() => {
    const mq = matchMedia(SINGLE_QUERY);
    st.current.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const apply = () => {
      st.current.single = mq.matches;
      document.documentElement.toggleAttribute("data-single", mq.matches);
      if (!st.current.busy && !introActive()) place(restX(st.current.side));
    };
    apply();
    mq.addEventListener("change", apply);
    window.addEventListener("resize", apply);
    return () => {
      mq.removeEventListener("change", apply);
      window.removeEventListener("resize", apply);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- The cover (first visit to / only; the inline script decides) ----
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro !== "closed") {
      html.dataset.side = "0"; // side state already starts at 0
      place(restX(0));
      takeSnapshot();
      return;
    }
    const kicks = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    const start = async () => {
      kicks.forEach((k) => window.removeEventListener(k, start));
      if (html.dataset.intro !== "closed") {
        // Already opened (the inline script's safety timer): just settle.
        if (!st.current.busy && !st.current.snapshot) {
          publish(st.current.side);
          place(restX(st.current.side));
          takeSnapshot();
        }
        return;
      }
      html.dataset.intro = "opening";
      st.current.busy = true;
      const b = book();
      const left = b?.querySelector<HTMLElement>(".spread .page-left");
      const leaf = b?.querySelector<HTMLElement>(".cover-leaf");
      const from = -pw() / 2;
      await animate(INTRO_MS, (e) => {
        const a = 180 * (1 - e);
        if (left) left.style.transform = `translateZ(1px) rotateY(${a}deg)`;
        if (leaf) leaf.style.transform = `rotateY(${a}deg) translateZ(calc(-1 * var(--tb)))`;
        place(from + (restX(0) - from) * e);
        bookState.cover = Math.PI * (1 - e);
      });
      left?.style.removeProperty("transform");
      leaf?.style.removeProperty("transform");
      bookState.cover = 0;
      html.dataset.intro = "open";
      try {
        sessionStorage.setItem("mk-opened", "1");
      } catch {}
      st.current.busy = false;
      publish(0);
      place(restX(0));
      takeSnapshot();
    };
    st.current.startIntro = start;
    const timer = window.setTimeout(start, 650);
    kicks.forEach((k) => window.addEventListener(k, start, { passive: true }));
    return () => {
      clearTimeout(timer);
      kicks.forEach((k) => window.removeEventListener(k, start));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Page turns: runs on every route change, before the browser paints ----
  useLayoutEffect(() => {
    const prev = st.current.path;
    st.current.path = pathname;
    prefetchNeighbours(spreadIndex(pathname));
    if (prev === null || prev === pathname) return;

    const html = document.documentElement;
    const from = spreadIndex(prev);
    const to = spreadIndex(pathname);
    const landSide = st.current.pendingSide ?? (to < from ? 1 : 0);
    st.current.pendingSide = null;
    const b = book();
    const spread = b?.querySelector<HTMLElement>(".spread");
    const layer = b?.querySelector<HTMLElement>(".turn-layer");
    const snap = st.current.snapshot;
    st.current.snapshot = null;

    // Navigated mid-intro (say, a header link): just open the book.
    if (introActive()) {
      html.dataset.intro = "open";
      bookState.cover = 0;
      b?.querySelectorAll<HTMLElement>(".page-left, .cover-leaf").forEach((el) => el.style.removeProperty("transform"));
    }
    if (!b || !spread || !layer || !snap || from < 0 || to < 0) {
      publish(landSide);
      place(restX(landSide));
      st.current.busy = false;
      takeSnapshot();
      return;
    }

    const dir = to > from ? 1 : -1;
    const newLeft = spread.querySelector(".page-left")!;
    const newRight = spread.querySelector(".page-right")!;
    st.current.busy = true;
    html.dataset.turning = "";
    layer.replaceChildren();

    const finish = async () => {
      layer.replaceChildren();
      delete html.dataset.turning;
      takeSnapshot();
      if (landSide !== st.current.side) await slideTo(landSide);
      else place(restX(landSide));
      st.current.busy = false;
    };

    // Reduced motion: a quick cross-fade instead of a turn.
    if (st.current.reduced) {
      const fade = div("turn-under");
      fade.style.cssText = "left:0;width:100%;display:grid;grid-template-columns:1fr 1fr";
      fade.append(snap.left, snap.right);
      layer.append(fade);
      void animate(260, (e) => (fade.style.opacity = String(1 - e))).then(finish);
      return;
    }

    const under = div("turn-under");
    const leaf = div("turn-leaf");
    const front = div("turn-face front");
    const back = div("turn-face back");
    const shadeFront = div("turn-shade");
    const shadeBack = div("turn-shade");
    const castNear = div("turn-cast"); // on the page being revealed
    const castFar = div("turn-cast"); // on the page about to be covered
    const toSpine = (deg: number, a: number) => `linear-gradient(${deg}deg, rgba(45,28,12,${a}), rgba(45,28,12,0) 65%)`;

    if (dir > 0) {
      under.style.left = "0";
      under.append(snap.left);
      leaf.style.left = "50%";
      leaf.style.transformOrigin = "left center";
      front.append(snap.right);
      back.append(copyPage(newLeft, "is-new"));
      castNear.style.left = "50%";
      castNear.style.background = toSpine(90, 0.5);
      castFar.style.left = "0";
      castFar.style.background = toSpine(270, 0.45);
      shadeFront.style.background = toSpine(90, 0.55);
      shadeBack.style.background = toSpine(270, 0.5);
    } else {
      under.style.left = "50%";
      under.append(snap.right);
      leaf.style.left = "0";
      leaf.style.transformOrigin = "right center";
      front.append(snap.left);
      back.append(copyPage(newRight, "is-new"));
      castNear.style.left = "0";
      castNear.style.background = toSpine(270, 0.5);
      castFar.style.left = "50%";
      castFar.style.background = toSpine(90, 0.45);
      shadeFront.style.background = toSpine(270, 0.55);
      shadeBack.style.background = toSpine(90, 0.5);
    }
    castFar.style.transform = "translateZ(1.5px)";
    front.append(shadeFront);
    back.append(shadeBack);
    leaf.append(front, back);
    layer.append(under, castNear, castFar, leaf);
    const sign = dir > 0 ? -1 : 1;
    leaf.style.transform = "translateZ(2px) rotateY(0deg)";

    void animate(TURN_MS, (e) => {
      const a = 180 * e;
      const s = Math.sin((a * Math.PI) / 180);
      leaf.style.transform = `translateZ(2px) rotateY(${sign * a}deg)`;
      shadeFront.style.opacity = String(Math.min(1, s * 0.85));
      shadeBack.style.opacity = String(s * 0.75);
      castNear.style.opacity = String(a < 90 ? s * 0.8 : 0);
      castFar.style.opacity = String(a >= 90 ? s * 0.8 : 0);
    }).then(finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // ---- Asking for a turn ----
  const go = useCallback(
    (dir: 1 | -1) => {
      const html = document.documentElement;
      if (html.dataset.intro === "closed") return st.current.startIntro?.();
      if (st.current.busy || introActive()) return;
      if (st.current.single) {
        if (dir > 0 && st.current.side === 0) return void slideTo(1);
        if (dir < 0 && st.current.side === 1) return void slideTo(0);
      }
      const target = liveSpreads[spreadIndex(st.current.path ?? "/") + dir];
      if (!target) return;
      st.current.busy = true;
      st.current.pendingSide = dir > 0 ? 0 : 1;
      router.push(target.path, { scroll: false });
      // If the navigation never lands (offline), don't stay locked.
      window.setTimeout(() => {
        if (st.current.path !== target.path) st.current.busy = false;
      }, 5000);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [router],
  );

  // Keys, wheel and swipe.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable='true'], details[open]")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") go(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") go(-1);
    };

    // One turn per wheel gesture: trackpads keep sending inertia events, so a
    // turn also waits for a short pause in the wheel stream.
    let acc = 0;
    let last = 0;
    let locked = false;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const now = performance.now();
      if (now - last > 260) {
        acc = 0;
        locked = false;
      }
      last = now;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const scroller = (e.target as HTMLElement).closest?.(".page-inner") as HTMLElement | null;
      if (scroller && scroller.scrollHeight > scroller.clientHeight + 1) {
        const canScroll = delta > 0 ? scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1 : scroller.scrollTop > 0;
        if (canScroll) return;
      }
      if (locked) return;
      acc += delta;
      if (Math.abs(acc) > 45) {
        locked = true;
        go(acc > 0 ? 1 : -1);
      }
    };

    let sx = 0;
    let sy = 0;
    let st0 = 0;
    let tracking = false;
    const area = document.querySelector<HTMLElement>(".scroller");
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      tracking = true;
      sx = e.clientX;
      sy = e.clientY;
      st0 = performance.now();
    };
    const onUp = (e: PointerEvent) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4 && performance.now() - st0 < 900) go(dx < 0 ? 1 : -1);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    area?.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", () => (tracking = false));
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      area?.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [go]);

  // ---- One-page mode: a bottom bar instead of corners and tabs ----
  const total = liveSpreads.length * 2;
  const pageNo = Math.max(0, index) * 2 + side + 1;
  const atStart = index <= 0 && side === 0;
  const atEnd = index === liveSpreads.length - 1 && side === 1;
  const current = liveSpreads[Math.max(0, index)];

  return (
    <nav className="single-bar fixed inset-x-0 bottom-0 z-30 items-center justify-between gap-2 px-3 pb-[max(10px,env(safe-area-inset-bottom))]" aria-label="Pages">
      <button type="button" className="pill w-11 justify-center !px-0" onClick={() => go(-1)} disabled={atStart} aria-label="Previous page" style={{ opacity: atStart ? 0.45 : 1 }}>
        ←
      </button>
      <details className="relative min-w-0">
        <summary className="pill cursor-pointer list-none [&::-webkit-details-marker]:hidden">
          <span className="truncate font-semibold">{current?.title}</span>
          <span className="text-navy/60">
            {pageNo}/{total}
          </span>
        </summary>
        <ul className="absolute bottom-[calc(100%+8px)] left-1/2 w-56 -translate-x-1/2 rounded-2xl bg-[#fbf6ec] p-2 shadow-xl">
          {liveSpreads.map((s) => (
            <li key={s.id}>
              <Link
                href={s.path}
                scroll={false}
                aria-current={s.path === pathname ? "page" : undefined}
                className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] aria-[current=page]:font-bold hover:bg-white"
                onClick={(e) => {
                  st.current.pendingSide = 0;
                  (e.currentTarget.closest("details") as HTMLDetailsElement).open = false;
                  if (s.path === pathname) void slideTo(0);
                }}
              >
                <span className="h-3 w-3 rounded-full" style={{ background: s.ribbon }} aria-hidden />
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      </details>
      <button type="button" className="pill w-11 justify-center !px-0" onClick={() => go(1)} disabled={atEnd} aria-label="Next page" style={{ opacity: atEnd ? 0.45 : 1 }}>
        →
      </button>
    </nav>
  );
}
