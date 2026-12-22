import type { WikiSection as Section } from "../../catalog.types";
import { getWikiPages } from "../../lib/catalog";
import { CatalogNavigation } from "./catalog-navigation";
import { CatalogTable } from "./catalog-table";
import { WikiShell } from "./wiki-shell";
import { WikiStructuredData } from "./wiki-structured-data";

export function WikiSection({ section }: { section: Section }) {
	return <WikiShell title={section.title} section={section}>
		<WikiStructuredData title={section.title} description={section.intro} href={section.href} />
		<p>{section.intro}</p>
		<CatalogTable pages={getWikiPages(section.id)} />
		<CatalogNavigation />
	</WikiShell>;
}
