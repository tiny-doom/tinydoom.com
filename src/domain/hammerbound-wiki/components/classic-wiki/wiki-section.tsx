import type { WikiSection as Section, WikiVariant } from "../../catalog.types";
import { getWikiPages } from "../../lib/catalog";
import { CatalogNavigation } from "./catalog-navigation";
import { CatalogTable } from "./catalog-table";
import { WikiShell } from "./wiki-shell";
import { WikiStructuredData } from "./wiki-structured-data";

export function WikiSection({ section, variant }: { section: Section; variant: WikiVariant }) {
	return <WikiShell title={section.title} section={section} variant={variant}>
		<WikiStructuredData title={section.title} description={`${section.title} in Hammerbound.`} href={section.href} />
		<CatalogTable pages={getWikiPages(section.id)} />
		<CatalogNavigation />
	</WikiShell>;
}
