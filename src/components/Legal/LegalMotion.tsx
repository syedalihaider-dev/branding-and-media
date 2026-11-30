"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

/**
 * Restrained choreography for legal documents — the text is the point.
 *  - load: the title rises line by line, the hero rule draws, facts settle
 *  - scroll: section headings (only) lift in as they arrive
 * Paragraphs are never animated. Reduced motion: everything static.
 */
export function LegalMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(ref);
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
        tl.from(q("[data-lg-line] > *"), { yPercent: 112, duration: 1.25, stagger: 0.09 })
          .from(q("[data-lg-rule]"), { scaleX: 0, duration: 1.4, ease: "expo.inOut" }, 0.2)
          .from(q("[data-lg-fade]"), { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.08 }, 0.45);

        q<HTMLElement>("[data-lg-head]").forEach((el) => {
          gsap.from(el, {
            autoAlpha: 0,
            y: 24,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <main ref={ref} id="main" className={className}>
      {children}
    </main>
  );
}
