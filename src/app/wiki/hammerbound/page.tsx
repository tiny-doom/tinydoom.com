import { WikiHome, wikiDescription, wikiMetadata, wikiRoot } from "@/domain/hammerbound-wiki/public";

export const metadata = wikiMetadata("Wiki", wikiDescription, wikiRoot);

export default function Page() {
	return <WikiHome />;
}
