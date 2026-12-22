import { CrescendoPage } from "@/domain/hammerbound-wiki/crescendo-page";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ direction?: string }>;
}) {
	const { direction } = await searchParams;
	return <CrescendoPage direction={direction ?? "field-guide"} />;
}
