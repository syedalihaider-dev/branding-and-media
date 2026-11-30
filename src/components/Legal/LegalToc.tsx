"use client";

import { useEffect, useState } from "react";
import styles from "./Legal.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Contents rail. Desktop: a sticky index with a signal bar tracking the
 * section being read. Narrow screens: a disclosure that opens in place.
 * Links are plain anchors (Lenis animates them and honours scroll-margin);
 * after a jump, focus moves to the section for keyboard and screen readers.
 */
export function LegalToc({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav className={styles.toc} aria-label="Contents" data-open={open}>
      <button type="button" className={styles.tocToggle} aria-expanded={open} aria-controls="legal-toc" onClick={() => setOpen((o) => !o)}>
        <span className="label">Contents</span>
        <span className={styles.tocCount}>{pad(items.length)} sections</span>
        <span className={styles.tocPlus} aria-hidden="true" />
      </button>
      <p className={`label ${styles.tocLabel}`}>Contents</p>
      <ol className={styles.tocList} id="legal-toc">
        {items.map((item, i) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? "location" : undefined}
              onClick={() => {
                setOpen(false);
                setActive(item.id);
                window.setTimeout(() => document.getElementById(item.id)?.focus({ preventScroll: true }), 0);
              }}
            >
              <span className={styles.tocNum}>{pad(i + 1)}</span>
              <span>{item.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
