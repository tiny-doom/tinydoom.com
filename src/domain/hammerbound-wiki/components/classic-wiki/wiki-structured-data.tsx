import { wikiStructuredData } from "../../lib/seo";

export function WikiStructuredData({ title, description, href, article = false }: { title: string; description: string; href: string; article?: boolean }) {
	return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(wikiStructuredData(title, description, href, article)).replace(/</g, "\\u003c") }} />;
}
