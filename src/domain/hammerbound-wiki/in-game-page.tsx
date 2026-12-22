import Image from "next/image";
import type { ReactNode } from "react";
import data from "./generated/crescendo.json";

export function InGamePage({ statCard, article }: { statCard: ReactNode; article: ReactNode }) {
	return (
		<main className="hammerbound-wiki direction-in-game">
			<section className="scene-hero" id="overview">
				<Image className="forge-scene" src={data.art.forgeScene} width={1440} height={744} alt="Crescendo resting on the forge anvil, beside the lit furnace and piles of ingots" unoptimized />
				<header className="wiki-header">
					<div className="header-inner"><a className="brand" href="/" aria-label="Tiny Doom home"><Image src={data.art.logo} width={155} height={100} alt="Hammerbound" unoptimized /></a><div className="header-right"><span className="wiki-wordmark">WIKI</span><a href="#how-to-play">Player guide <span>↓</span></a></div></div>
				</header>
				<div className="scene-title"><div className="eyebrow">HAMMER · RHYTHM</div><h1>{data.title}</h1><p>{data.description}</p></div>
				<div className="scene-summary game-card"><p>{data.summary}.</p></div>
				<div className="scene-stat">{statCard}</div>
			</section>

			<div className="tree-ground">
				<div className="tree-map">
					<nav className="tree-nav" aria-label="On this page">
						<a href="#how-to-play"><span className="tree-node"><Image src={data.art.crescendo} width={64} height={64} alt="" unoptimized /></span><span>How to play</span></a>
						<a href="#mechanics"><span className="tree-node"><Image src={data.art.crescendo} width={64} height={64} alt="" unoptimized /></span><span>Mechanics</span></a>
						<a href="#mithril"><span className="tree-node"><Image src={data.art.mithril} width={48} height={48} alt="" unoptimized /></span><span>Sword metals</span></a>
						<a href="#unlock"><span className="tree-node"><Image src={data.art.marble} width={36} height={30} alt="" unoptimized /></span><span>Unlock</span></a>
					</nav>
					<Image className="tree-glyph glyph-one" src={data.art.glyph} width={384} height={384} alt="" unoptimized />
					<Image className="tree-glyph glyph-two" src={data.art.glyphSmall} width={104} height={172} alt="" unoptimized />
					<Image className="tree-glyph glyph-three" src={data.art.glyph} width={384} height={384} alt="" unoptimized />
					<article className="article-body">{article}</article>
					<footer className="wiki-footer"><Image src={data.art.logo} width={155} height={100} alt="Hammerbound" unoptimized /><a href="#overview">Back to the forge ↑</a></footer>
				</div>
			</div>
		</main>
	);
}
