import type { WikiPage } from "../../../catalog.types";
import { formatWikiValue, getWikiPageById, getWikiSection } from "../../../lib/catalog";
import { wikiPageDescription } from "../../../lib/seo";
import { CatalogItem } from "../catalog-item";
import { CatalogNavigation } from "../catalog-navigation";
import { CurrencyAmount } from "../currency-amount";
import { HammerMetals } from "../hammer-metals";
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
		{ id: "playing", title: `Playing ${page.title}` },
		...page.tables.map((table, index) => ({ id: `table-${index + 1}`, title: table.title })),
		...(page.metalInteractions ? [{ id: "metals", title: "Metals" }] : []),
		{ id: "upgrades", title: "Unlocking and upgrades" },
		...(achievements.length ? [{ id: "achievements", title: "Achievements" }] : []),
	];
	return <WikiShell title={page.title} section={getWikiSection("hammers")} contents={contents} hatnote={page.hatnote}>
		<WikiStructuredData title={page.title} description={wikiPageDescription(page)} href={page.href} article />
		<div className="classic-intro"><HammerInfobox page={page} hammer={hammer} unlock={unlock} /><div className="classic-lead"><p>{page.summary}</p><p>{hammer.startsAvailable ? "You have it from the start." : <>Unlock it in the <a href={unlock.href}>{getWikiSection(unlock.section)?.title.toLowerCase()}</a> for <CurrencyAmount amount={unlock.upgrade.cost} currency={unlock.upgrade.currency} />.</>}</p></div><nav className="classic-toc" aria-label="Contents"><strong>Contents</strong><ol>{contents.map((entry) => <li key={entry.id}><a href={`#${entry.id}`}>{entry.title}</a></li>)}</ol></nav></div>
		<section className="classic-section" id="playing"><h2>Playing {page.title}</h2>{page.guide?.flatMap((guide) => guide.paragraphs).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>
		{page.tables.map((table, index) => <section className="classic-section" id={`table-${index + 1}`} key={table.title}><h2>{table.title}</h2><table className="classic-table"><thead><tr>{table.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{formatWikiValue(cell)}</td>)}</tr>)}</tbody></table></section>)}
		<HammerMetals interactions={page.metalInteractions} /><HammerUpgrades page={page} hammer={hammer} />
		{achievements.length > 0 && <section className="classic-section" id="achievements"><h2>Achievements</h2><table className="classic-table"><thead><tr><th>Achievement</th><th>How to get it</th></tr></thead><tbody>{achievements.map((entry) => <tr key={entry.id}><td><CatalogItem entry={entry} /></td><td>{entry.summary}</td></tr>)}</tbody></table></section>}
		<CatalogNavigation section="hammers" />
	</WikiShell>;
}
