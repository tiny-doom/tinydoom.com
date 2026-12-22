import type { ReactNode } from "react";
import { getWikiPages } from "../../lib/catalog";
import { CatalogItem } from "./catalog-item";

interface HammerMetalsProps {
	interactions?: Record<string, ReactNode>;
}

export function HammerMetals({ interactions = {} }: HammerMetalsProps) {
	return <section className="classic-section" id="metals"><h2>Sword metals</h2><p>Every metal has its own trick. Here’s how each one plays with this hammer.</p><table className="classic-table classic-metal-table"><thead><tr><th>Metal</th><th>With this hammer</th></tr></thead><tbody>{getWikiPages("metals").map((metal) => <tr key={metal.id}><td><CatalogItem entry={metal} /></td><td>{interactions[metal.slug] ?? metal.summary}</td></tr>)}</tbody></table></section>;
}
