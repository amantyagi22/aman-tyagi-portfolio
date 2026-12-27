import { PageShell } from "@/components/Page";
import { SectionNav } from "@/components/Chrome";
import {
  Career,
  Fast,
  Hero,
  Incidents,
  SelectedWork,
  Stack,
} from "@/components/Sections";
import { jsonLd, personJsonLd } from "@/lib/seo";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(personJsonLd) }}
      />
      <SectionNav />
      <Hero />
      <SelectedWork />
      <Fast />
      <Career />
      <Incidents />
      <Stack />
    </PageShell>
  );
}
