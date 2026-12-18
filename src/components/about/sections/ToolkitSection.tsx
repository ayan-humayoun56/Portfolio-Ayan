import { aboutToolGroups } from "@/content/about";
import styles from "../about.module.css";

export function ToolkitSection() {
  return (
    <section
      id="toolkit"
      className={styles.section}
      data-theme="dark"
      data-pipeline="TOOLKIT"
      data-about-section=""
      aria-labelledby="toolkit-title"
    >
      <div className={styles.container}>
        <header className={styles.toolkitHead} data-about-reveal="">
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowLine} aria-hidden="true" />
              03 / THE TOOLKIT
            </p>
            <h2
              className={styles.sectionTitle}
              id="toolkit-title"
              data-about-split=""
            >
              The tools behind the work.
            </h2>
          </div>
          <p className={styles.toolkitSupport}>
            A collection of languages, frameworks and technologies I use to build software,
            develop AI applications and work across backend systems.
          </p>
        </header>

        <div className={styles.groups}>
          {aboutToolGroups.map((group) => (
            <div
              className={styles.group}
              key={group.title}
              data-about-reveal=""
              data-tool-group=""
            >
              <span className={styles.groupRule} data-group-rule="" aria-hidden="true" />
              <p className={styles.groupTitle}>{`GROUP ${group.index} — ${group.title}`}</p>
              <dl className={styles.toolList}>
                {group.tools.map((tool) => (
                  <div
                    className={styles.tool}
                    key={tool.name}
                    tabIndex={0}
                    data-cursor="link"
                    data-tool-item=""
                  >
                    <dt className={styles.toolName} data-tool-name="">
                      {tool.name}
                    </dt>
                    <dd className={styles.toolDescription} data-tool-description="">
                      {tool.description}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
