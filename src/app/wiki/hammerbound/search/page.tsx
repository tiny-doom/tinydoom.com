import { WikiSearch, wikiMetadata, wikiRoot } from "@/domain/hammerbound-wiki/public";

export const metadata = { ...wikiMetadata("Search", "Search the Hammerbound Wiki.", `${wikiRoot}/search`), robots: { index: false, follow: true } };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
	const { q } = await searchParams;
	return <WikiSearch query={(Array.isArray(q) ? q[0] : q) ?? ""} />;
}
