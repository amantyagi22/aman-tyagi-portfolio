/* Every fact on the site, from Aman's resume (December 2026).
   Delightree work is under NDA: described generically, no internal names,
   customers or code. */

export const links = {
  github: "https://github.com/amantyagi22",
  linkedin: "https://www.linkedin.com/in/aman-tyagi-700a06190/",
  x: "https://x.com/peacetyagi",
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

/* hue: the small square of colour beside each piece of work */
export const work: { name: string; about: string; hue: string; stat: string; href?: string }[] = [
  { name: "Launch-risk agent", about: "An AI agent that predicts which store openings will slip, and ranks what is blocking them.", hue: "#5b7cfa", stat: "110+ tests, in beta" },
  { name: "RAG assistant", about: "Answers from each company's own documents, with sources, and never from anyone else's.", hue: "#2fa36b", stat: "In production" },
  { name: "Chat migration", about: "A whole user base moved between chat providers in under 50 minutes, with zero downtime.", hue: "#e8833a", stat: "600,000+ users" },
  { name: "Leaderboard", about: "A ranking page that took 4.5 seconds to open now takes 50 milliseconds.", hue: "#d9a514", stat: "90x faster" },
  { name: "Integration platform", about: "One shape for every outside tool, so adding a new provider takes four files.", hue: "#9b6bdf", stat: "5 live integrations" },
  { name: "AI Debugging Simulator", about: "Scores how you investigate a production incident, then an AI coach tells you what you missed.", hue: "#e0567a", stat: "Play it", href: links.play },
];

/* Before and after, in milliseconds, so the bars can be drawn to scale */
export const figures = [
  { name: "Leaderboard load time", before: 4500, after: 50, was: "4.5 s", now: "50 ms", gain: "90x faster" },
  { name: "Search response", before: 4000, after: 1000, was: "4 s", now: "under 1 s", gain: "over 4x faster" },
];

export const numbers = [
  ["Users migrated with zero downtime", "600,000+"],
  ["Legal reports generated a day", "350+"],
  ["Teammates' pull requests reviewed", "50+"],
];

export const jobs = [
  {
    company: "Delightree",
    role: "Senior Software Engineer",
    dates: "06.2025 - now",
    from: "2025-06",
    to: "",
    place: "Bangalore, India",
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
    dates: "09.2024 - 06.2025",
    from: "2024-09",
    to: "2025-06",
    place: "Bangalore, India",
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
    dates: "02.2023 - 08.2024",
    from: "2023-02",
    to: "2024-08",
    place: "Bangalore, India",
    about: "Tools that turn piles of property documents into legal reports.",
    points: [
      "Built a document-extraction framework behind 350+ legal reports a day, cutting hours to minutes",
      "Shipped live analytics over Socket.io with updates in under a second",
    ],
    tags: ["Node.js", "MongoDB", "Socket.io"],
  },
];

export const skills = [
  { group: "AI and LLM", names: ["RAG", "AI agents", "Hybrid search", "LLM evaluation", "MCP", "AWS Bedrock", "LangGraph", "Langfuse"] },
  { group: "Backend", names: ["TypeScript", "Python", "Node.js", "GraphQL", "FastAPI", "REST", "React"] },
  { group: "Data and cloud", names: ["MongoDB", "Redis", "BigQuery", "Weaviate", "AWS Lambda", "SQS", "Docker", "GitHub Actions"] },
];
