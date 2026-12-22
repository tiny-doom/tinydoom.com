import type { WikiPage } from "../../../catalog.types";
import { formatWikiFact, formatWikiValue, getWikiPageById, getWikiSection } from "../../../lib/catalog";
import { wikiPageDescription } from "../../../lib/seo";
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
	const details = page.facts.filter((fact) => fact.label !== "Playstyle" && !hammer.stats.some((entry) => entry.label === fact.label));
	const contents = [
		{ id: "playing", title: `Playing ${page.title}` },
		...page.tables.map((table, index) => ({ id: `table-${index + 1}`, title: table.title })),
		{ id: "metals", title: "Sword metals" },
		{ id: "upgrades", title: "Unlocking and upgrades" },
		...(achievements.length ? [{ id: "achievements", title: "Achievements" }] : []),
		...(details.length ? [{ id: "details", title: "Nitty-gritty" }] : []),
		{ id: "sources", title: "Sources" },
	];
	return <WikiShell title={page.title} section={getWikiSection("hammers")} contents={contents}>
		<WikiStructuredData title={page.title} description={wikiPageDescription(page)} href={page.href} article />
		<div className="classic-intro"><HammerInfobox page={page} hammer={hammer} unlock={unlock} /><div className="classic-lead"><p>{page.summary}</p><p>{hammer.startsAvailable ? <>Available from the start. Its <a href={unlock.href}>normal skill-tree node</a> costs </> : <>Unlock it in the <a href={unlock.href}>{getWikiSection(unlock.section)?.title.toLowerCase()}</a> for </>}<CurrencyAmount amount={unlock.upgrade.cost} currency={unlock.upgrade.currency} />.</p></div><nav className="classic-toc" aria-label="Contents"><strong>Contents</strong><ol>{contents.map((entry) => <li key={entry.id}><a href={`#${entry.id}`}>{entry.title}</a></li>)}</ol></nav></div>
		<section className="classic-section" id="playing"><h2>Playing {page.title}</h2>{page.guide?.flatMap((guide) => guide.paragraphs).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>
		{page.tables.map((table, index) => <section className="classic-section" id={`table-${index + 1}`} key={table.title}><h2>{table.title}</h2><table className="classic-table"><thead><tr>{table.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{formatWikiValue(cell)}</td>)}</tr>)}</tbody></table></section>)}
		<HammerMetals interactions={page.metalInteractions} /><HammerUpgrades page={page} hammer={hammer} />
		{achievements.length > 0 && <section className="classic-section" id="achievements"><h2>Achievements</h2><table className="classic-table"><thead><tr><th>Achievement</th><th>Requirement</th></tr></thead><tbody>{achievements.map((entry) => <tr key={entry.id}><td><a href={entry.href}>{entry.title}</a></td><td>{entry.summary}</td></tr>)}</tbody></table></section>}
		{details.length > 0 && <section className="classic-section" id="details"><h2>Nitty-gritty</h2><table className="classic-table"><thead><tr><th>Property</th><th>Value</th></tr></thead><tbody>{details.map((fact) => <tr key={fact.label}><td>{fact.label}</td><td>{formatWikiFact(fact)}</td></tr>)}</tbody></table></section>}
		<section className="classic-section classic-sources" id="sources"><h2>Sources</h2><ol>{page.sources.map((source) => <li key={`${source.file}-${source.symbol ?? ""}`}><code>{source.file}</code>{source.symbol && ` (${source.symbol})`}</li>)}</ol></section><CatalogNavigation section="hammers" />
	</WikiShell>;
}
