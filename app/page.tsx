import { PageShell } from "@/components/Page";
import {
  Experience,
  Fast,
  Hero,
  Hood,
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
      <Hero />
      <Hood />
      <SelectedWork />
      <Fast />
      <Experience />
      <Incidents />
      <Stack />
    </PageShell>
  );
}
