import type { WikiPage } from "../../../catalog.types";
import { getWikiPageById, getWikiSection } from "../../../lib/catalog";
import { CatalogItem } from "../catalog-item";
import { CurrencyAmount } from "../currency-amount";

export function HammerUpgrades({ page, hammer }: { page: WikiPage; hammer: NonNullable<WikiPage["hammer"]> }) {
	const upgrades = hammer.upgradeIds.map(getWikiPageById).filter((entry): entry is WikiPage => entry !== undefined);
	const primary = getWikiPageById(hammer.primaryUpgradeId);
	const primaryEffect = hammer.startsAvailable ? "Starting hammer." : `Unlocks ${page.title}.`;
	return <section className="classic-section" id="upgrades"><h2>Unlocking and upgrades</h2>
		{hammer.startsAvailable && <p>{page.title} is available at the start. Its skill-tree purchase also contributes to the amplified version.</p>}
		<table className="classic-table classic-upgrade-table"><thead><tr><th>Skill-tree node</th><th>Effect and prerequisites</th><th>Cost</th></tr></thead><tbody>{upgrades.map((entry) => entry.upgrade && <tr key={entry.id}><td><CatalogItem entry={entry} /><small className="classic-status">{getWikiSection(entry.section)?.title}</small></td><td>{entry.id === hammer.primaryUpgradeId ? primaryEffect : entry.summary}{entry.relations.filter((relation) => relation.kind === "requires" || relation.kind === "alternative").map((relation) => { const target = getWikiPageById(relation.id); return target && <p className="classic-upgrade-prerequisite" key={`${relation.kind}-${relation.id}`}>{relation.kind === "alternative" ? "Alternatively: " : "Requires: "}<CatalogItem entry={target} /></p>; })}</td><td><CurrencyAmount amount={entry.upgrade.cost} currency={entry.upgrade.currency} /></td></tr>)}</tbody></table>
		{hammer.amplifyIds.length > 0 && <><h3>{page.title}+</h3><p>Amplification requires all of these purchases: {hammer.amplifyIds.map((id, index) => { const target = getWikiPageById(id); return target && <span key={id}>{index > 0 && ", "}<a href={target.href}>{target.title}</a></span>; })}.</p>{primary?.upgrade?.amplifiedDescription && <p>{primary.upgrade.amplifiedDescription}</p>}</>}
	</section>;
}
