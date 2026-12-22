import Image from "next/image";
import type { ReactNode } from "react";
import type { WikiContentsEntry, WikiSection } from "../../catalog.types";
import { getWikiSections, wikiRoot } from "../../lib/catalog";
import "../../theme.css";

export function WikiShell({ title, heading, section, contents = [], children }: {
	title: string;
	heading?: ReactNode;
	section?: WikiSection;
	contents?: WikiContentsEntry[];
	children: ReactNode;
}) {
	return <main className="hammerbound-wiki wiki-classic">
		<header className="classic-header"><a href={wikiRoot} className="classic-logo" aria-label="Hammerbound wiki home"><Image src={`${wikiRoot}/assets/hammerbound_logo.png`} width={155} height={100} alt="Hammerbound" unoptimized /><span>WIKI</span></a><form className="classic-search" action={`${wikiRoot}/search`} role="search"><label htmlFor="wiki-search" className="sr-only">Search the wiki</label><input id="wiki-search" name="q" placeholder="Search the wiki" /><button type="submit" aria-label="Search">⌕</button></form><a className="classic-header-home" href="/" aria-label="Tiny Doom home">Studio ↗</a></header>
		<div className="classic-layout"><aside className="classic-sidebar">
			<nav aria-label="Wiki navigation"><h2>Navigation</h2><a href={wikiRoot}>Wiki home</a>{getWikiSections().map((entry) => <a href={entry.href} key={entry.id} className={entry.id === section?.id ? "current" : undefined} aria-current={entry.id === section?.id ? "page" : undefined}>{entry.title}</a>)}</nav>
			{contents.length > 0 && <nav className="classic-sidebar-contents" aria-label="On this page"><h2>On this page</h2>{contents.map((entry) => <a href={`#${entry.id}`} key={entry.id}>{entry.title}</a>)}</nav>}
		</aside><article className="classic-article">
			<div className="classic-breadcrumb"><a href={wikiRoot}>Wiki</a>{section && <><span>›</span><a href={section.href}>{section.title}</a></>}</div>
			<h1 aria-label={title}>{heading ?? title}</h1>
			{children}
		</article></div><footer className="classic-footer"><a href={wikiRoot}>Wiki home</a><a href="/" aria-label="Tiny Doom home">Studio</a></footer>
	</main>;
}
