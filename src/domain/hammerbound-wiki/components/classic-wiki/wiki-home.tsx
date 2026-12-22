import Image from "next/image";
import { getWikiPages, getWikiSections, wikiRoot } from "../../lib/catalog";
import { wikiDescription } from "../../lib/seo";
import { CatalogItem } from "./catalog-item";
import { CatalogNavigation } from "./catalog-navigation";
import { WikiShell } from "./wiki-shell";
import { WikiStructuredData } from "./wiki-structured-data";

export function WikiHome() {
	const sections = getWikiSections();
	return <WikiShell title="Hammerbound Wiki" heading={<span className="classic-home-heading"><Image src={`${wikiRoot}/assets/hammerbound_logo.png`} width={155} height={100} alt="Hammerbound" unoptimized />Wiki</span>} contents={sections.map((section) => ({ id: section.id, title: section.title }))}>
		<WikiStructuredData title="Hammerbound Wiki" description={wikiDescription} href={wikiRoot} />
		<p>Repair swords against the clock in a blacksmithing roguelite where each hammer has its own rules. Earn marbles from sword orders, cooking and blacksmashing, then buy upgrades between runs. Prestige for Voidstars to unlock permanent upgrades in the void skill tree.</p>
		<nav className="classic-toc" aria-label="Contents"><strong>Contents</strong><ol>{sections.map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ol></nav>
		{sections.map((section) => <section className="classic-section" id={section.id} key={section.id}><h2><a href={section.href}>{section.title}</a></h2><div className="classic-directory-items">{getWikiPages(section.id).map((page) => <CatalogItem entry={page} key={page.id} />)}</div></section>)}
		<CatalogNavigation />
	</WikiShell>;
}
