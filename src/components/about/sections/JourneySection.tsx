import { aboutJourney } from "@/content/about";
import styles from "../about.module.css";

function StageGlyph({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg className={styles.stageGlyph} viewBox="0 0 280 200" aria-hidden="true">
        <rect className={styles.stageGlyphFrame} x="10" y="10" width="260" height="180" />
        <path
          className={styles.stageGlyphLine}
          data-stage-line=""
          d="M70 40H210V160H70Z M98 68H182V132H98Z M126 92H154V108H126Z"
        />
        <path
          className={styles.stageGlyphLine}
          data-stage-line=""
          d="M70 100H40 M210 100H240 M140 40V18 M140 160V182"
        />
        <circle className={styles.stageGlyphNode} cx="40" cy="100" r="4" />
        <circle className={styles.stageGlyphNode} cx="240" cy="100" r="4" />
        <circle className={styles.stageGlyphNode} cx="140" cy="18" r="4" />
        <circle className={styles.stageGlyphNode} cx="140" cy="182" r="4" />
      </svg>
    );
  }

  if (index === 1) {
    return (
      <svg className={styles.stageGlyph} viewBox="0 0 280 200" aria-hidden="true">
        <rect className={styles.stageGlyphFrame} x="10" y="10" width="260" height="180" />
        <path
          className={styles.stageGlyphLine}
          data-stage-line=""
          d="M56 58H224V82H56Z M56 102H224V126H56Z M56 146H224V170H56Z"
        />
        <path
          className={styles.stageGlyphLine}
          data-stage-line=""
          d="M56 70H28 M224 70H252 M56 114H28 M224 114H252 M56 158H28 M224 158H252"
        />
        <rect className={styles.stageGlyphAccent} x="86" y="62" width="38" height="16" />
        <rect className={styles.stageGlyphAccent} x="156" y="106" width="38" height="16" />
        <rect className={styles.stageGlyphAccent} x="116" y="150" width="38" height="16" />
      </svg>
    );
  }

  return (
    <svg className={styles.stageGlyph} viewBox="0 0 280 200" aria-hidden="true">
      <rect className={styles.stageGlyphFrame} x="10" y="10" width="260" height="180" />
      <path
        className={styles.stageGlyphLine}
        data-stage-line=""
        d="M70 100H210 M98 58H182V142H98Z M126 84H154V116H126Z"
      />
      <path
        className={styles.stageGlyphAccent}
        data-stage-line=""
        d="M210 62C244 78 244 122 210 138 M70 62C36 78 36 122 70 138"
      />
      <path
        className={styles.stageGlyphLine}
        data-stage-line=""
        d="M98 160H182 M126 160V174 M154 160V174"
      />
      <circle className={styles.stageGlyphNode} cx="210" cy="100" r="5" />
      <circle className={styles.stageGlyphNode} cx="70" cy="100" r="5" />
      <circle className={styles.stageGlyphNode} cx="140" cy="100" r="4" />
    </svg>
  );
}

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

        <div className={styles.journeyStage} data-journey-layout="">
          <div className={styles.journeyAnchor}>
            <div className={styles.journeyAnchorTop}>
              <p className={styles.journeyLead}>{aboutJourney.paragraphs[0]}</p>
              <p className={styles.journeyCount} aria-hidden="true">
                <span data-journey-count="">01</span> / 03
              </p>
            </div>

            <div className={styles.journeyTrack} aria-hidden="true">
              <span data-journey-progress="" />
            </div>

            <ol className={styles.journeyMarkers} aria-label="Journey stages">
              {aboutJourney.stages.map((stage, index) => (
                <li key={stage.name}>
                  <a
                    className={styles.journeyMarker}
                    href="#journey"
                    data-journey-marker=""
                    aria-current={index === 0 ? "step" : undefined}
                  >
                    <span className={styles.markerIndex}>{`0${index + 1}`}</span>
                    <span className={styles.markerName}>{stage.name}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.journeyPanels} data-journey-panels="">
            {aboutJourney.stages.map((stage, index) => (
              <article
                className={styles.journeyPanel}
                data-journey-panel=""
                data-stage-index={index}
                key={stage.name}
              >
                <p className={styles.stageNote}>{`STAGE 0${index + 1} — ${stage.note}`}</p>
                <h3 className={styles.stageTitle}>{stage.name}</h3>
                <p className={styles.stageSupport}>{stage.support}</p>
                <StageGlyph index={index} />
              </article>
            ))}
          </div>
        </div>

        <div className={styles.journeyStory} data-about-reveal="">
          {aboutJourney.paragraphs.slice(1).map((paragraph) => (
            <p className={styles.journeyParagraph} key={paragraph}>
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
