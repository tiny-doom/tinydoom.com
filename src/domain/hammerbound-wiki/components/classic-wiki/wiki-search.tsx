import { searchWiki } from "../../lib/catalog";
import { CatalogNavigation } from "./catalog-navigation";
import { WikiShell } from "./wiki-shell";

export function WikiSearch({ query }: { query: string }) {
	const results = searchWiki(query);
	return <WikiShell title="Search">
		{query.trim() ? <><p>{results.length} {results.length === 1 ? "result" : "results"} for “{query}”.</p><ol className="classic-search-results">{results.map((entry) => <li key={entry.id}><h2><a href={entry.href}>{entry.title}</a></h2><small>{entry.section}</small>{entry.summary && <p>{entry.summary}</p>}</li>)}</ol></> : <p>Search for a hammer, metal, upgrade or achievement.</p>}
		<CatalogNavigation />
	</WikiShell>;
}
