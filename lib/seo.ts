import { links, skills } from "@/lib/data";

/* schema.org Person, for search engines and AI answer engines */
export const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Aman Tyagi",
  url: links.site,
  jobTitle: "Senior Software Engineer",
  description: "AI and backend engineer building production RAG, LLM agents and multi-tenant backends.",
  worksFor: { "@type": "Organization", name: "Delightree" },
  address: { "@type": "PostalAddress", addressCountry: "IN" },
  email: `mailto:${links.email}`,
  sameAs: [links.github, links.linkedin, links.x],
  knowsAbout: skills.flatMap((s) => s.names),
};

/** JSON for a <script> tag: `<` escaped so content can never close the tag */
export const jsonLd = (data: object) =>
  JSON.stringify(data).replace(/</g, "\\u003c");
