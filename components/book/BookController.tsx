"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { bookState } from "@/lib/book-state";
import { liveSpreads, spreadIndex } from "@/lib/spreads";
import { useSpreadPath } from "@/lib/use-spread-path";

// Turns the server-rendered HTML pages like a real scrapbook.
//
// Wide screens: an open book. Every spread is its own route, so a page turn is
// a navigation; just before the new spread is painted we lay copies of the old
// pages over it and swing a leaf over the spine in CSS 3D (same camera as the
// WebGL book underneath).
//
// Phones and tall screens: a top-bound notepad showing one page at a time.
// Pages flip up over the rings; crossing into the next spread is a route
// change, flipping within a spread is not.
//
// On the home page the book starts closed on the sand and knocks its cover now
// and then until it's tapped (or a key, scroll or swipe asks for a page).

const INTRO_MS = 1700;
const NOTE_INTRO_MS = 1000;
const TURN_MS = 1050;
const FLIP_MS = 720;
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
const toSpine = (deg: number, a: number) => `linear-gradient(${deg}deg, rgba(45,28,12,${a}), rgba(45,28,12,0) 65%)`;

type Snapshot = { left: HTMLElement; right: HTMLElement };

export default function BookController() {
  const pathname = useSpreadPath(); // a project's sheet over the book doesn't turn it
  const router = useRouter();
  const st = useRef({
    busy: false,
    side: 0,
    single: false,
    reduced: false,
    path: null as string | null,
    snapshot: null as Snapshot | null,
    pendingSide: null as number | null,
    peek: 0, // current cover lift while closed, degrees
    open: null as null | (() => void),
    close: null as null | (() => void),
  });
  const [side, setSide] = useState(0);
  const index = spreadIndex(pathname);

  const html = () => document.documentElement;
  const book = () => document.querySelector<HTMLElement>(".book");
  const layer = () => document.querySelector<HTMLElement>(".turn-layer");
  const publish = (s: number) => {
    st.current.side = s;
    setSide(s);
    html().dataset.side = String(s);
  };
  const introActive = () => {
    const v = html().dataset.intro;
    return v === "closed" || v === "opening";
  };
  const realPages = () => {
    const spread = book()?.querySelector(".spread");
    return { left: spread?.querySelector(".page-left") ?? null, right: spread?.querySelector(".page-right") ?? null };
  };
  const takeSnapshot = () => {
    const { left, right } = realPages();
    st.current.snapshot = left && right ? { left: copyPage(left, "is-old"), right: copyPage(right, "is-old") } : null;
  };
  const clearIntroStyles = () => {
    const b = book();
    if (!b) return;
    b.style.translate = "";
    b.querySelectorAll<HTMLElement>(".spread .page-left, .cover-leaf").forEach((el) => {
      el.style.removeProperty("transform");
      el.style.removeProperty("opacity");
    });
  };
  const prefetchNeighbours = useCallback(
    (i: number) => {
      for (const n of [liveSpreads[i - 1], liveSpreads[i + 1]]) if (n) router.prefetch(n.path);
    },
    [router],
  );

  // ---- Notepad flip: one leaf over the top binding ----
  // up: the page on the leaf lifts away (forward). down: it comes down (back).
  const notepadFlip = (up: boolean, leafPage: HTMLElement, underPage?: HTMLElement) =>
    new Promise<void>((resolve) => {
      const l = layer();
      if (!l) return resolve();
      l.replaceChildren();
      html().dataset.turning = "";
      if (underPage) {
        const under = div("turn-under");
        under.style.left = "0";
        under.append(underPage);
        l.append(under);
      }
      const leaf = div("turn-leaf");
      leaf.style.left = "0";
      leaf.style.transformOrigin = "center top";
      const front = div("turn-face front");
      const shade = div("turn-shade");
      shade.style.background = "linear-gradient(0deg, rgba(45,28,12,0.5), rgba(45,28,12,0) 70%)";
      front.append(leafPage, shade);
      const back = div("turn-face back");
      back.style.transform = "rotateX(180deg)";
      back.style.borderRadius = "4px 4px 8px 8px";
      back.style.background = "#efe6d3";
      leaf.append(front, back);
      l.append(leaf);
      const done = () => {
        l.replaceChildren();
        delete html().dataset.turning;
        resolve();
      };
      if (st.current.reduced) {
        leaf.style.transform = "translateZ(5px)";
        void animate(240, (e) => (leaf.style.opacity = String(up ? 1 - e : e))).then(done);
        return;
      }
      void animate(FLIP_MS, (e) => {
        const p = up ? e : 1 - e;
        const a = 172 * p;
        leaf.style.transform = `translateZ(5px) rotateX(${a}deg)`;
        leaf.style.opacity = p > 0.72 ? String(Math.max(0, 1 - (p - 0.72) / 0.28)) : "1";
        shade.style.opacity = String(Math.sin((a * Math.PI) / 180) * 0.8);
      }).then(done);
    });

  const flipWithin = async (s: number) => {
    const { left, right } = realPages();
    if (!left || !right || s === st.current.side) return;
    st.current.busy = true;
    if (s === 1) {
      const leaf = copyPage(left, "is-old");
      publish(1);
      await notepadFlip(true, leaf);
    } else {
      const under = copyPage(right, "is-old");
      const leaf = copyPage(left, "is-old");
      publish(0);
      await notepadFlip(false, leaf, under);
    }
    st.current.busy = false;
  };

  // ---- Layout mode (book or notepad) ----
  useEffect(() => {
    const mq = matchMedia(SINGLE_QUERY);
    st.current.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    html().dataset.ready = "";
    const apply = () => {
      st.current.single = mq.matches;
      html().toggleAttribute("data-single", mq.matches);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // ---- The closed book: knock-knock, open when asked, close from Hello ----
  useEffect(() => {
    const h = html();
    const b = book();
    const leftPage = () => b?.querySelector<HTMLElement>(".spread .page-left");
    const leaf = b?.querySelector<HTMLElement>(".cover-leaf");

    const setCover = (lift: number) => {
      st.current.peek = lift;
      if (!leaf) return;
      if (st.current.single) {
        leaf.style.transform = `translateZ(3px) rotateX(${lift}deg)`;
      } else {
        const a = 180 - lift;
        leaf.style.transform = `rotateY(${a}deg) translateZ(calc(-1 * var(--tb)))`;
        const lp = leftPage();
        if (lp) lp.style.transform = `translateZ(1px) rotateY(${a}deg)`;
        bookState.cover = (a * Math.PI) / 180;
      }
    };

    // The cover lifts a little, twice, every few seconds: "open me".
    let raf = 0;
    let t0 = 0;
    const peek = (now: number) => {
      if (h.dataset.intro !== "closed") return;
      raf = requestAnimationFrame(peek);
      const t = (now - t0) / 1000 - 1.4;
      if (t < 0 || st.current.reduced) return;
      const ph = t % 3.6;
      const k = ph < 0.42 ? Math.sin((Math.PI * ph) / 0.42) : ph > 0.5 && ph < 0.86 ? 0.55 * Math.sin((Math.PI * (ph - 0.5)) / 0.36) : 0;
      setCover((st.current.single ? 11 : 13) * k);
    };
    const startPeek = () => {
      cancelAnimationFrame(raf);
      t0 = performance.now();
      raf = requestAnimationFrame(peek);
    };

    const open = async () => {
      if (h.dataset.intro !== "closed") return;
      cancelAnimationFrame(raf);
      h.dataset.intro = "opening";
      st.current.busy = true;
      const from = st.current.peek;
      if (st.current.single) {
        await animate(st.current.reduced ? 200 : NOTE_INTRO_MS, (e) => {
          if (!leaf) return;
          leaf.style.transform = `translateZ(3px) rotateX(${from + (180 - from) * e}deg)`;
          leaf.style.opacity = e > 0.6 ? String(1 - (e - 0.6) / 0.4) : "1";
        });
      } else {
        const shift = -(b?.offsetWidth ?? 0) / 4;
        await animate(st.current.reduced ? 200 : INTRO_MS, (e) => {
          setCover(from + (180 - from) * e);
          if (b) b.style.translate = `${shift * (1 - e)}px 0`;
        });
      }
      clearIntroStyles();
      bookState.cover = 0;
      h.dataset.intro = "open";
      st.current.busy = false;
      publish(0);
      takeSnapshot();
    };

    // Back to the closed book on the sand: the opening, played in reverse.
    // Only from the very first page, where the cover would be. data-intro is
    // only set when a visit starts on the home page, so ask whether the book is
    // closed rather than whether it was ever opened.
    const close = async () => {
      if (introActive() || st.current.busy || spreadIndex(st.current.path ?? "/") !== 0) return;
      if (st.current.single && st.current.side !== 0) return;
      st.current.busy = true;
      st.current.snapshot = null;
      if (st.current.single) {
        if (leaf) {
          leaf.style.transform = "translateZ(3px) rotateX(180deg)";
          leaf.style.opacity = "0";
        }
        h.dataset.intro = "opening";
        await animate(st.current.reduced ? 200 : NOTE_INTRO_MS, (e) => {
          if (!leaf) return;
          leaf.style.transform = `translateZ(3px) rotateX(${180 * (1 - e)}deg)`;
          leaf.style.opacity = e < 0.4 ? String(e / 0.4) : "1";
        });
      } else {
        setCover(180);
        h.dataset.intro = "opening";
        const shift = -(b?.offsetWidth ?? 0) / 4;
        await animate(st.current.reduced ? 200 : INTRO_MS, (e) => {
          setCover(180 * (1 - e));
          if (b) b.style.translate = `${shift * e}px 0`;
        });
      }
      clearIntroStyles();
      h.dataset.intro = "closed";
      st.current.peek = 0;
      st.current.busy = false;
      startPeek();
    };

    if (h.dataset.intro === "closed") startPeek();
    else {
      h.dataset.side = "0"; // side state already starts at 0
      takeSnapshot();
    }
    st.current.open = open;
    st.current.close = close;
    const hit = b?.querySelector<HTMLElement>(".cover-hit");
    hit?.addEventListener("click", open);
    // The "close the book" corner on Hello is server-rendered, so listen at the root.
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.(".corner-close")) return;
      e.preventDefault();
      void close();
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      hit?.removeEventListener("click", open);
      document.removeEventListener("click", onClick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Route changes: turn (book) or flip (notepad) before the browser paints ----
  useLayoutEffect(() => {
    const prev = st.current.path;
    st.current.path = pathname;
    prefetchNeighbours(spreadIndex(pathname));
    if (prev === null || prev === pathname) return;

    const h = html();
    const from = spreadIndex(prev);
    const to = spreadIndex(pathname);
    const landSide = st.current.pendingSide ?? (to < from ? 1 : 0);
    const oldSide = st.current.side;
    st.current.pendingSide = null;
    const b = book();
    const spread = b?.querySelector<HTMLElement>(".spread");
    const l = layer();
    const snap = st.current.snapshot;
    st.current.snapshot = null;

    // Navigated while the book was closed (say, a header link): just open it.
    if (introActive()) {
      h.dataset.intro = "open";
      bookState.cover = 0;
      clearIntroStyles();
    }
    if (!b || !spread || !l || !snap || from < 0 || to < 0) {
      publish(landSide);
      st.current.busy = false;
      takeSnapshot();
      return;
    }

    const dir = to > from ? 1 : -1;
    const newLeft = spread.querySelector(".page-left")!;
    const newRight = spread.querySelector(".page-right")!;
    st.current.busy = true;
    const finish = () => {
      takeSnapshot();
      st.current.busy = false;
    };

    if (st.current.single) {
      const oldVisible = oldSide === 1 ? snap.right : snap.left;
      const newVisible = landSide === 1 ? newRight : newLeft;
      publish(landSide);
      if (dir > 0) void notepadFlip(true, oldVisible).then(finish);
      else void notepadFlip(false, copyPage(newVisible, "is-new"), oldVisible).then(finish);
      return;
    }

    h.dataset.turning = "";
    l.replaceChildren();
    publish(landSide);
    const done = () => {
      l.replaceChildren();
      delete h.dataset.turning;
      finish();
    };

    // Reduced motion: a quick cross-fade instead of a turn.
    if (st.current.reduced) {
      const fade = div("turn-under");
      fade.style.cssText = "left:0;width:100%;display:grid;grid-template-columns:1fr 1fr";
      fade.append(snap.left, snap.right);
      l.append(fade);
      void animate(260, (e) => (fade.style.opacity = String(1 - e))).then(done);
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
    l.append(under, castNear, castFar, leaf);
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
    }).then(done);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // ---- Asking for a page ----
  const go = useCallback(
    (dir: 1 | -1) => {
      if (html().dataset.sheet !== undefined) return; // reading a torn-out page
      if (html().dataset.intro === "closed") {
        if (dir > 0) st.current.open?.();
        return;
      }
      if (st.current.busy || introActive()) return;
      if (dir < 0 && spreadIndex(st.current.path ?? "/") === 0 && (!st.current.single || st.current.side === 0)) return void st.current.close?.();
      if (st.current.single) {
        if (dir > 0 && st.current.side === 0) return void flipWithin(1);
        if (dir < 0 && st.current.side === 1) return void flipWithin(0);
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
      const t = e.target as Element | null;
      if (t?.closest?.("input, textarea, select, [contenteditable='true'], details[open]")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === "ArrowDown") go(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp" || e.key === "ArrowUp") go(-1);
    };

    // One page per wheel gesture: trackpads keep sending inertia events, so a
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

    // Swipe left or up for the next page; right or down to go back.
    let sx = 0;
    let sy = 0;
    let t0 = 0;
    let tracking = false;
    const area = document.querySelector<HTMLElement>(".scroller");
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      tracking = true;
      sx = e.clientX;
      sy = e.clientY;
      t0 = performance.now();
    };
    const onUp = (e: PointerEvent) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (performance.now() - t0 > 900) return;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1);
      else if (st.current.single && Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.2) go(dy < 0 ? 1 : -1);
    };
    const onCancel = () => (tracking = false);

    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    area?.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      area?.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };
  }, [go]);

  // ---- Notepad mode: a bottom bar instead of corners and tabs ----
  const total = liveSpreads.length * 2;
  const pageNo = Math.max(0, index) * 2 + side + 1;
  const atStart = index <= 0 && side === 0;
  const atEnd = index === liveSpreads.length - 1 && side === 1;
  const current = liveSpreads[Math.max(0, index)];

  return (
    <nav className="single-bar fixed inset-x-0 bottom-0 z-30 items-center justify-between gap-2 px-3 pb-[max(10px,env(safe-area-inset-bottom))]" aria-label="Pages">
      <button type="button" className="pill w-11 justify-center !px-0" onClick={() => go(-1)} aria-label={atStart ? "Close the notepad" : "Previous page"}>
        {atStart ? "×" : "←"}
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
                className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-base aria-[current=page]:font-bold hover:bg-white"
                onClick={(e) => {
                  st.current.pendingSide = 0;
                  (e.currentTarget.closest("details") as HTMLDetailsElement).open = false;
                  if (s.path === pathname && st.current.side === 1 && !st.current.busy) void flipWithin(0);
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
