import { notFound } from "next/navigation";
import { CatalogArticle, CrescendoWiki, getWikiPage, getWikiPages, wikiMetadata, wikiPageDescription, wikiVariant } from "@/domain/hammerbound-wiki/public";

type Props = { params: Promise<{ section: string; slug: string }>; searchParams: Promise<{ direction?: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getWikiPages().map((page) => ({ section: page.section, slug: page.slug }));

export async function generateMetadata({ params }: Props) {
	const { section, slug } = await params;
	const page = getWikiPage(section, slug);
	if (!page) notFound();
	return wikiMetadata(page.title, wikiPageDescription(page), page.href);
}

export default async function Page({ params, searchParams }: Props) {
	const [{ section, slug }, { direction }] = await Promise.all([params, searchParams]);
	const page = getWikiPage(section, slug);
	if (!page) notFound();
	return page.id === "hammers/crescendo" ? <CrescendoWiki variant={wikiVariant(direction)} /> : <CatalogArticle page={page} variant={wikiVariant(direction)} />;
}
