import generatedCatalog from "../generated/catalog.json";
import generatedSearchIndex from "../generated/search-index.json";
import type { WikiCatalog, WikiFact, WikiSearchEntry, WikiValue } from "../catalog.types";

export const wikiRoot = "/wiki/hammerbound";
const catalog: WikiCatalog = {
	...generatedCatalog,
	homeIcon: catalogAsset(generatedCatalog.homeIcon),
	sections: generatedCatalog.sections.map((section) => ({ ...section, icon: catalogAsset(section.icon) })),
	pages: generatedCatalog.pages.map((page) => ({
		...page,
		status: catalogChoice(page.status, ["available", "planned", "coming-soon"] as const),
		icon: catalogAsset(page.icon),
		tile: catalogAsset(page.tile) ?? undefined,
		sections: page.sections?.map((section) => ({ ...section, stacks: "stacks" in section ? section.stacks?.map((stack) => ({ ...stack, element: catalogChoice(stack.element, ["frost", "fire", "magic"] as const) })) : undefined })),
		gallery: page.gallery && { ...page.gallery, items: page.gallery.items.map((item) => ({ ...item, icon: catalogAsset(item.icon) ?? missingAsset(item.title) })) },
		relations: page.relations.map((relation) => ({ ...relation, kind: catalogChoice(relation.kind, ["requires", "alternative", "demo-requires", "unlocked-by", "related"] as const) })),
		upgrade: page.upgrade ? { ...page.upgrade, currency: catalogChoice(page.upgrade.currency, ["marbles", "voidstars"] as const) } : undefined,
	})),
};
const searchIndex: WikiSearchEntry[] = generatedSearchIndex;

function catalogAsset<T extends { provenance: string }>(asset: T | null | undefined) {
	return asset ? { ...asset, provenance: catalogChoice(asset.provenance, ["game-original", "asset-pack", "lara"] as const) } : null;
}

function missingAsset(title: string): never {
	throw new Error(`Wiki gallery item has no art: ${title}`);
}

function catalogChoice<T extends string>(value: string, choices: readonly T[]): T {
	const choice = choices.find((candidate) => candidate === value);
	if (choice === undefined) throw new Error(`Unknown wiki catalog value: ${value}`);
	return choice;
}

export function getWikiHomeIcon() {
	return catalog.homeIcon;
}

export function getWikiSections() {
	return catalog.sections;
}

export function getWikiNavSections() {
	return catalog.sections.filter((section) => section.nav);
}

export function getWikiTree(id: string) {
	return Object.hasOwn(catalog.trees, id) ? catalog.trees[id] : undefined;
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

function sectionOrder(title: string) {
	return catalog.sections.findIndex((section) => section.title === title);
}

function normalizeSearch(text: string) {
	return text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, " ");
}

export function searchWiki(query: string) {
	const normalized = normalizeSearch(query);
	if (!normalized) return [];
	const words = normalized.split(/\s+/);
	return searchIndex.filter((entry) => words.every((word) => entry.keywords.includes(word)))
		.sort((left, right) => Number(normalizeSearch(right.title) === normalized) - Number(normalizeSearch(left.title) === normalized) || sectionOrder(left.section) - sectionOrder(right.section));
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

