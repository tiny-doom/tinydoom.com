import generatedCatalog from "../generated/catalog.json";
import generatedSearchIndex from "../generated/search-index.json";
import type { WikiCatalog, WikiFact, WikiSearchEntry, WikiValue } from "../catalog.types";

export const wikiRoot = "/wiki/hammerbound";
const catalog: WikiCatalog = {
	...generatedCatalog,
	pages: generatedCatalog.pages.map((page) => ({
		...page,
		status: catalogChoice(page.status, ["available", "planned", "coming-soon"] as const),
		icon: page.icon ? { ...page.icon, provenance: catalogChoice(page.icon.provenance, ["game-original", "asset-pack", "lara"] as const) } : null,
		relations: page.relations.map((relation) => ({ ...relation, kind: catalogChoice(relation.kind, ["requires", "alternative", "demo-requires", "unlocked-by", "related"] as const) })),
		upgrade: page.upgrade ? { ...page.upgrade, currency: catalogChoice(page.upgrade.currency, ["marbles", "voidstars"] as const) } : undefined,
	})),
};
const searchIndex: WikiSearchEntry[] = generatedSearchIndex;

function catalogChoice<T extends string>(value: string, choices: readonly T[]): T {
	const choice = choices.find((candidate) => candidate === value);
	if (choice === undefined) throw new Error(`Unknown wiki catalog value: ${value}`);
	return choice;
}

export function getWikiSections() {
	return catalog.sections;
}

export function getWikiSection(id: string) {
	return catalog.sections.find((section) => section.id === id);
}

export function getWikiPages(section?: string) {
	return section ? catalog.pages.filter((page) => page.section === section) : catalog.pages;
}

export function getWikiPage(section: string, slug: string) {
	return catalog.pages.find((page) => page.section === section && page.slug === slug);
}

export function getWikiPageById(id: string) {
	return catalog.pages.find((page) => page.id === id);
}

function normalizeSearch(text: string) {
	return text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, " ");
}

export function searchWiki(query: string) {
	const normalized = normalizeSearch(query);
	if (!normalized) return [];
	const words = normalized.split(/\s+/);
	return searchIndex.filter((entry) => words.every((word) => entry.keywords.includes(word)))
		.sort((left, right) => Number(normalizeSearch(right.title) === normalized) - Number(normalizeSearch(left.title) === normalized));
}

export function formatWikiFact(fact: WikiFact) {
	return fact.display ?? `${formatWikiValue(fact.value)}${fact.unit ? ` ${fact.unit}` : ""}`;
}

export function formatWikiValue(value: WikiValue): string {
	if (value === null) return "None";
	if (typeof value === "boolean") return value ? "Yes" : "No";
	if (typeof value === "number") return value.toLocaleString("en-US", { maximumFractionDigits: 6 });
	if (Array.isArray(value)) return value.map(formatWikiValue).join(", ");
	if (typeof value === "object") return Object.entries(value).map(([key, item]) => `${key}: ${formatWikiValue(item)}`).join("; ");
	return value;
}

