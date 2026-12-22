import type { WikiPage } from "../../../catalog.types";
import { getWikiPageById, getWikiSection } from "../../../lib/catalog";
import { CatalogItem } from "../catalog-item";
import { CurrencyAmount } from "../currency-amount";

function listTitles(pages: WikiPage[]) {
	const titles = pages.map((entry) => entry.title);
	return titles.length > 1 ? `${titles.slice(0, -1).join(", ")} and ${titles.at(-1)}` : titles[0];
}

export function HammerUpgrades({ page, hammer }: { page: WikiPage; hammer: NonNullable<WikiPage["hammer"]> }) {
	const upgrades = hammer.upgradeIds.map(getWikiPageById).filter((entry): entry is WikiPage => entry !== undefined);
	const amplified = getWikiPageById(hammer.primaryUpgradeId)?.upgrade?.amplifiedDescription;
	const effect = (entry: WikiPage) => {
		if (entry.id === hammer.primaryUpgradeId) return hammer.startsAvailable ? "Your starting hammer." : `Unlocks ${page.title}.`;
		const partners = hammer.amplifyIds.filter((id) => id !== entry.id).map(getWikiPageById).filter((other): other is WikiPage => other !== undefined);
		return <>{entry.summary}{amplified && hammer.amplifyIds.includes(entry.id) && <> Together with {listTitles(partners)}, it also makes {page.title} stronger: {amplified}</>}</>;
	};
	return <section className="classic-section" id="upgrades"><h2>Unlocking and upgrades</h2>
		<table className="classic-table classic-upgrade-table"><thead><tr><th>Upgrade</th><th>What it does</th><th>Cost</th></tr></thead><tbody>{upgrades.map((entry) => entry.upgrade && <tr key={entry.id}><td><CatalogItem entry={entry} /><small className="classic-status">{getWikiSection(entry.section)?.title}</small></td><td>{effect(entry)}</td><td><CurrencyAmount amount={entry.upgrade.cost} currency={entry.upgrade.currency} /></td></tr>)}</tbody></table>
	</section>;
}
