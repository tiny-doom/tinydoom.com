import type { WikiVariant } from "../../catalog.types";
import { getWikiPages, getWikiSections, wikiRoot } from "../../lib/catalog";
import { wikiDescription } from "../../lib/seo";
import { CatalogItem } from "./catalog-item";
import { CatalogNavigation } from "./catalog-navigation";
import { WikiShell } from "./wiki-shell";
import { WikiStructuredData } from "./wiki-structured-data";

export function WikiHome({ variant }: { variant: WikiVariant }) {
	const sections = getWikiSections();
	return <WikiShell title="Wiki" variant={variant} contents={sections.map((section) => ({ id: section.id, title: section.title }))}>
		<WikiStructuredData title="Hammerbound Wiki" description={wikiDescription} href={wikiRoot} />
		<p>Repair swords, build a streak and spend your earnings on the next upgrade.</p>
		<nav className="classic-toc" aria-label="Contents"><strong>Contents</strong><ol>{sections.map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ol></nav>
		{sections.map((section) => <section className="classic-section" id={section.id} key={section.id}><h2><a href={section.href}>{section.title}</a></h2><div className="classic-directory-items">{getWikiPages(section.id).map((page) => <CatalogItem entry={page} key={page.id} />)}</div></section>)}
		<CatalogNavigation />
	</WikiShell>;
}
