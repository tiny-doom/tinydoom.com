import type { WikiPage } from "../../catalog.types";
import { formatWikiFact, formatWikiValue, getWikiPageById, getWikiSection } from "../../lib/catalog";
import { wikiPageDescription } from "../../lib/seo";
import { CatalogItem, WikiSprite } from "./catalog-item";
import { CatalogNavigation } from "./catalog-navigation";
import { CurrencyAmount } from "./currency-amount";
import { WikiShell } from "./wiki-shell";
import { WikiStructuredData } from "./wiki-structured-data";

const relationNames = { requires: "Requires", alternative: "Alternatively requires", "demo-requires": "Demo requires", "unlocked-by": "Unlocked by", related: "Related" };

export function CatalogArticle({ page }: { page: WikiPage }) {
	const section = getWikiSection(page.section);
	const contents = [
		...(page.guide ?? []).map((guide, index) => ({ id: `guide-${index + 1}`, title: guide.title })),
		...(page.facts.length ? [{ id: "information", title: "Information" }] : []),
		...page.tables.map((table, index) => ({ id: `table-${index + 1}`, title: table.title })),
		...(page.relations.length ? [{ id: "unlocks", title: "Unlocks and related pages" }] : []),
		...(page.upgrade?.amplifiedDescription ? [{ id: "amplified", title: "Amplified" }] : []),
		{ id: "sources", title: "Sources" },
	];
	return <WikiShell title={page.title} section={section} contents={contents}>
		<WikiStructuredData title={page.title} description={wikiPageDescription(page)} href={page.href} article />
		<div className="classic-intro">
			<aside className="classic-infobox game-card" aria-label={`${page.title} information`}><h2>{page.title}</h2>{page.icon && <div className="classic-catalog-image"><WikiSprite asset={page.icon} scale={page.icon.width === 32 ? 3 : 1} /></div>}<h3>Information</h3><dl><div><dt>Category</dt><dd><a href={section?.href}>{section?.title}</a></dd></div>{page.status !== "available" && <div><dt>Status</dt><dd>{page.status === "planned" ? "Planned" : "Coming soon"}</dd></div>}{page.upgrade && <><div><dt>Cost</dt><dd><CurrencyAmount amount={page.upgrade.cost} currency={page.upgrade.currency} /></dd></div><div><dt>Points</dt><dd>{page.upgrade.points}</dd></div></>}{page.section === "metals" && page.facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{formatWikiFact(fact)}</dd></div>)}</dl></aside>
			<div className="classic-lead">{page.summary && <p>{page.summary}</p>}{page.status !== "available" && <p>{page.title} is {page.status === "planned" ? "planned" : "coming soon"}.</p>}</div>
			<nav className="classic-toc" aria-label="Contents"><strong>Contents</strong><ol>{contents.map((entry) => <li key={entry.id}><a href={`#${entry.id}`}>{entry.title}</a></li>)}</ol></nav>
		</div>
		{page.guide?.map((guide, index) => <section className="classic-section" id={`guide-${index + 1}`} key={guide.title}><h2>{guide.title}</h2>{guide.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}
		{page.facts.length > 0 && <section className="classic-section" id="information"><h2>Information</h2><table className="classic-table"><thead><tr><th>Property</th><th>Value</th></tr></thead><tbody>{page.facts.map((fact) => <tr key={fact.label}><td>{fact.label}</td><td>{formatWikiFact(fact)}</td></tr>)}</tbody></table></section>}
		{page.tables.map((table, index) => <section className="classic-section" id={`table-${index + 1}`} key={table.title}><h2>{table.title}</h2><table className="classic-table"><thead><tr>{table.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{formatWikiValue(cell)}</td>)}</tr>)}</tbody></table></section>)}
		{page.relations.length > 0 && <section className="classic-section" id="unlocks"><h2>Unlocks and related pages</h2><table className="classic-table"><thead><tr><th>Relationship</th><th>Page</th></tr></thead><tbody>{page.relations.map((relation) => { const target = getWikiPageById(relation.id); return target && <tr key={`${relation.kind}-${relation.id}`}><td>{relationNames[relation.kind]}</td><td><CatalogItem entry={target} /><small className="classic-status">{getWikiSection(target.section)?.title}</small></td></tr>; })}</tbody></table></section>}
		{page.upgrade?.amplifiedDescription && <section className="classic-section" id="amplified"><h2>Amplified</h2><p>{page.upgrade.amplifiedDescription}</p></section>}
		<section className="classic-section classic-sources" id="sources"><h2>Sources</h2><ol>{page.sources.map((source) => <li key={`${source.file}-${source.symbol ?? source.line ?? ""}`}><code>{source.file}</code>{source.symbol && ` (${source.symbol})`}{source.line && `, line ${source.line}`}</li>)}</ol></section>
		<CatalogNavigation section={page.section} />
	</WikiShell>;
}
