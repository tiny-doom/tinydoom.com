import type { WikiPage } from "../../catalog.types";
import { CatalogItem, FittedSprite } from "./catalog-item";

export function CatalogTable({ pages }: { pages: WikiPage[] }) {
	return <table className="classic-table classic-catalog-table"><tbody>{pages.map((page) => <tr key={page.id}><td className="classic-catalog-art"><a href={page.href} tabIndex={-1} aria-hidden="true"><FittedSprite asset={page.tile ?? page.icon} box={64} maxScale={3} /></a></td><td><CatalogItem entry={page} icon={false} />{page.status !== "available" && <small className="classic-status">{page.status === "planned" ? "Planned" : "Coming soon"}</small>}</td><td>{page.summary}</td></tr>)}</tbody></table>;
}
