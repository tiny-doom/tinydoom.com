import type { ReactNode } from "react";
import { getWikiPages } from "../../lib/catalog";
import { CatalogItem } from "./catalog-item";

interface HammerMetalsProps {
	interactions?: Record<string, ReactNode>;
}

export function HammerMetals({ interactions = {} }: HammerMetalsProps) {
	const metals = getWikiPages("metals").filter((metal) => interactions[metal.slug]);
	if (!metals.length) return null;
	return <section className="classic-section" id="metals"><h2>Metals</h2><p>This hammer treats a few metals differently.</p><table className="classic-table classic-metal-table"><thead><tr><th>Metal</th><th>With this hammer</th></tr></thead><tbody>{metals.map((metal) => <tr key={metal.id}><td><CatalogItem entry={metal} /></td><td>{interactions[metal.slug]}</td></tr>)}</tbody></table></section>;
}
