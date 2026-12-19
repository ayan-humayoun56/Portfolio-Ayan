export const aboutIntro = {
  eyebrow: "01 / ABOUT",
  headline: ["Building intelligent software", "for the real world."],
  paragraphs: [
    "I'm Ayan Humayoun, a Computer Science student and AI Engineer based in Karachi, Pakistan.",
    "I work across artificial intelligence and software engineering, building intelligent applications and the systems that make them useful in the real world.",
    "I'm particularly interested in large language models, backend engineering, retrieval systems and the architecture behind reliable software.",
  ],
  closing: "Always learning. Always building.",
  visualCaption: "Ayan Humayoun / Karachi, Pakistan",
} as const;

export const aboutJourney = {
  eyebrow: "02 / THE JOURNEY",
  headline: "One curiosity. Three directions.",
  paragraphs: [],
  stages: [
    {
      name: "Computer Science",
      support:
        "Studying Computer Science at the University of Karachi gave me the foundation to understand programming, algorithms and the principles behind the software we use.",
    },
    {
      name: "Software Engineering",
      support:
        "My interest gradually moved beyond writing code toward designing and building complete applications. Backend systems, APIs, databases and software architecture became an important part of how I approach engineering.",
    },
    {
      name: "Artificial Intelligence",
      support:
        "Artificial intelligence introduced a new dimension to that interest. I became fascinated by language models, retrieval systems and the engineering required to turn intelligent capabilities into useful applications.",
    },
  ],
} as const;

export type AboutTool = {
  name: string;
  description: string;
};

export type AboutToolGroup = {
  index: string;
  title: string;
  tools: readonly AboutTool[];
};

export const aboutToolGroups: readonly AboutToolGroup[] = [
  {
    index: "01",
    title: "Languages",
    tools: [
      {
        name: "C++",
        description: "Systems programming and algorithmic problem solving.",
      },
      {
        name: "Python",
        description: "AI applications, services and data workflows.",
      },
    ],
  },
  {
    index: "02",
    title: "AI Engineering",
    tools: [
      {
        name: "LangChain",
        description: "Composing LLM applications with models and tools.",
      },
      {
        name: "LangGraph",
        description: "Building stateful workflows across multiple steps.",
      },
      {
        name: "Retrieval-Augmented Generation",
        description: "Grounding answers in retrieved documents and data.",
      },
      {
        name: "RAG Evaluation",
        description: "Measuring answer quality and failure cases.",
      },
    ],
  },
  {
    index: "03",
    title: "Backend Engineering",
    tools: [
      {
        name: "FastAPI",
        description: "Building APIs for Python applications.",
      },
      {
        name: "PostgreSQL",
        description: "Relational data design and storage.",
      },
    ],
  },
  {
    index: "04",
    title: "Infrastructure",
    tools: [
      {
        name: "Docker",
        description: "Packaging applications and their runtime environments.",
      },
      {
        name: "AWS",
        description: "Deploying services on cloud infrastructure.",
      },
      {
        name: "Linux",
        description: "Working with server environments and development tooling.",
      },
      {
        name: "Git",
        description: "Tracking changes and collaborating on code.",
      },
      {
        name: "GitHub",
        description: "Hosting repositories, reviews and project workflows.",
      },
    ],
  },
];
