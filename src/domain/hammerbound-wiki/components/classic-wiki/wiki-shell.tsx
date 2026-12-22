import Image from "next/image";
import type { ReactNode } from "react";
import type { WikiContentsEntry, WikiSection } from "../../catalog.types";
import { getWikiHomeIcon, getWikiSection, getWikiSkillTreeSky, getWikiTopSections, wikiRoot } from "../../lib/catalog";
import { NavIcon } from "./catalog-item";
import "../../theme.css";

export function WikiShell({ title, heading, section, contents = [], wide = false, children }: {
	title: string;
	heading?: ReactNode;
	section?: WikiSection;
	contents?: WikiContentsEntry[];
	wide?: boolean;
	children: ReactNode;
}) {
	const parent = section?.parent ? getWikiSection(section.parent) : undefined;
	const sky = getWikiSkillTreeSky();
	return <main className={`hammerbound-wiki wiki-classic${wide ? " wiki-wide" : ""}`} style={wide ? { background: `${sky.color} url(${sky.src}) 0 0 / ${sky.width}px ${sky.height}px` } : undefined}>
		<header className="classic-header"><a href={wikiRoot} className="classic-logo" aria-label="Hammerbound wiki home"><Image src={`${wikiRoot}/assets/hammerbound_logo_borderless@4x.png`} width={620} height={400} alt="Hammerbound" unoptimized /></a><a className="classic-studio" href="https://tinydoom.com" aria-label="Tiny Doom"><Image src={`${wikiRoot}/assets/tinydoom-mark.png`} width={80} height={88} alt="" unoptimized /><Image src={`${wikiRoot}/assets/tinydoom-text.png`} width={52} height={32} alt="" unoptimized /></a></header>
		<input type="checkbox" id="wiki-sidebar-collapsed" className="classic-sidebar-toggle" defaultChecked={wide} />
		<div className="classic-layout"><aside className="classic-sidebar-wrap"><label htmlFor="wiki-sidebar-collapsed" className="classic-sidebar-handle" title="Show or hide the sidebar"><span className="classic-handle-hide" aria-hidden="true">‹</span><span className="classic-handle-show" aria-hidden="true">›</span><span className="sr-only">Toggle sidebar</span></label><div className="classic-sidebar">
			<form className="classic-search" action={`${wikiRoot}/search`} role="search"><label htmlFor="wiki-search" className="sr-only">Search the wiki</label><input id="wiki-search" name="q" type="search" placeholder="Search" /><button type="submit" aria-label="Search">⌕</button></form>
			<nav className="classic-sidebar-nav" aria-label="Wiki navigation"><h2>Navigation</h2><a href={wikiRoot}><NavIcon asset={getWikiHomeIcon()} />Wiki home</a>{getWikiTopSections().map((entry) => { const current = entry.id === section?.id || entry.id === section?.parent; return <a href={entry.href} key={entry.id} className={current ? "current" : undefined} aria-current={current ? "page" : undefined}><NavIcon asset={entry.icon} />{entry.title}</a>; })}</nav>
			{contents.length > 0 && <nav className="classic-sidebar-contents" aria-label="On this page"><h2>On this page</h2>{contents.map((entry) => <a href={`#${entry.id}`} key={entry.id}>{entry.title}</a>)}</nav>}
		</div></aside><article className="classic-article">
			<div className="classic-breadcrumb"><a href={wikiRoot}>Wiki</a>{[parent, section].filter((entry) => entry !== undefined).map((entry) => <span key={entry.id}><span>›</span><a href={entry.href}>{entry.title}</a></span>)}</div>
			<h1 aria-label={title}>{heading ?? title}</h1>
			{children}
		</article></div><footer className="classic-footer"><a href={wikiRoot}>Wiki home</a></footer>
	</main>;
}
