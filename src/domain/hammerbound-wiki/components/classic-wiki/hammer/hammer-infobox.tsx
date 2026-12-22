import type { WikiPage } from "../../../catalog.types";
import { formatWikiFact, getWikiSection } from "../../../lib/catalog";
import { WikiSprite } from "../catalog-item";
import { CurrencyAmount } from "../currency-amount";

export function HammerInfobox({ page, hammer, unlock }: { page: WikiPage; hammer: NonNullable<WikiPage["hammer"]>; unlock: WikiPage }) {
	const upgrade = unlock.upgrade;
	if (!upgrade) throw new Error(`Missing hammer unlock data: ${unlock.id}`);
	return <aside className="classic-infobox game-card" aria-label={`${page.title} information`}>
		<h2>{page.title}</h2><div className="classic-catalog-image"><WikiSprite asset={page.icon} scale={3} /></div><p className="classic-flavour">{hammer.flavour}</p>
		<h3>Information</h3><dl>
			<div><dt>Type</dt><dd><a href="/wiki/hammerbound/hammers">Hammer</a></dd></div>
			<div><dt>Playstyle</dt><dd>{hammer.playstyle}</dd></div>
			<div><dt>Source</dt><dd><a href={unlock.href}>{getWikiSection(unlock.section)?.title}</a></dd></div>
			<div><dt>{hammer.startsAvailable ? "Node cost" : "Unlock cost"}</dt><dd><CurrencyAmount amount={upgrade.cost} currency={upgrade.currency} /></dd></div>
		</dl><h3>Mechanics</h3><dl>{hammer.stats.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{formatWikiFact(fact)}</dd></div>)}</dl>
	</aside>;
}
