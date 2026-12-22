import type { Metadata, MetadataRoute } from "next";
import type { WikiPage } from "../catalog.types";
import { getWikiPages, getWikiSections, wikiRoot } from "./catalog";

const site = "https://tinydoom.com";
const gameId = `${site}${wikiRoot}#game`;
const publisher = { "@type": "Organization", name: "Tiny Doom", url: site };
export const wikiDescription = "Hammers, sword metals, skill trees, cooksmithing, blacksmashing and achievements in Hammerbound.";

export function wikiMetadata(title: string, description: string, href: string): Metadata {
	const fullTitle = title === "Wiki" ? "Hammerbound Wiki" : `${title} | Hammerbound Wiki`;
	const url = `${site}${href}`;
	return {
		title: fullTitle,
		description,
		alternates: { canonical: url },
		openGraph: { title: fullTitle, description, url, siteName: "Hammerbound Wiki", type: "website", images: [{ url: `${site}${wikiRoot}/assets/hammerbound_logo.png`, width: 155, height: 100, alt: "Hammerbound" }] },
		twitter: { card: "summary", title: fullTitle, description },
	};
}

export function wikiPageDescription(page: WikiPage) {
	return page.summary || `${page.title} in Hammerbound: game mechanics, values, unlocks and related wiki pages.`;
}

export function wikiStructuredData(title: string, description: string, href: string, article = false) {
	const url = `${site}${href}`;
	return {
		"@context": "https://schema.org",
		"@graph": [
			{ "@type": "VideoGame", "@id": gameId, name: "Hammerbound", url: `${site}${wikiRoot}`, image: `${site}${wikiRoot}/assets/hammerbound_logo.png`, developer: publisher },
			{ "@type": article ? "Article" : "CollectionPage", "@id": `${url}#page`, headline: title, name: title, description, url, about: { "@id": gameId }, publisher, mainEntityOfPage: url },
		],
	};
}

export function wikiSitemap(): MetadataRoute.Sitemap {
	return [wikiRoot, ...getWikiSections().map((section) => section.href), ...getWikiPages().map((page) => page.href)].map((href) => ({ url: `${site}${href}` }));
}
