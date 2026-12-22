import type { WikiPage } from "../../catalog.types";
import { formatWikiValue, getWikiPageById, getWikiSection } from "../../lib/catalog";
import { fitSpriteScale } from "../../lib/inline-sprite-scale";
import { wikiPageDescription } from "../../lib/seo";
import { AnimatedOrStill, CatalogItem, WikiSprite } from "./catalog-item";
import { CatalogNavigation } from "./catalog-navigation";
import { CurrencyAmount, WikiFactValue } from "./currency-amount";
import { MechanicBody, MechanicSections, MechanicVisual } from "./mechanic";
import { WikiShell } from "./wiki-shell";
import { WikiStructuredData } from "./wiki-structured-data";

const relationNames = { requires: "Needs", alternative: "Or instead", "demo-requires": "In the demo, needs", "unlocked-by": "Unlocked by", related: "See also" };
function galleryScale(items: NonNullable<WikiPage["gallery"]>["items"]) {
	const size = Math.max(...items.map((item) => Math.max(item.icon.frame?.width ?? item.icon.width ?? 0, item.icon.frame?.height ?? item.icon.height ?? 0)));
	return fitSpriteScale(size, size, 72, 4);
}

function Relations({ page }: { page: WikiPage }) {
	const kinds = [...new Set(page.relations.map((relation) => relation.kind))];
	return kinds.map((kind) => <p className="classic-relations" key={kind}><strong>{relationNames[kind]}:</strong> {page.relations.filter((relation) => relation.kind === kind).map((relation) => getWikiPageById(relation.id)).map((target) => target && <CatalogItem entry={target} key={target.id} />)}</p>);
}

export function CatalogArticle({ page }: { page: WikiPage }) {
	const section = getWikiSection(page.section);
	const tree = page.upgrade && getWikiSection(page.section)?.title.toLowerCase();
	const contents = [
		...(page.sections ?? []).map((section, index) => ({ id: `mechanic-${index + 1}`, title: section.title })),
		...(page.guide ?? []).map((guide, index) => ({ id: `guide-${index + 1}`, title: guide.title })),
		...(page.gallery ? [{ id: "gallery", title: page.gallery.title }] : []),
		...page.tables.map((table, index) => ({ id: `table-${index + 1}`, title: table.title })),
		...(page.upgrade?.amplifiedDescription ? [{ id: "amplified", title: "Amplified" }] : []),
	];
	return <WikiShell title={page.title} section={section} contents={contents} hatnote={page.hatnote}>
		<WikiStructuredData title={page.title} description={wikiPageDescription(page)} href={page.href} article />
		<div className="classic-intro">
			<aside className="classic-infobox game-card" aria-label={`${page.title} information`}><h2>{page.title}</h2>{page.icon && <div className="classic-catalog-image"><AnimatedOrStill asset={page.icon} box={(page.icon.width ?? 0) >= 128 ? 128 : 112} maxScale={4} animate={page.section === "smashing"} /></div>}<h3>Information</h3><dl><div><dt>Category</dt><dd><a href={section?.href}>{section?.title}</a></dd></div>{page.status !== "available" && <div><dt>Status</dt><dd>{page.status === "planned" ? "Planned" : "Coming soon"}</dd></div>}{page.upgrade && <div><dt>Cost</dt><dd><CurrencyAmount amount={page.upgrade.cost} currency={page.upgrade.currency} /></dd></div>}{page.upgrade && page.upgrade.points > 1 && <div><dt>Levels</dt><dd>{page.upgrade.points}</dd></div>}{page.facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd><WikiFactValue fact={fact} /></dd></div>)}</dl></aside>
			<div className="classic-lead">{page.summary && <p className={page.paragraphs ? "classic-hook" : undefined}>{page.summary}</p>}{page.paragraphs && <MechanicVisual page={page} />}<MechanicBody page={page} />{page.status !== "available" && <p>{page.title} is {page.status === "planned" ? "planned" : "coming soon"}.</p>}{page.upgrade && <p>Buy it in the {tree} for <CurrencyAmount amount={page.upgrade.cost} currency={page.upgrade.currency} />.{page.upgrade.points > 1 && ` You can buy it ${page.upgrade.points} times.`}</p>}<Relations page={page} /></div>
		</div>
		<MechanicSections page={page} />
		{page.guide?.map((guide, index) => <section className="classic-section" id={`guide-${index + 1}`} key={guide.title}><h2>{guide.title}</h2>{guide.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}
		{page.gallery && <section className="classic-section" id="gallery"><h2>{page.gallery.title}</h2><ul className="classic-gallery">{page.gallery.items.map((item, index) => <li key={index}><span className="classic-gallery-art"><WikiSprite asset={item.icon} scale={galleryScale(page.gallery?.items ?? [])} /></span>{item.title && <strong>{item.title}</strong>}{item.caption && <small>{item.caption}</small>}</li>)}</ul></section>}
		{page.tables.map((table, index) => <section className="classic-section" id={`table-${index + 1}`} key={table.title}><h2>{table.title}</h2><table className="classic-table"><thead><tr>{table.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{formatWikiValue(cell)}</td>)}</tr>)}</tbody></table></section>)}
		{page.upgrade?.amplifiedDescription && <section className="classic-section" id="amplified"><h2>Amplified</h2><p>{page.upgrade.amplifiedDescription}</p></section>}
		<CatalogNavigation section={page.section} />
	</WikiShell>;
}
