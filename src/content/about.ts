export const aboutIntro = {
  eyebrow: "01 / ABOUT",
  headline: ["Beyond", "the code."],
  paragraphs: [
    "I'm Ayan Humayoun, a Computer Science student and AI Engineer based in Karachi, Pakistan.",
    "I work across artificial intelligence and software engineering, with a particular interest in turning complex ideas into practical, reliable software.",
    "My focus is on building intelligent applications, working with large language models, designing backend systems and understanding the engineering decisions that make software dependable.",
    "I enjoy working across the entire process, from understanding a problem and designing its architecture to implementing, testing and refining the final system.",
  ],
  closing: "I care about building software that works beyond the demo.",
  visualCaption: "A model becomes useful inside the system built around it.",
} as const;

export const aboutJourney = {
  eyebrow: "02 / THE JOURNEY",
  headline: "It started with curiosity.",
  paragraphs: [
    "My journey into technology developed through an interest in understanding how things work and how problems can be solved through code.",
    "Studying Computer Science at the University of Karachi gave that curiosity a foundation. As I explored programming, algorithms and software development, I became increasingly interested in the systems behind the applications we use every day.",
    "Over time, my interests expanded toward artificial intelligence.",
    "I became fascinated not only by what language models could do, but by the engineering required to make them useful: connecting models to data, designing retrieval systems, building APIs and evaluating how reliably an application performs.",
    "That curiosity gradually brought together two areas I enjoy working in: software engineering and artificial intelligence.",
    "Today, I continue learning by building projects, experimenting with new approaches and strengthening my understanding of the systems behind the software.",
  ],
  stages: [
    {
      name: "Computer Science",
      note: "Programming, problem solving and understanding how software works.",
      support:
        "Studying Computer Science at the University of Karachi gave that curiosity a foundation.",
    },
    {
      name: "Software Engineering",
      note: "Designing, building and refining software as a complete system.",
      support:
        "I enjoy working across the entire process, from understanding a problem and designing its architecture to implementing, testing and refining the final system.",
    },
    {
      name: "AI Engineering",
      note: "Making language models useful through data, retrieval, APIs and evaluation.",
      support:
        "I became fascinated not only by what language models could do, but by the engineering required to make them useful.",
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
        description: "Programming for performance critical systems.",
      },
      {
        name: "Python",
        description: "Building AI applications, services and data workflows.",
      },
    ],
  },
  {
    index: "02",
    title: "AI Engineering",
    tools: [
      {
        name: "LangChain",
        description: "Composing LLM applications with prompts, models and tools.",
      },
      {
        name: "LangGraph",
        description: "Building stateful LLM workflows that run across multiple steps.",
      },
      {
        name: "Retrieval Augmented Generation",
        description: "Grounding answers in retrieved documents and data.",
      },
      {
        name: "LLM Evaluation",
        description: "Testing output quality, reliability and failure cases.",
      },
    ],
  },
  {
    index: "03",
    title: "Backend Engineering",
    tools: [
      {
        name: "FastAPI",
        description: "Developing APIs for Python applications.",
      },
      {
        name: "PostgreSQL",
        description: "Relational database design and data management.",
      },
    ],
  },
  {
    index: "04",
    title: "Infrastructure and Workflow",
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
