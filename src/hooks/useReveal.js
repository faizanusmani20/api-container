import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, reducedMotion } from "../lib/motion.js";

let refreshQueued = false;
function queueRefresh() {
  if (refreshQueued) return;
  refreshQueued = true;
  requestAnimationFrame(() => { refreshQueued = false; ScrollTrigger.refresh(); });
}

// Fade-and-rise an element into view the first time it is scrolled to.
// Returns a ref to attach to the element. Respects prefers-reduced-motion.
export function useReveal({ y = 22, duration = 0.55, delay = 0, scale } = {}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y, opacity: 0, ...(scale ? { scale } : {}) },
        {
          y: 0, opacity: 1, scale: 1, duration, delay, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 94%", once: true },
          clearProps: "transform,opacity",
        }
      );
    }, el);
    queueRefresh();
    return () => ctx.revert();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return ref;
}
