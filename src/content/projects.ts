export type Project = {
  slug: string;
  index: string;
  title: string;
  kicker: string;
  summary: string;
  tags: string[];
  type: string;
  role: string;
  objective: string;
  stack: string[];
  status: string;
  flow: { title: string; sub: string }[];
  challenges: { title: string; text: string }[];
  links: { label: string; href: string; primary?: boolean }[];
  cover: string;
  year: string;
  context: string;
  stackLine: string;
  filter: "applications" | "machine-learning";
  modalColor: string;
};

export const projects: Project[] = [
  {
    slug: "docmind-ai",
    index: "01",
    title: "DocMind AI",
    kicker: "RAG PDF chatbot",
    summary: "Ask your PDF anything. Answers come from the document, not from guesswork.",
    tags: ["RAG", "Python", "Gemini"],
    type: "Course project · Artificial Intelligence (UBIT)",
    // TODO(Ayan): confirm whether this was a solo project.
    role: "Designed and built end to end",
    objective: "LLMs can sound confident and still be wrong. DocMind AI grounds each answer in the user's own PDF using retrieval-augmented generation, so responses come from the document itself.",
    // TODO(Ayan): the repository README at the supplied URL was not accessible to verify these details.
    stack: ["Python", "Streamlit", "Google Gemini", "Sentence Transformers", "FAISS", "PyMuPDF", "NumPy", "python-dotenv"],
    status: "Working prototype · open source",
    flow: [
      { title: "Upload PDF", sub: "Choose a text-based document." },
      { title: "Extract text", sub: "Read document text with PyMuPDF." },
      { title: "Clean and chunk", sub: "Split text into overlapping pieces." },
      { title: "Embed chunks", sub: "Create vectors with MiniLM." },
      { title: "Index", sub: "Store vectors in FAISS." },
      { title: "Retrieve", sub: "Find relevant passages for the question." },
      { title: "Build prompt", sub: "Pass retrieved text as context." },
      { title: "Generate answer", sub: "Ask Gemini using that context." },
    ],
    challenges: [
      { title: "Chunking decides quality", text: "Overlapping chunks preserve context around document boundaries." },
      { title: "Grounding, not guessing", text: "The answer prompt uses passages retrieved from the uploaded document." },
      { title: "Honest limits", text: "The described prototype handles text PDFs and one document per session." },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/ayan-humayoun56/docmind-ai", primary: true },
    ],
    cover: "/docmind_AI.png",
    year: "2026",
    context: "Course project",
    stackLine: "RAG · Python · Gemini",
    filter: "applications",
    modalColor: "#1A1A1C",
  },
  {
    slug: "sprintzero",
    index: "02",
    title: "SprintZero",
    kicker: "Agentic project kickoff",
    summary: "Drop in a project brief. An agent returns the plan, the meetings and the kickoff emails.",
    tags: ["Agents", "Google Cloud", "Hackathon"],
    type: "Google · All Things Agentic Hackathon",
    role: "Frontend, OAuth, and project configuration; a teammate built the agent pipeline and integrations.",
    objective: "SprintZero turns a project brief and team list into a work breakdown, dependency-aware syncs with agendas, and kickoff emails.",
    stack: ["Google ADK", "Gemini", "React", "Vite", "Tailwind CSS", "Node.js", "Express", "Google APIs", "Firestore", "Cloud Run"],
    status: "Submitted to the hackathon · live demo",
    flow: [
      { title: "Brief and team", sub: "Upload a PDF and add participants." },
      { title: "Plan", sub: "The planner produces tasks and dependencies." },
      { title: "Validate", sub: "Check the structured plan against its schema." },
      { title: "Schedule", sub: "Create dependency-aware syncs and agendas." },
      { title: "Share", sub: "Write the plan to Google Sheets and Calendar." },
      { title: "Notify", sub: "Send kickoff emails and stream run progress." },
    ],
    challenges: [
      { title: "Make the agent output usable", text: "I worked on the frontend and project configuration around the teammate-built pipeline." },
      { title: "Show work as it happens", text: "The interface consumes a streamed execution log while the pipeline runs." },
      { title: "Ship as a team", text: "We split frontend and OAuth work from the agent pipeline and Google API integrations." },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/ali-ishaq/sprint-zero", primary: true },
      { label: "Live demo", href: "https://sprintzero-405521331.asia-south1.run.app/" },
      { label: "Devpost", href: "https://devpost.com/software/sprint-zero" },
      // TODO(Ayan): verify that the demo video URL still works.
      { label: "Demo video", href: "https://youtu.be/i08lSN-7CpY" },
    ],
    cover: "/sprint_zero.png",
    year: "2026",
    context: "Hackathon",
    stackLine: "Agents · Google Cloud",
    filter: "applications",
    modalColor: "#26262A",
  },
  {
    slug: "colony-one",
    index: "03",
    title: "Colony: One",
    kicker: "Neural network for a game contest",
    summary: "A small CNN trained to play a board game, then shipped as one ONNX file.",
    tags: ["PyTorch", "MCTS", "ONNX"],
    // TODO(Ayan): confirm the contest name and track from the project README.
    type: "Cloudflight Coding Contest · AI & Data Science track",
    // TODO(Ayan): confirm solo contribution and rewrite the draft challenge details in your own words.
    role: "Solo build and training",
    objective: "Train a policy-value model for Colony: One and submit it as one ONNX file. The tournament uses the model's move probabilities and position value inside Monte Carlo Tree Search.",
    // TODO(Ayan): the repository README at the supplied URL was not accessible to verify these details.
    stack: ["Python", "PyTorch", "NumPy", "ONNX", "ONNX Runtime", "MCTS"],
    status: "Contest closed · code public",
    flow: [
      { title: "Game environment", sub: "Represent the board and legal moves." },
      { title: "Greedy-player data", sub: "Generate initial training examples." },
      { title: "Supervised training", sub: "Train the policy-value model." },
      { title: "Guided self-play", sub: "Use MCTS to explore positions." },
      { title: "Evaluate", sub: "Compare play against the greedy baseline." },
      { title: "Export", sub: "Package the model as ONNX." },
      { title: "Validate", sub: "Check the submission file format." },
    ],
    challenges: [
      { title: "Starting from zero", text: "TODO(Ayan): confirm and rewrite this personal learning account." },
      { title: "Teaching it to play", text: "The supplied project notes describe greedy-player data and MCTS-guided self-play." },
      { title: "Fitting the contract", text: "The supplied notes describe a single ONNX submission with a dynamic batch." },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/ayan-humayoun56/colony-one-neural-network", primary: true },
    ],
    cover: "/colony_one.png",
    year: "2026",
    context: "Coding contest",
    stackLine: "PyTorch · MCTS · ONNX",
    filter: "machine-learning",
    modalColor: "#333338",
  },
];

// AI Security Exploration remains a future idea; it is not a completed project or a selected-work row.
