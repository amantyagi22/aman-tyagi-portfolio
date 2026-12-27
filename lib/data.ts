/* Every fact on the site comes from public/Aman-Tyagi-Resume.pdf.
   The PDF is the source of truth: when it changes, change this file to match. */

export const links = {
  github: "https://github.com/amantyagi22",
  linkedin: "https://www.linkedin.com/in/aman-tyagi-700a06190/",
  x: "https://x.com/peacetyagi",
  site: "https://www.amantyagi.me",
  email: "amantyagi2k@gmail.com",
  play: "https://debugging-simulator.vercel.app",
  resume: "/Aman-Tyagi-Resume.pdf",
  code: "https://github.com/amantyagi22/debugging-simulator",
};

/* First role: 2022, exact month unknown. This is the latest month that gives
   "4+" today, so the count can run late but never early. */
const CAREER_START = new Date("2022-11-01");
export const years = () =>
  `${Math.floor((Date.now() - CAREER_START.getTime()) / (365.25 * 24 * 60 * 60 * 1000))}+`;

/* hue: the small square of colour beside each piece of work */
export const work: { name: string; about: string; hue: string; stat: string; href?: string }[] = [
  { name: "Launch-risk agent", about: "An AI agent that watches store openings across 280 brands, predicts delays and ranks what is blocking them.", hue: "#5b7cfa", stat: "2,500+ openings" },
  { name: "RAG assistant", about: "Answers from each brand's own documents, with sources, and never from anyone else's.", hue: "#2fa36b", stat: "69% to 83% relevant" },
  { name: "Chat migration", about: "A whole user base moved between chat providers in under 50 minutes, with zero downtime.", hue: "#e8833a", stat: "600,000+ users" },
  { name: "Leaderboard", about: "A ranking page that took 3 seconds to open now takes 200 milliseconds.", hue: "#d9a514", stat: "93% faster" },
  { name: "Integration framework", about: "Built from scratch to sync CRM, accounting and meeting data with outside tools.", hue: "#9b6bdf", stat: "5 live integrations" },
  { name: "AI Debugging Simulator", about: "Drops you into a realistic production incident, then scores your diagnosis out of 100.", hue: "#e0567a", stat: "Play it", href: links.play },
];

export const jobs = [
  {
    company: "Delightree",
    logo: "/logos/delightree.svg",
    role: "Senior Software Engineer",
    dates: "06.2025 - now",
    from: "2025-06",
    to: "",
    place: "Remote, Gurgaon",
    about: "Building the AI and platform layer of a product for franchise businesses, and owning releases across 5 repositories.",
    points: [
      "Built an AI launch-risk agent on LangGraph and AWS that monitors 2,500+ store openings across 280 brands",
      "Rebuilt the AI assistant as a RAG service, raising relevant answers from 69% to 83%, with citations and per-brand data isolation",
      "Shipped a unified work inbox: 9 modules behind one GraphQL query for web and mobile, with 54 end-to-end tests",
      "Built the integration framework from scratch and led the team that shipped 5 integrations, syncing 15,000+ records",
      "Designed the ticketing system from scratch: 17 GraphQL APIs, auto-routing and role-based access",
      "Reviewed and merged 75+ teammates' pull requests into production",
      "Built a sprint capacity planner on PostgreSQL that syncs Jira daily, so work is assigned by real capacity",
    ],
    tags: ["Python", "TypeScript", "LangGraph", "GraphQL", "AWS Bedrock", "Weaviate", "PostgreSQL"],
  },
  {
    company: "Playo",
    logo: "/logos/playo.png",
    role: "Software Engineer",
    dates: "09.2024 - 06.2025",
    from: "2024-09",
    to: "2025-06",
    place: "Bangalore, India",
    about: "Backend for a sports app with a large, active community.",
    points: [
      "Moved leaderboard ranking into a tiered Redis cache with MongoDB search indexes: 3 seconds down to 200 milliseconds",
      "Migrated 600,000+ users with their groups, chats and messages from CometChat to SendBird in under 50 minutes, with zero downtime",
    ],
    tags: ["Node.js", "Redis", "MongoDB", "SendBird"],
  },
  {
    company: "Teal India",
    logo: "/logos/teal-india.svg",
    role: "Software Engineer",
    dates: "02.2023 - 08.2024",
    from: "2023-02",
    to: "2024-08",
    place: "Bangalore, India",
    about: "Tools that speed up legal due-diligence reports for banks.",
    points: [
      "Cut report turnaround from 7 hours to 30 minutes with a tool that pre-fills each report from past ones, behind 150+ reports a day",
      "Replaced manual page refreshes with a live assignment dashboard on Socket.io, with updates in under a second",
    ],
    tags: ["Node.js", "MongoDB", "Socket.io"],
  },
];

export const skills = [
  { group: "AI and LLM", names: ["LLM agents", "RAG", "LangGraph", "LangChain", "MCP", "AWS Bedrock", "Vector search", "Embeddings", "Weaviate", "Langfuse"] },
  { group: "Backend", names: ["Node.js", "TypeScript", "Python", "Go", "C++", "Express.js", "FastAPI", "GraphQL", "REST", "SQL"] },
  { group: "Data and cloud", names: ["MongoDB", "PostgreSQL", "Redis", "AWS Lambda", "SQS", "EventBridge", "S3", "Docker", "Socket.io", "Bull queues", "GitHub Actions"] },
];
