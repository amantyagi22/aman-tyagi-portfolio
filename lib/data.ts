/* Every fact on the site, from Aman's resume (December 2026).
   Delightree work is under NDA: described generically, no internal names,
   customers or code. */

export const links = {
  github: "https://github.com/amantyagi22",
  linkedin: "https://www.linkedin.com/in/aman-tyagi-700a06190/",
  site: "https://www.amantyagi.me",
  email: "amantyagi2k@gmail.com",
  play: "https://debugging-simulator.vercel.app",
  code: "https://github.com/amantyagi22/debugging-simulator",
};

/* First role: 2022, exact month unknown. This is the latest month that gives
   "4+" today, so the count can run late but never early. */
const CAREER_START = new Date("2022-11-01");
export const years = () =>
  `${Math.floor((Date.now() - CAREER_START.getTime()) / (365.25 * 24 * 60 * 60 * 1000))}+`;

export type IconName = "pulse" | "doc" | "terminal" | "swap" | "bolt";

export const work: { name: string; about: string; icon: IconName; tile: string; href?: string; stat?: string }[] = [
  {
    name: "Launch-risk agent",
    about: "An AI agent that predicts which store openings will slip, and ranks what is blocking them.",
    icon: "pulse",
    tile: "linear-gradient(140deg,#8fd3ff,#3b82f6)",
    stat: "In beta",
  },
  {
    name: "RAG assistant",
    about: "Answers from each company's own documents, with sources, and never from anyone else's.",
    icon: "doc",
    tile: "linear-gradient(140deg,#a7e9a0,#22a55b)",
    stat: "In production",
  },
  {
    name: "AI Debugging Simulator",
    about: "Scores how you investigate a production incident, then an AI coach tells you what you missed.",
    icon: "terminal",
    tile: "linear-gradient(140deg,#3a3a3a,#111)",
    href: links.play,
  },
  {
    name: "Chat migration",
    about: "600,000+ users moved between chat providers in under 50 minutes, with zero downtime.",
    icon: "swap",
    tile: "linear-gradient(140deg,#ffc58a,#f97316)",
    stat: "600,000+ users",
  },
  {
    name: "Leaderboard",
    about: "A ranking page that took 4.5 seconds to open now takes 50 milliseconds.",
    icon: "bolt",
    tile: "linear-gradient(140deg,#ffe58a,#f5b301)",
    stat: "90x faster",
  },
];

export const jobs = [
  {
    company: "Delightree",
    role: "Senior Software Engineer",
    dates: "Jun 2025 - Now",
    about: "Building the AI and platform layer of a multi-tenant product for franchise businesses, and running releases across four repositories.",
    points: [
      "Took an AI launch-risk agent from my own proof of concept to beta, with 110+ tests",
      "Built a production RAG assistant with two layers of tenant isolation and cited answers",
      "Unified 9 kinds of work behind one GraphQL query for web and mobile, with 54 end-to-end tests",
      "Shipped an integration platform with 5 live integrations, where a new provider takes 4 files",
      "Hardened sign-in across 3 services and closed 3 more security gaps",
      "Reviewed and merged 50+ teammates' pull requests as release integrator",
    ],
    tags: ["Python", "TypeScript", "GraphQL", "MongoDB", "AWS Bedrock", "Weaviate", "BigQuery"],
  },
  {
    company: "Playo",
    role: "Software Engineer",
    dates: "Sep 2024 - Jun 2025",
    about: "Backend for a sports app with a large, active community.",
    points: [
      "Rebuilt the leaderboard on a tiered Redis cache: 4.5 seconds down to 50 milliseconds",
      "Moved search to MongoDB Atlas Search with distance queries: 4 seconds down to under 1",
      "Migrated 600,000+ users from CometChat to SendBird in under 50 minutes, with zero downtime",
    ],
    tags: ["Node.js", "Redis", "MongoDB", "SendBird"],
  },
  {
    company: "Teal India",
    role: "Software Engineer",
    dates: "Feb 2023 - Aug 2024",
    about: "Tools that turn piles of property documents into legal reports.",
    points: [
      "Built a document-extraction framework behind 350+ legal reports a day, cutting hours to minutes",
      "Shipped live analytics over Socket.io with updates in under a second",
    ],
    tags: ["Node.js", "MongoDB", "Socket.io"],
  },
];

export const skills = [
  { group: "AI", names: ["RAG", "AI agents", "Hybrid search", "LLM evaluation", "MCP", "AWS Bedrock", "LangGraph", "Langfuse"] },
  { group: "Backend", names: ["TypeScript", "Python", "Node.js", "GraphQL", "FastAPI", "REST", "React"] },
  { group: "Data and cloud", names: ["MongoDB", "Redis", "BigQuery", "Weaviate", "AWS Lambda", "SQS", "Docker", "GitHub Actions"] },
];
