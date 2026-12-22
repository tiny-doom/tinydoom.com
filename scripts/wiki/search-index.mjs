import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const generated = fileURLToPath(new URL("../../src/domain/hammerbound-wiki/generated/", import.meta.url));

export async function buildSearchIndex(directory = generated) {
	const catalog = JSON.parse(await readFile(path.join(directory, "catalog.json"), "utf8"));
	const sections = new Map(catalog.sections.map((section) => [section.id, section.title]));
	const entries = catalog.pages.map((page) => ({
		id: page.id,
		title: page.title,
		summary: page.summary,
		section: sections.get(page.section),
		href: page.href,
		keywords: `${page.title} ${page.slug.replaceAll("-", " ")} ${sections.get(page.section)} ${page.summary} ${page.facts.map((fact) => `${fact.label} ${JSON.stringify(fact.value)}`).join(" ")} ${(page.guide ?? []).flatMap((guide) => [guide.title, ...guide.paragraphs]).join(" ")} ${(page.paragraphs ?? []).join(" ")} ${(page.sections ?? []).flatMap((section) => [section.title, section.text]).join(" ")} ${page.tables.map((table) => `${table.title} ${table.columns.join(" ")} ${JSON.stringify(table.rows)}`).join(" ")}`.replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, "$1").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase(),
	}));
	await writeFile(path.join(directory, "search-index.json"), `${JSON.stringify(entries, null, 2)}\n`);
	return entries.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	console.log(`Indexed ${await buildSearchIndex()} wiki articles.`);
}
