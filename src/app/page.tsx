// PROTOTYPE (branch helm-blueprint): the Builder's Helm home page. The island and the dive are still in
// src/components, unused here; master keeps them live.
import { AboutPlate, PartsList, ServicesPlate, WorkSection } from "@/components/helm/HelmSections";
import { HelmHome } from "@/components/helm/HelmHome";
import { experience } from "@/content/personal";
import { SITE_URL, site } from "@/content/site";

// Only what the site already shows: no phone, no address, no profile the site doesn't link to.
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  description: site.identity,
  url: SITE_URL,
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
      />
      <HelmHome roles={experience} work={<WorkSection />} skills={<PartsList />} about={<AboutPlate />} services={<ServicesPlate />} />
    </>
  );
}
