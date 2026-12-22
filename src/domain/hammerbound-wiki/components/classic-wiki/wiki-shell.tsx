import Image from "next/image";
import type { ReactNode } from "react";
import type { WikiContentsEntry, WikiSection } from "../../catalog.types";
import { getWikiHomeIcon, getWikiSections, wikiRoot } from "../../lib/catalog";
import { NavIcon } from "./catalog-item";
import "../../theme.css";

export function WikiShell({ title, heading, section, contents = [], children }: {
	title: string;
	heading?: ReactNode;
	section?: WikiSection;
	contents?: WikiContentsEntry[];
	children: ReactNode;
}) {
	return <main className="hammerbound-wiki wiki-classic">
		<header className="classic-header"><a href={wikiRoot} className="classic-logo" aria-label="Hammerbound wiki home"><Image src={`${wikiRoot}/assets/hammerbound_logo_borderless.png`} width={155} height={100} alt="Hammerbound" unoptimized /></a><a className="classic-studio" href="https://tinydoom.com" aria-label="Tiny Doom"><Image src="/logos/logo_x5.png" width={57} height={63} alt="" unoptimized /><Image src="/logos/tinydoom_text.png" width={52} height={32} alt="" unoptimized /></a></header>
		<div className="classic-layout"><aside className="classic-sidebar">
			<form className="classic-search" action={`${wikiRoot}/search`} role="search"><label htmlFor="wiki-search" className="sr-only">Search the wiki</label><input id="wiki-search" name="q" type="search" placeholder="Search" /><button type="submit" aria-label="Search">⌕</button></form>
			<nav className="classic-sidebar-nav" aria-label="Wiki navigation"><h2>Navigation</h2><a href={wikiRoot}><NavIcon asset={getWikiHomeIcon()} />Wiki home</a>{getWikiSections().map((entry) => <a href={entry.href} key={entry.id} className={entry.id === section?.id ? "current" : undefined} aria-current={entry.id === section?.id ? "page" : undefined}><NavIcon asset={entry.icon} />{entry.title}</a>)}</nav>
			{contents.length > 0 && <nav className="classic-sidebar-contents" aria-label="On this page"><h2>On this page</h2>{contents.map((entry) => <a href={`#${entry.id}`} key={entry.id}>{entry.title}</a>)}</nav>}
		</aside><article className="classic-article">
			<div className="classic-breadcrumb"><a href={wikiRoot}>Wiki</a>{section && <><span>›</span><a href={section.href}>{section.title}</a></>}</div>
			<h1 aria-label={title}>{heading ?? title}</h1>
			{children}
		</article></div><footer className="classic-footer"><a href={wikiRoot}>Wiki home</a></footer>
	</main>;
}
