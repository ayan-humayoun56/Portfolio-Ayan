# Project: Ayan Humayoun — Engineering Portfolio

## 1. Project objective

Build a premium, award inspired personal portfolio for Ayan Humayoun, an AI Engineer and Software Engineer.

The website must communicate technical capability, engineering thinking, and professional credibility through an immersive, editorial, interactive experience.

This is not a generic developer portfolio template.

The visual quality should be comparable to carefully art directed creative developer portfolios featured on Awwwards.

The portfolio must be production ready, responsive, accessible, performant, and genuinely useful for professional job applications.

## 2. Creative direction

Design concept: THE ENGINEER'S NOTEBOOK.

Creative positioning: INTELLIGENCE, ENGINEERED.

Combine:
- Swiss editorial typography and layout.
- Cinematic art direction.
- Experimental technical visualization.
- Subtle architectural grids.
- Custom 3D computational structures.
- Purposeful scroll driven storytelling.

The result should feel sophisticated, precise, experimental, and distinctly human.

Do not copy existing portfolio designs, assets, or source code.

Reference inspiration:
- https://www.moncy.dev/
- https://www.aahil-khan.xyz/
- https://dennissnellenberg.com/
- https://github.com/MoncyDev/Portfolio-Website

Use these as visual and structural references only.

## 3. Design system

Colors:
- Carbon: #111110
- Ink: #242321
- Paper: #EAE7DF
- Chalk: #F5F2EA
- Stone: #C9C4B9
- Oxide: #B65B38

No gradients.

No purple, blue, cyan, or green.

No neon effects.

No glassmorphism.

No generic AI illustrations.

No decorative floating blobs.

Typography:
- Space Grotesk for display typography.
- Inter for body text.
- IBM Plex Mono for technical labels.

Use fluid responsive typography, consistent spacing, asymmetrical grids, and fine architectural alignment lines.

## 4. Technical stack

- Next.js App Router.
- React.
- TypeScript with strict mode.
- Tailwind CSS.
- GSAP.
- GSAP ScrollTrigger.
- @gsap/react.
- Lenis.
- Motion for React.
- Three.js.
- React Three Fiber.
- Drei.
- Lucide React.

Use compatible stable releases and commit the package lockfile.

## 5. Animation responsibilities

GSAP:
- Scroll based timelines.
- ScrollTrigger.
- Pinned sections.
- Split text reveals.
- Mask reveals.
- Hero choreography.
- Scroll driven camera movement.

Motion:
- Small component transitions.
- Navigation interactions.
- UI state transitions.

CSS:
- Basic hover and focus states.

Three.js:
- 3D rendering.
- Computational architecture.
- Object interaction.
- Particle movement.

Do not let multiple animation systems control the same property on the same element.

Synchronize Lenis and ScrollTrigger correctly.

Implement animation cleanup on component unmount.

Respect prefers-reduced-motion.

## 6. Homepage structure

Implement the following nine chapters:

01. Hero: "I build systems that make intelligence useful."

02. Point of view: Engineering philosophy and approach.

03. Inside intelligence: Interactive transformer inspired architecture explorer.

04. Selected work: Three editorial project showcases.

05. Inside the engineering: Technical case studies and architecture diagrams.

06. Engineering toolkit: Languages, AI, backend, databases, and infrastructure.

07. About: Personal introduction, education, and professional experience.

08. Current explorations: AI systems, evaluation, security, and experiments.

09. Contact: Email, resume, LinkedIn, GitHub, and X.

Alternate warm light and dark backgrounds throughout the experience.

Do not make every section look like the same card layout.

## 7. Hero requirements

Build a custom interactive 3D computational architecture.

It should contain:
- A central computational core.
- Multiple geometric processing layers.
- Connected structural elements.
- Moving data particles.
- Controlled lighting and realistic shadows.
- Subtle pointer responsive interaction.
- Scroll driven camera movement.

The hero headline must remain readable and dominant.

The 3D scene is an artistic architectural representation, not an actual running LLM.

Implement lazy loading and a static fallback.

## 8. Project content

Featured projects:

DocMind AI:
A PDF document question answering application using retrieval augmented generation.

SprintZero:
An agentic project kickoff workflow built for Google's All Things Agentic Hackathon. Clearly distinguish Ayan's frontend, OAuth, and project configuration contributions from his teammate's agent pipeline and integrations work.

AI Security Exploration:
A potential future showcase for LLM assisted vulnerability detection. Only publish as a completed project after implementation and reproducible evaluation.

Never invent technologies, project capabilities, performance statistics, users, results, awards, or experience.

Every project must have:
- Problem.
- Solution.
- Architecture.
- Technology decisions.
- Personal contribution.
- Implementation details.
- Testing and evaluation.
- Limitations.
- Source code or demo link, when available.

## 9. Professional positioning

Primary identity: AI Engineer.

Secondary identity: Software Engineer.

Skills to present:
- C++.
- Python.
- LangChain.
- LangGraph.
- FastAPI.
- PostgreSQL.
- AWS.
- Linux.
- Docker.
- RAG.
- Evals.
- GitHub.

Do not use fake skill percentages.

Do not mention undisclosed personal ambitions.

Do not invent job titles, credentials, or professional experience.

## 10. Content writing requirements

Writing must sound natural, specific, confident, and technically credible.

Avoid:
- Generic AI marketing language.
- Repetitive phrases.
- Excessive hype.
- Fake claims.
- Buzzword stuffing.
- Unnecessary hyphens.
- Artificially inflated descriptions.

Write concise copy that explains actual engineering work.

## 11. Performance and accessibility

- Use Server Components by default.
- Use Client Components only where interaction requires them.
- Lazy load Three.js.
- Optimize images and models.
- Use compressed GLB assets.
- Avoid unnecessary React renders.
- Provide WebGL fallback.
- Provide reduced motion mode.
- Ensure keyboard navigation.
- Maintain semantic HTML.
- Ensure accessible color contrast.
- Test mobile touch interactions.
- Avoid unnecessary external dependencies.

The initial page must be useful even if WebGL is unavailable.

## 12. Engineering architecture

Keep separate modules for:
- Sections.
- Navigation.
- Projects.
- 3D components.
- Animation utilities.
- Providers.
- Content data.
- Shared UI.

Do not create unnecessary backend infrastructure.

Use typed project data and reusable case study components.

## 13. Development rules

Build incrementally.

Do not attempt to implement the entire website in a single operation.

Before each milestone:
1. Inspect the existing repository.
2. Identify the implementation scope.
3. Explain the components and files to be changed.
4. Implement only the approved milestone.
5. Run TypeScript and lint checks.
6. Run a production build when appropriate.
7. Report what was implemented and what remains.
8. Do not proceed to the next milestone until the current one is reviewed.

Never replace a custom approved design with a generic template.

## 14. Definition of done

The portfolio is complete only when:
- All nine chapters work.
- All featured projects have accurate content.
- Case study routes work.
- 3D interactions work.
- Scroll animations work.
- Mobile layouts work.
- Reduced motion works.
- Resume and social links work.
- Accessibility checks have been completed.
- Production build passes.
- Deployment has been verified.

The ultimate goal is to create a website that demonstrates the engineering ability of its owner through the quality of the experience itself.

## 15. Local commands and verification

Package manager: pnpm. Commit the lockfile.

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm lint
pnpm build
pnpm start
```

Run typecheck, lint, and a production build before reporting any milestone. Never disable checks or suppress errors to obtain a passing result. Inspect rendered layout at 1440, 1024, 768, 390, and 360 pixels.

## 16. Foundation implementation notes

- Design tokens live in `src/app/globals.css`. Use the Tailwind theme tokens and CSS variables instead of hardcoded colors.
- Sections declare their theme with `data-theme="dark"` or `data-theme="light"`. Use `ThemeSection` for section shells and raised tones.
- Prefer Server Components. Client Components are limited to interactions that cannot be implemented natively, such as closing the mobile navigation after link activation.
- Navigation anchors are `#work`, `#about`, `#stack`, and `#contact`. The wordmark points to `#top`.
- The small accent text token `--accent-strong` exists because raw Oxide does not meet WCAG AA at technical label sizes on every approved surface. Keep exact Oxide for large accent marks and rules.
- The mobile navigation uses native `details` and `summary`, so it remains usable without JavaScript. JavaScript only adds closing behavior.
- Animation, smooth scroll, and 3D dependencies are intentionally absent until their approved milestone. Do not install them early.
- Milestone 01 content is a foundation. Do not treat placeholder chapter copy, project rows, or contact text as final content.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
