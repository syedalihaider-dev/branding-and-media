import Link from "next/link";
import { legalDocs, type LegalBlock, type LegalDoc } from "@/content/legal";
import { site } from "@/content/site";
import type { Tone } from "@/content/services/types";
import { headerThemeFor } from "@/content/services/types";
import { LegalMotion } from "./LegalMotion";
import { LegalText } from "./LegalText";
import { LegalToc } from "./LegalToc";
import styles from "./Legal.module.css";

const pad = (n: number) => String(n).padStart(2, "0");
const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];

/**
 * Two characters, one architecture:
 *  - privacy: an editorial document on ink — contents rail, open measure
 *  - terms:   an institutional instrument on bone — § sections, numbered
 *             clauses in the margin, ruled like a deed
 */
type Variant = "privacy" | "terms";
const TONES: Record<Variant, { hero: Tone; body: Tone; notice: Tone }> = {
  privacy: { hero: "ink", body: "ink", notice: "ink-2" },
  terms: { hero: "bone", body: "bone", notice: "paper" },
};

const wordsIn = (doc: LegalDoc) =>
  [...doc.preamble, ...doc.sections.flatMap((s) => s.blocks.flatMap(blockText))].join(" ").split(/\s+/).length;
function blockText(b: LegalBlock): string[] {
  return b.kind === "list" ? b.items : [b.text];
}

export function LegalPage({ doc, variant }: { doc: LegalDoc; variant: Variant }) {
  const tone = TONES[variant];
  const minutes = Math.max(1, Math.round(wordsIn(doc) / 230));
  const showToc = doc.sections.length >= 3;
  const other = legalDocs.find((d) => d.path !== doc.path)!;

  return (
    <LegalMotion className={`page ${styles.page}`}>
      <div data-variant={variant} className={styles.doc}>
        {/* ---------- Hero ---------- */}
        <section
          className={styles.hero}
          data-svc-tone={tone.hero}
          data-theme={headerThemeFor(tone.hero)}
          aria-labelledby="legal-title"
        >
          <div className={styles.heroTop} data-lg-fade>
            <p className="label kicker">
              <span className="kicker-index">{doc.number}</span> Legal
            </p>
            <p className="label">{site.shortName}</p>
          </div>

          <h1 className={styles.title} id="legal-title">
            <span className={styles.line} data-lg-line>
              <span>{doc.lockup[0]}</span>
            </span>
            <span className={`${styles.line} ${styles.lineAccent}`} data-lg-line>
              <span className="accent">{doc.lockup[1]}</span>
            </span>
          </h1>

          <span className={styles.rule} data-lg-rule aria-hidden="true" />

          <dl className={styles.facts} data-lg-fade>
            <div>
              <dt className="label">Document</dt>
              <dd>
                {doc.number} <span className={styles.of}>/ {pad(legalDocs.length)}</span>
              </dd>
            </div>
            <div>
              <dt className="label">Sections</dt>
              <dd>{pad(doc.sections.length)}</dd>
            </div>
            <div>
              <dt className="label">Reading time</dt>
              <dd>{minutes} min</dd>
            </div>
            <div>
              <dt className="label">{doc.lastUpdated ? "Last updated" : "Issued by"}</dt>
              <dd>{doc.lastUpdated ?? site.name}</dd>
            </div>
          </dl>
        </section>

        {/* ---------- Document ---------- */}
        <div
          className={styles.body}
          data-svc-tone={tone.body}
          data-theme={headerThemeFor(tone.body)}
          data-toc={showToc || undefined}
        >
          {showToc && (
            <aside className={styles.rail}>
              <LegalToc items={doc.sections.map(({ id, title }) => ({ id, title }))} />
            </aside>
          )}

          <article className={styles.article} aria-labelledby="legal-title">
            <div className={styles.preamble}>
              {variant === "terms" && <p className={`label ${styles.preambleLabel}`}>Preamble</p>}
              {doc.preamble.map((t, i) => (
                <p key={i}>
                  <LegalText text={t} />
                </p>
              ))}
            </div>

            {doc.sections.map((s, si) => (
              <section key={s.id} id={s.id} className={styles.section} aria-labelledby={`${s.id}-title`} tabIndex={-1}>
                <header className={styles.sectionHead} data-lg-head>
                  <span className={styles.sectionNum} aria-hidden="true">
                    {variant === "terms" ? `§ ${pad(si + 1)}` : pad(si + 1)}
                  </span>
                  <h2 id={`${s.id}-title`} className={styles.sectionTitle}>
                    {s.title}
                  </h2>
                </header>
                <div className={styles.sectionBody}>
                  {s.blocks.map((b, bi) => (
                    <Block key={bi} block={b} clause={variant === "terms" ? `${si + 1}.${bi + 1}` : undefined} index={bi} blocks={s.blocks} />
                  ))}
                </div>
              </section>
            ))}
          </article>
        </div>

        {/* ---------- Notices ---------- */}
        <section
          className={styles.notice}
          data-svc-tone={tone.notice}
          data-theme={headerThemeFor(tone.notice)}
          aria-labelledby="legal-notice-title"
        >
          <h2 className={`label kicker ${styles.noticeKicker}`} id="legal-notice-title">
            <span className="kicker-index">+</span>
            {variant === "privacy" ? "Questions about your data" : "Notices & questions"}
          </h2>
          <div className={styles.noticeGrid}>
            {variant === "privacy" ? (
              <a href={`mailto:${site.email.privacy}`} className={styles.noticeBig}>
                {site.email.privacy}
              </a>
            ) : (
              <a href={site.phone.href} className={styles.noticeBig}>
                {site.phone.display}
              </a>
            )}
            <dl className={styles.noticeFacts}>
              {variant === "privacy" && (
                <div>
                  <dt className="label">Call</dt>
                  <dd>
                    <a href={site.phone.href}>{site.phone.display}</a>
                  </dd>
                </div>
              )}
              <div>
                <dt className="label">{variant === "privacy" ? "Write to" : "Address"}</dt>
                <dd>
                  <address>
                    {site.name}
                    <br />
                    {site.address.street}
                    <br />
                    {site.address.cityLine}
                  </address>
                </dd>
              </div>
            </dl>
            <Link href={other.path} className={styles.noticeNext}>
              <span className="label">Document {other.number}</span>
              <span className={styles.noticeNextTitle}>
                {other.meta.title}
                <span aria-hidden="true"> →</span>
              </span>
            </Link>
          </div>
        </section>
      </div>
    </LegalMotion>
  );
}

function Block({
  block,
  clause,
  index,
  blocks,
}: {
  block: LegalBlock;
  clause?: string;
  index: number;
  blocks: LegalBlock[];
}) {
  if (block.kind === "list") {
    return (
      <ul className={styles.list}>
        {block.items.map((item, i) => (
          <li key={i}>
            <LegalText text={item} />
          </li>
        ))}
      </ul>
    );
  }
  if (block.kind === "sub") {
    const n = blocks.slice(0, index + 1).filter((b) => b.kind === "sub").length;
    return (
      <div className={styles.sub}>
        <h3 className={styles.subTitle}>
          <span className={styles.subNum} aria-hidden="true">
            {ROMAN[n - 1]}.
          </span>
          {block.title}
        </h3>
        <p>
          <LegalText text={block.text} />
        </p>
      </div>
    );
  }
  if (clause) {
    return (
      <p className={styles.clause}>
        <span className={styles.clauseNum} aria-hidden="true">
          {clause}
        </span>
        <span>
          <LegalText text={block.text} />
        </span>
      </p>
    );
  }
  return (
    <p>
      <LegalText text={block.text} />
    </p>
  );
}
