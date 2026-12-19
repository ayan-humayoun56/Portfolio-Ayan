import { aboutIntro } from "@/content/about";
import Image from "next/image";
import styles from "../about.module.css";

function CircularInstrument() {
  return (
    <div className={styles.instrument} data-instrument="" data-cursor="link">
      <svg viewBox="0 0 180 180" aria-hidden="true">
        <circle className={styles.instrumentFrame} cx="90" cy="90" r="75" />
        <circle className={styles.instrumentInner} cx="90" cy="90" r="54" />
        <ellipse className={styles.instrumentOrbit} cx="90" cy="90" rx="75" ry="24" />
        <ellipse className={styles.instrumentOrbitTilt} cx="90" cy="90" rx="24" ry="75" />
        <path className={styles.instrumentCross} d="M90 15V165M15 90H165" />
        <circle className={styles.instrumentCore} cx="90" cy="90" r="5" />
      </svg>
    </div>
  );
}

export function AboutSection() {
  return (
    <section
      id="about"
      className={styles.section}
      data-theme="dark"
      data-pipeline="ABOUT"
      data-about-section=""
      aria-labelledby="about-title"
    >
      <div className={styles.container}>
        <header data-about-intro-header="">
          <div className={styles.introHeaderLine}>
            <p className={styles.eyebrow}>
              <span
                className={styles.eyebrowLine}
                data-about-eyebrow-line=""
                aria-hidden="true"
              />
              {aboutIntro.eyebrow}
            </p>
          </div>
          <h1
            className={styles.display}
            id="about-title"
            data-about-split=""
          >
            <span className={styles.displayLine}>{aboutIntro.headline[0]}</span>
            <span className={styles.displayLine}>{aboutIntro.headline[1]}</span>
          </h1>
        </header>

        <div className={styles.divider} aria-hidden="true">
          <span className={styles.dividerRule} data-about-divider="" />
          <CircularInstrument />
        </div>

        <div className={styles.introGrid}>
          <div className={styles.narrative} data-about-intro-narrative="">
            {aboutIntro.paragraphs.map((paragraph) => (
              <p
                className={styles.paragraph}
                data-about-intro-copy=""
                key={paragraph}
              >
                {paragraph}
              </p>
            ))}
            <p className={styles.closing} data-about-intro-closing="">
              {aboutIntro.closing}
            </p>
          </div>

          <figure className={styles.portrait} data-instrument-figure="" data-cursor="portrait">
            <div className={styles.portraitReveal} data-about-portrait="">
              <Image
                src="/hero-portrait.webp"
                alt="Ayan Humayoun"
                width={1122}
                height={1402}
                sizes="(max-width: 900px) 88vw, 44vw"
                priority
              />
            </div>
            <figcaption className={styles.visualCaption}>
              {aboutIntro.visualCaption}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
