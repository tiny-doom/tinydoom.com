import { WikiHome, wikiDescription, wikiMetadata, wikiRoot, wikiVariant } from "@/domain/hammerbound-wiki/public";

export const metadata = wikiMetadata("Wiki", wikiDescription, wikiRoot);

export default async function Page({ searchParams }: { searchParams: Promise<{ direction?: string }> }) {
	const { direction } = await searchParams;
	return <WikiHome variant={wikiVariant(direction)} />;
}
