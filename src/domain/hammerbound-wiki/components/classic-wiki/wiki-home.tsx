import { getWikiPages, getWikiSections, wikiRoot } from "../../lib/catalog";
import { wikiDescription } from "../../lib/seo";
import { CatalogItem, NavIcon } from "./catalog-item";
import { CatalogNavigation } from "./catalog-navigation";
import { WikiShell } from "./wiki-shell";
import { WikiStructuredData } from "./wiki-structured-data";

export function WikiHome() {
	const sections = getWikiSections();
	return <WikiShell title="Welcome to the wiki" contents={sections.map((section) => ({ id: section.id, title: section.title }))}>
		<WikiStructuredData title="Hammerbound Wiki" description={wikiDescription} href={wikiRoot} />
		<p>Fix swords against the clock, cook the odd steak and smash whatever lands on your anvil. Every hammer plays differently. Spend your marbles on upgrades between runs, then prestige for Voidstars and upgrades that last forever.</p>
		<nav className="classic-toc" aria-label="Contents"><strong>Contents</strong><ol>{sections.map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ol></nav>
		{sections.map((section) => <section className="classic-section" id={section.id} key={section.id}><h2 className="classic-home-section"><NavIcon asset={section.icon} /><a href={section.href}>{section.title}</a></h2><p>{section.intro}</p><div className="classic-directory-items">{getWikiPages(section.id).map((page) => <CatalogItem entry={page} key={page.id} />)}</div></section>)}
		<CatalogNavigation />
	</WikiShell>;
}
