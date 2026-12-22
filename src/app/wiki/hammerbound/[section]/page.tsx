import { notFound } from "next/navigation";
import { getWikiSection, getWikiSections, WikiSection, wikiMetadata, wikiVariant } from "@/domain/hammerbound-wiki/public";

type Props = { params: Promise<{ section: string }>; searchParams: Promise<{ direction?: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getWikiSections().map((section) => ({ section: section.id }));

export async function generateMetadata({ params }: Props) {
	const { section: id } = await params;
	const section = getWikiSection(id);
	if (!section) notFound();
	return wikiMetadata(section.title, `${section.title} in Hammerbound.`, section.href);
}

export default async function Page({ params, searchParams }: Props) {
	const [{ section: id }, { direction }] = await Promise.all([params, searchParams]);
	const section = getWikiSection(id);
	if (!section) notFound();
	return <WikiSection section={section} variant={wikiVariant(direction)} />;
}
