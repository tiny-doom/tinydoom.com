import type { ReactNode } from "react";
import { getWikiPages } from "../../lib/catalog";
import { CatalogItem } from "./catalog-item";

interface HammerMetalsProps {
	interactions?: Record<string, ReactNode>;
}

export function HammerMetals({ interactions = {} }: HammerMetalsProps) {
	return <section className="classic-section" id="metals"><h2>Sword metals</h2><p>Follow your hammer’s rules when repairing each metal.</p><table className="classic-table classic-metal-table"><thead><tr><th>Metal</th><th>Interaction</th></tr></thead><tbody>{getWikiPages("metals").map((metal) => <tr key={metal.id}><td><CatalogItem entry={metal} /></td><td>{interactions[metal.slug] ?? metal.summary}</td></tr>)}</tbody></table></section>;
}
