import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, FileText, Fingerprint, Mail, ShieldCheck } from "lucide-react";
import styles from "./legal-document.module.css";

export type LegalSection = { id: string; title: string; content: ReactNode };
type Summary = { title: string; text: string };
type Props = {
  kind: "privacy" | "terms";
  title: string;
  description: string;
  highlights: Summary[];
  sections: LegalSection[];
};

export function LegalDocument({ kind, title, description, highlights, sections }: Props) {
  const privacy = kind === "privacy";
  const Icon = privacy ? ShieldCheck : FileText;
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="PI CARNET, accueil">
          <Image src="/icon.svg?v=5" width={34} height={34} alt="" unoptimized />
          <span>PI CARNET</span>
        </Link>
        <Link className={styles.back} href="/"><ArrowLeft size={16} aria-hidden="true" /> Retour au carnet</Link>
      </header>
      <main className={styles.container}>
        <section className={styles.hero} aria-labelledby="legal-title">
          <div>
            <p className={styles.eyebrow}>{privacy ? "Vos données" : "Le cadre d’utilisation"}</p>
            <h1 id="legal-title">{title}</h1>
            <p className={styles.intro}>{description}</p>
            <p className={styles.updated}>Mis à jour le <time dateTime="2026-12-17">17 décembre 2026</time></p>
          </div>
          <div className={styles.heroMark} aria-hidden="true"><Icon size={66} strokeWidth={1.3} /></div>
        </section>
        <dl className={styles.highlights} aria-label="À retenir">
          {highlights.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
        </dl>
        <div className={styles.reading}>
          <aside>
            <nav className={styles.toc} aria-label="Sommaire">
              <span>Sur cette page</span>
              <ol>{sections.map(({ id, title }, i) => <li key={id}><a href={`#${id}`}><span>{String(i + 1).padStart(2, "0")}</span>{title}</a></li>)}</ol>
            </nav>
          </aside>
          <div className={styles.prose}>
            {sections.map(({ id, title, content }, i) => (
              <section key={id} id={id} aria-labelledby={`${id}-title`}>
                <div className={styles.sectionHeading}><span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><h2 id={`${id}-title`}>{title}</h2></div>
                <div className={styles.body}>{content}</div>
              </section>
            ))}
          </div>
        </div>
        <footer className={styles.footer}>
          <p className={styles.credit}>Développé par <a href="https://ndiagandiaye.com">Ndiaga Ndiaye</a></p>
          <Link href={privacy ? "/terms" : "/privacy"}>
            {privacy ? <FileText size={19} aria-hidden="true" /> : <Fingerprint size={19} aria-hidden="true" />}
            {privacy ? "Conditions d’utilisation" : "Politique de confidentialité"}
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <a href="mailto:contact@ndiagandiaye.com"><Mail size={19} aria-hidden="true" /> Contacter Ndiaga</a>
        </footer>
      </main>
    </div>
  );
}
