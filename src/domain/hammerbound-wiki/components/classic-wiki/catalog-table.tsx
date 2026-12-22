import type { WikiPage } from "../../catalog.types";
import { formatWikiValue } from "../../lib/catalog";
import { CatalogItem } from "./catalog-item";

export function CatalogTable({ pages }: { pages: WikiPage[] }) {
	return <table className="classic-table classic-catalog-table"><thead><tr><th>Page</th><th>Details</th></tr></thead><tbody>{pages.map((page) => <tr key={page.id}><td><CatalogItem entry={page} />{page.status !== "available" && <small className="classic-status">{page.status === "planned" ? "Planned" : "Coming soon"}</small>}</td><td>{page.summary || page.facts.slice(0, 2).map((fact) => `${fact.label}: ${formatWikiValue(fact.value)}${fact.unit ? ` ${fact.unit}` : ""}`).join(" · ")}</td></tr>)}</tbody></table>;
}
