import { getWikiPageById, searchWiki } from "../../lib/catalog";
import { FittedSprite } from "./catalog-item";
import { CatalogNavigation } from "./catalog-navigation";
import { WikiShell } from "./wiki-shell";

export function WikiSearch({ query }: { query: string }) {
	const results = searchWiki(query);
	return <WikiShell title="Search">
		{query.trim() ? <><p>{results.length} {results.length === 1 ? "result" : "results"} for “{query}”.</p><ol className="classic-search-results">{results.map((entry) => <li key={entry.id}><span className="classic-search-art"><FittedSprite asset={getWikiPageById(entry.id)?.icon ?? null} box={48} maxScale={8} /></span><div><h2><a href={entry.href}>{entry.title}</a></h2><small>{entry.section}</small>{entry.summary && <p>{entry.summary}</p>}</div></li>)}</ol></> : <p>Search for a hammer, metal, upgrade or achievement.</p>}
		<CatalogNavigation />
	</WikiShell>;
}
