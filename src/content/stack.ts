export type CategoryId =
  | "languages"
  | "ai-systems"
  | "backend"
  | "infrastructure"
  | "practice";

export type StackItem = {
  id: string;
  name: string;
  category: CategoryId;
  kind: "brand" | "concept";
  logo?: string;
};

export type StackCategory = {
  id: CategoryId;
  name: string;
  items: StackItem[];
};

export const stackCategories: StackCategory[] = [
  {
    id: "languages",
    name: "Languages",
    items: [
      {
        id: "python",
        name: "Python",
        category: "languages",
        kind: "brand",
        logo: "/logos/python.svg",
      },
      {
        id: "cpp",
        name: "C++",
        category: "languages",
        kind: "brand",
        logo: "/logos/cpp.svg",
      },
    ],
  },
  {
    id: "ai-systems",
    name: "AI systems",
    items: [
      {
        id: "langchain",
        name: "LangChain",
        category: "ai-systems",
        kind: "brand",
        logo: "/logos/langchain.svg",
      },
      {
        id: "langgraph",
        name: "LangGraph",
        category: "ai-systems",
        kind: "brand",
        logo: "/logos/langgraph.svg",
      },
      {
        id: "rag",
        name: "RAG",
        category: "ai-systems",
        kind: "concept",
      },
      {
        id: "evals",
        name: "Evals",
        category: "ai-systems",
        kind: "concept",
      },
    ],
  },
  {
    id: "backend",
    name: "Backend",
    items: [
      {
        id: "fastapi",
        name: "FastAPI",
        category: "backend",
        kind: "brand",
        logo: "/logos/fastapi.svg",
      },
      {
        id: "postgresql",
        name: "PostgreSQL",
        category: "backend",
        kind: "brand",
        logo: "/logos/postgresql.svg",
      },
      {
        id: "rest-apis",
        name: "REST APIs",
        category: "backend",
        kind: "concept",
      },
    ],
  },
  {
    id: "infrastructure",
    name: "Infrastructure",
    items: [
      {
        id: "docker",
        name: "Docker",
        category: "infrastructure",
        kind: "brand",
        logo: "/logos/docker.svg",
      },
      {
        id: "aws",
        name: "AWS",
        category: "infrastructure",
        kind: "brand",
        logo: "/logos/aws.svg",
      },
      {
        id: "linux",
        name: "Linux",
        category: "infrastructure",
        kind: "brand",
        logo: "/logos/linux.svg",
      },
    ],
  },
  {
    id: "practice",
    name: "Practice",
    items: [
      {
        id: "github",
        name: "GitHub",
        category: "practice",
        kind: "brand",
        logo: "/logos/github.svg",
      },
      {
        id: "security",
        name: "Security",
        category: "practice",
        kind: "concept",
      },
      {
        id: "testing",
        name: "Testing",
        category: "practice",
        kind: "concept",
      },
    ],
  },
];

export const stackItems: StackItem[] = stackCategories.flatMap(
  (category) => category.items,
);
