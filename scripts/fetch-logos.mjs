#!/usr/bin/env node
/**
 * Fetches the official technology marks used by the Home tech-stack section.
 *
 * Usage: node scripts/fetch-logos.mjs
 *
 * Sources are tried in order: Devicon (MIT) `-original.svg` files first, then
 * Simple Icons (CC0) files. Only responses that are HTTP 200 and begin with
 * "<svg" are written to public/logos/<id>.svg.
 *
 * No dependencies. Requires Node 18+ (global fetch).
 */

import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const SIMPLE_ICONS_VERSION = "15.0.0";

const devicon = (name) =>
  `https://raw.githubusercontent.com/devicons/devicon/master/icons/${name}/${name}-original.svg`;
const simple = (slug) =>
  `https://cdn.jsdelivr.net/npm/simple-icons@${SIMPLE_ICONS_VERSION}/icons/${slug}.svg`;

/**
 * Candidate URLs per logo id. The first URL that resolves to a valid SVG wins.
 * `langchain` and `langgraph` do not exist in Devicon, so they use Simple Icons.
 * `amazonwebservices` has no Simple Icons slug, so AWS uses Devicon.
 */
const logoSources = {
  python: [devicon("python"), simple("python")],
  cpp: [devicon("cplusplus"), simple("cplusplus")],
  langchain: [simple("langchain")],
  langgraph: [simple("langgraph")],
  fastapi: [devicon("fastapi"), simple("fastapi")],
  postgresql: [devicon("postgresql"), simple("postgresql")],
  docker: [devicon("docker"), simple("docker")],
  aws: [devicon("amazonwebservices"), simple("amazonwebservices")],
  linux: [devicon("linux"), simple("linux")],
  github: [simple("github"), devicon("github")],
};

const scriptDir = dirname(fileURLToPath(import.meta.url));
const outputDir = join(scriptDir, "..", "public", "logos");

async function fetchSvg(url) {
  const response = await fetch(url, { redirect: "follow" });
  if (!response.ok) return null;
  const text = await response.text();
  if (!text.trimStart().startsWith("<svg")) return null;
  return `${text.trimStart()}\n`;
}

async function main() {
  await mkdir(outputDir, { recursive: true });

  const results = [];

  for (const [id, urls] of Object.entries(logoSources)) {
    let written = false;
    let source = "—";

    for (const url of urls) {
      let svg = null;
      try {
        svg = await fetchSvg(url);
      } catch {
        svg = null;
      }

      if (!svg) continue;

      await writeFile(join(outputDir, `${id}.svg`), svg, "utf8");
      written = true;
      source = url;
      break;
    }

    results.push({
      id,
      status: written ? "OK" : "FAILED",
      source: written ? source : "no valid SVG URL",
    });
  }

  console.table(results);

  const failed = results.filter((result) => result.status === "FAILED");
  if (failed.length > 0) {
    console.error(
      `\n${failed.length} logo(s) could not be fetched. Re-run with network access.`,
    );
    process.exitCode = 1;
  } else {
    console.log("\nAll logos fetched from official sources.");
  }
}

await main();
