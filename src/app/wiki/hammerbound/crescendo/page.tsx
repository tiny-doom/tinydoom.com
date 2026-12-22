import { permanentRedirect } from "next/navigation";
import { wikiRoot, wikiVariant } from "@/domain/hammerbound-wiki/public";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ direction?: string }>;
}) {
	const { direction } = await searchParams;
	permanentRedirect(`${wikiRoot}/hammers/crescendo${direction ? `?direction=${wikiVariant(direction)}` : ""}`);
}
