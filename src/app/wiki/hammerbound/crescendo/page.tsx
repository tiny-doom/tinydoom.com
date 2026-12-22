import { CrescendoWiki } from "@/domain/hammerbound-wiki/public";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ direction?: string }>;
}) {
	const { direction } = await searchParams;
	return <CrescendoWiki variant={direction === "forge-wiki" || direction === "forge" ? "forge-wiki" : "parchment"} />;
}
