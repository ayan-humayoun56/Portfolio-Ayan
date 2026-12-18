import { aboutIntro } from "@/content/about";
import { SystemDiagram } from "../SystemDiagram";
import styles from "../about.module.css";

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
          <p className={styles.eyebrow}>
            <span
              className={styles.eyebrowLine}
              data-about-eyebrow-line=""
              aria-hidden="true"
            />
            {aboutIntro.eyebrow}
          </p>
          <h1
            className={styles.display}
            id="about-title"
            data-about-split=""
          >
            <span className={styles.displayLine}>{`${aboutIntro.headline[0] } `}</span>
            <span className={styles.displayLine}>{aboutIntro.headline[1]}</span>
          </h1>
        </header>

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

          <figure className={styles.visual} data-instrument-figure="">
            <SystemDiagram />
            <figcaption className={styles.visualCaption}>
              {aboutIntro.visualCaption}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
