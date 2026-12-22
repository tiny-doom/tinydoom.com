import type { WikiSection as Section, WikiTable } from "../../catalog.types";
import { formatWikiValue, getWikiPage, getWikiPageById, getWikiPages, getWikiTree } from "../../lib/catalog";
import { CatalogNavigation } from "./catalog-navigation";
import { CatalogTable } from "./catalog-table";
import { CaptureFigure } from "./mechanic";
import { type SkillTreeNode, SkillTreeExplorer } from "./skill-tree-explorer";
import { WikiShell } from "./wiki-shell";
import { WikiStructuredData } from "./wiki-structured-data";

function slugify(text: string) {
	return text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function firstSentence(text: string) {
	return text.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? text;
}

function SectionTable({ table }: { table: WikiTable }) {
	return <section className="classic-section"><h2>{table.title}</h2><table className="classic-table"><thead><tr>{table.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{formatWikiValue(cell)}</td>)}</tr>)}</tbody></table></section>;
}

export function WikiSection({ section }: { section: Section }) {
	const tree = getWikiTree(section.id);
	const pages = getWikiPages(section.id);
	const categories = [...new Set(pages.map((page) => page.category).filter((category): category is string => Boolean(category)))];
	const nodes = tree && Object.fromEntries(tree.nodes.map((entry): [string, SkillTreeNode] => {
		const page = getWikiPageById(entry.id);
		if (!page?.upgrade) throw new Error(`Skill tree node without an upgrade page: ${entry.id}`);
		return [entry.id, { id: page.id, href: page.href, title: page.title, summary: firstSentence(page.summary), cost: `${formatWikiValue(page.upgrade.cost)} ${page.upgrade.currency}`, points: page.upgrade.points, status: { available: "", planned: "Planned", "coming-soon": "Coming soon" }[page.status] }];
	}));
	const currency = getWikiPage("currency", section.id === "void-skills" ? "voidstars" : "marbles")?.icon;
	const currencyIcon = currency && { src: currency.src, frame: currency.frame ?? { x: 0, y: 0, width: currency.width ?? 0, height: currency.height ?? 0 } };
	return <WikiShell title={section.title} section={section} hatnote={section.hatnote}>
		<WikiStructuredData title={section.title} description={section.intro} href={section.href} />
		<p>{section.intro}</p>
		{section.capture && <CaptureFigure id={section.capture} />}
		{tree && nodes && currencyIcon ? <SkillTreeExplorer tree={tree} nodes={nodes} currencyIcon={currencyIcon} /> : categories.length > 1 ? categories.map((category) => <section className="classic-section" id={slugify(category)} key={category}><h2>{category}</h2><CatalogTable pages={pages.filter((page) => page.category === category)} /></section>) : <CatalogTable pages={pages} />}
		{section.tables.map((table) => <SectionTable table={table} key={table.title} />)}
		<CatalogNavigation />
	</WikiShell>;
}
