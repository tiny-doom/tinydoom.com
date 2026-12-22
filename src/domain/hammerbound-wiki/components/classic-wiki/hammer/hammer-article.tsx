import type { WikiPage } from "../../../catalog.types";
import { getWikiPageById, getWikiSection } from "../../../lib/catalog";
import { wikiPageDescription } from "../../../lib/seo";
import { CatalogItem } from "../catalog-item";
import { CatalogNavigation } from "../catalog-navigation";
import { CurrencyAmount } from "../currency-amount";
import { MechanicSections, MechanicSteps, MechanicVisual } from "../mechanic";
import { WikiShell } from "../wiki-shell";
import { WikiStructuredData } from "../wiki-structured-data";
import { HammerInfobox } from "./hammer-infobox";
import { HammerUpgrades } from "./hammer-upgrades";

export function HammerArticle({ page }: { page: WikiPage }) {
	const hammer = page.hammer;
	if (!hammer) throw new Error(`Missing hammer article data: ${page.id}`);
	const unlock = getWikiPageById(hammer.primaryUpgradeId);
	if (!unlock?.upgrade) throw new Error(`Missing hammer unlock: ${hammer.primaryUpgradeId}`);
	const achievements = hammer.achievementIds.map(getWikiPageById).filter((entry): entry is WikiPage => entry !== undefined);
	const contents = [
		{ id: "how-it-works", title: "How it works" },
		...(page.sections ?? []).map((section, index) => ({ id: `mechanic-${index + 1}`, title: section.title })),
		{ id: "upgrades", title: "Unlocking and upgrades" },
		...(achievements.length ? [{ id: "achievements", title: "Achievements" }] : []),
	];
	return <WikiShell title={page.title} section={getWikiSection("hammers")} contents={contents} hatnote={page.hatnote}>
		<WikiStructuredData title={page.title} description={wikiPageDescription(page)} href={page.href} article />
		<div className="classic-intro"><HammerInfobox page={page} hammer={hammer} unlock={unlock} /><div className="classic-lead"><p className="classic-hook">{page.summary}</p><MechanicVisual page={page} /><p>{hammer.startsAvailable ? "You have it from the start." : <>Unlock it in the <a href={unlock.href}>{getWikiSection(unlock.section)?.title.toLowerCase()}</a> for <CurrencyAmount amount={unlock.upgrade.cost} currency={unlock.upgrade.currency} />.</>}</p></div></div>
		<MechanicSteps page={page} />
		<MechanicSections page={page} />
		<HammerUpgrades page={page} hammer={hammer} />
		{achievements.length > 0 && <section className="classic-section" id="achievements"><h2>Achievements</h2><table className="classic-table"><thead><tr><th>Achievement</th><th>How to get it</th></tr></thead><tbody>{achievements.map((entry) => <tr key={entry.id}><td><CatalogItem entry={entry} /></td><td>{entry.summary}</td></tr>)}</tbody></table></section>}
		<CatalogNavigation section="hammers" />
	</WikiShell>;
}
