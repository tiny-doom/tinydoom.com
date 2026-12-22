import { notFound } from "next/navigation";
import { CatalogArticle, CrescendoWiki, HammerArticle, getWikiPage, getWikiPages, wikiMetadata, wikiPageDescription } from "@/domain/hammerbound-wiki/public";

type Props = { params: Promise<{ section: string; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getWikiPages().map((page) => ({ section: page.section, slug: page.slug }));

export async function generateMetadata({ params }: Props) {
	const { section, slug } = await params;
	const page = getWikiPage(section, slug);
	if (!page) notFound();
	return wikiMetadata(page.title, wikiPageDescription(page), page.href);
}

export default async function Page({ params }: Props) {
	const { section, slug } = await params;
	const page = getWikiPage(section, slug);
	if (!page) notFound();
	return page.id === "hammers/crescendo" ? <CrescendoWiki /> : page.section === "hammers" ? <HammerArticle page={page} /> : <CatalogArticle page={page} />;
}
