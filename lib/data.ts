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

export interface Issue {
  no: number;
  company: string;
  role: string;
  dates: string;
  line: string;
  feats: { what: string; result: string }[];
}

export const issues: Issue[] = [
  {
    no: 3,
    company: "Delightree",
    role: "Senior Software Engineer",
    dates: "Jun 2025 to now",
    line: "Many tenants. One web.",
    feats: [
      { what: "One list of everything assigned to you", result: "One query over 9 kinds of work, on web and mobile. 54 end-to-end tests." },
      { what: "Integration platform", result: "5 live integrations. A new one takes 4 files, and the whole team builds them this way." },
      { what: "Metrics for every tenant", result: "7+ kinds of metrics. One tenant's failure never blocks another's." },
      { what: "Support ticketing, from nothing", result: "17 GraphQL APIs that route tickets and notify the right people." },
      { what: "Sprint capacity planner", result: "An internal app live across the company, with 210 tests." },
      { what: "Sign-in hardening", result: "Lockouts, single-use codes and clean logs across 3 services." },
      { what: "Release integrator", result: "Reviewed and merged 50+ teammates' pull requests across 4 repositories." },
    ],
  },
  {
    no: 2,
    company: "Playo",
    role: "Software Engineer",
    dates: "Sep 2024 to Jun 2025",
    line: "Faster than a page load.",
    feats: [
      { what: "The leaderboard", result: "4.5 seconds to 50 milliseconds. That was the chase." },
      { what: "The chat migration", result: "600,000+ users, zero downtime. That was the train." },
      { what: "Search near you", result: "4 seconds to under 1, by text and by distance together." },
    ],
  },
  {
    no: 1,
    company: "Teal India",
    role: "Software Engineer",
    dates: "Feb 2023 to Aug 2024",
    line: "The case of the endless paperwork.",
    feats: [
      { what: "Documents that read themselves", result: "350+ legal reports a day. Hours of work down to minutes." },
      { what: "Live dashboards", result: "Updates in under a second, across many servers." },
    ],
  },
];

export type Power = "Languages" | "Backend" | "AI" | "Data" | "Cloud";

export const powers: { group: Power; names: string[] }[] = [
  { group: "Languages", names: ["TypeScript", "Python", "JavaScript"] },
  { group: "Backend", names: ["Node.js", "GraphQL", "FastAPI", "Express", "REST", "Zod", "React"] },
  { group: "AI", names: ["RAG", "AI agents", "Vector search", "LLM evals", "MCP", "Bedrock", "LangChain", "LangGraph", "Langfuse"] },
  { group: "Data", names: ["MongoDB", "Redis", "BigQuery", "Weaviate", "DynamoDB"] },
  { group: "Cloud", names: ["AWS Lambda", "SQS", "EventBridge", "Docker", "GitHub Actions"] },
];
