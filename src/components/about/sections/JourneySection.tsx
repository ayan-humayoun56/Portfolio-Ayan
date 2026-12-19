import { aboutJourney } from "@/content/about";
import styles from "../about.module.css";

export function JourneySection() {
  return (
    <section
      id="journey"
      className={styles.section}
      data-theme="light"
      data-pipeline="JOURNEY"
      data-about-section=""
      aria-labelledby="journey-title"
    >
      <div className={styles.container}>
        <header data-about-reveal="">
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            {aboutJourney.eyebrow}
          </p>
          <h2
            className={styles.display}
            id="journey-title"
            data-about-split=""
          >
            {aboutJourney.headline}
          </h2>
        </header>

        <div className={styles.journeyRows}>
          {aboutJourney.stages.map((stage, index) => (
            <article
              className={styles.journeyRow}
              data-about-reveal=""
              key={stage.name}
            >
              <span className={styles.rowNumber}>{`0${index + 1}`}</span>
              <h3 className={styles.rowTitle}>{stage.name}</h3>
              <p className={styles.rowSupport}>{stage.support}</p>
              <span className={styles.rowMarker} aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
