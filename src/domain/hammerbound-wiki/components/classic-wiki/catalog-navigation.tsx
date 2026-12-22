import { getWikiPages, getWikiSections, getWikiTopSections } from "../../lib/catalog";
import { CatalogItem } from "./catalog-item";

export function CatalogNavigation({ section }: { section?: string }) {
	return <nav className="classic-navbox" aria-label="Related wiki pages"><h2>At the forge</h2>{section && <div><h3>{getWikiSections().find((entry) => entry.id === section)?.title}</h3><div className="classic-navbox-items">{getWikiPages(section).map((page) => <CatalogItem entry={page} key={page.id} />)}</div></div>}{section !== "metals" && <div><h3>Sword metals</h3><div className="classic-navbox-items">{getWikiPages("metals").map((page) => <CatalogItem entry={page} key={page.id} />)}</div></div>}<div><h3>Browse</h3><div className="classic-navbox-more">{getWikiTopSections().map((entry) => <a href={entry.href} key={entry.id}>{entry.title}</a>)}</div></div></nav>;
}
