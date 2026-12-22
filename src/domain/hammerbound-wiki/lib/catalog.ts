import generatedCatalog from "../generated/catalog.json";
import generatedSearchIndex from "../generated/search-index.json";
import type { WikiCatalog, WikiSearchEntry, WikiValue } from "../catalog.types";

export const wikiRoot = "/wiki/hammerbound";
const catalog = generatedCatalog as WikiCatalog;
const searchIndex: WikiSearchEntry[] = generatedSearchIndex;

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

export function searchWiki(query: string) {
	const normalized = query.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
	if (!normalized) return [];
	const words = normalized.split(/\s+/);
	return searchIndex.filter((entry) => words.every((word) => entry.keywords.includes(word)))
		.sort((left, right) => Number(right.title.toLowerCase() === normalized) - Number(left.title.toLowerCase() === normalized));
}

export function formatWikiValue(value: WikiValue): string {
	if (value === null) return "None";
	if (typeof value === "boolean") return value ? "Yes" : "No";
	if (typeof value === "number") return value.toLocaleString("en-US", { maximumFractionDigits: 6 });
	if (Array.isArray(value)) return value.map(formatWikiValue).join(", ");
	if (typeof value === "object") return Object.entries(value).map(([key, item]) => `${key}: ${formatWikiValue(item)}`).join("; ");
	return value;
}

export function wikiVariant(direction?: string) {
	return direction === "forge-wiki" || direction === "forge" ? "forge-wiki" : "parchment";
}
