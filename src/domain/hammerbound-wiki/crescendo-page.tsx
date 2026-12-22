import Image from "next/image";
import { Fragment } from "react";
import data from "./generated/crescendo.json";
import { InGamePage } from "./in-game-page";
import "./theme.css";

type Direction = "field-guide" | "forge" | "in-game";

function Currency({ value }: { value: number }) {
	return <span className="currency-number">{value.toLocaleString("en-US").split(",").map((group, index) => <Fragment key={index}>{index > 0 && <span className="currency-comma">,</span>}{group}</Fragment>)}</span>;
}

function PixelImage({
	src,
	width,
	height,
	alt = "",
	className,
}: {
	src: string;
	width: number;
	height: number;
	alt?: string;
	className?: string;
}) {
	return <Image src={src} alt={alt} width={width} height={height} className={className} unoptimized />;
}

function ItemLink({
	name,
	description,
	icon,
	href,
}: {
	name: string;
	description: string;
	icon: string;
	href: string;
}) {
	return (
		<span className="item-link-wrap">
			<a className="item-link" href={href} aria-describedby={`tooltip-${name.toLowerCase().replaceAll(" ", "-")}`}>
				{name}
			</a>
			<span className="game-card hover-card" role="tooltip" id={`tooltip-${name.toLowerCase().replaceAll(" ", "-")}`}>
				<span className="tooltip-title">{name}</span>
				<PixelImage src={icon} width={96} height={96} />
				<span className="tooltip-description">{description}</span>
			</span>
		</span>
	);
}

function Rhythm({ compact = false }: { compact?: boolean }) {
	return (
		<div className={`rhythm ${compact ? "rhythm-compact" : ""}`} aria-label={`${data.sequence}-note rhythm sequence, blue for left click and red for right click`}>
			{Array.from({ length: data.sequence }, (_, index) => (
				<div className={`rhythm-note ${index === 2 ? "red-note" : "blue-note"} ${index === data.sequence - 1 ? "signature-note" : ""}`} key={index}>
					<span className="note-glyph" />
					{!compact && <span className="beat-number">{String(index + 1).padStart(2, "0")}</span>}
				</div>
			))}
		</div>
	);
}

function StatCard() {
	return (
		<aside className="game-card stat-card" aria-label="Crescendo stats">
			<h2>{data.title}</h2>
			<div className="card-divider" />
			<PixelImage src={data.art.crescendo} width={96} height={96} className="stat-icon" />
			<p>{data.description}</p>
			<dl>
				<div><dt>Playstyle</dt><dd>Rhythm</dd></div>
				<div><dt>Sequence</dt><dd>{data.sequence} notes</dd></div>
				<div><dt>Stamina cost</dt><dd>None</dd></div>
				<div><dt>Skill tree</dt><dd>Normal</dd></div>
			</dl>
			<div className="card-divider" />
			<div className="card-cost"><PixelImage src={data.art.marble} width={24} height={20} /><Currency value={data.unlockCost} /><span className="cost-unit">marbles</span></div>
		</aside>
	);
}

function WikiNav() {
	return (
		<aside className="wiki-nav" aria-label="On this page">
			<div className="nav-heading">HAMMERS</div>
			<div className="nav-current"><PixelImage src={data.art.crescendo} width={32} height={32} />{data.title}</div>
			<nav>
				<a href="#how-to-play">How to play <span>01</span></a>
				<a href="#mechanics">Mechanics <span>02</span></a>
				<a href="#mithril">Sword metals <span>03</span></a>
				<a href="#unlock">Unlock <span>04</span></a>
			</nav>
			<div className="nav-flourish"><span />✦<span /></div>
			<a className="nav-spoilers" href="#beyond">Beyond the forge <span>+</span></a>
		</aside>
	);
}

function Article() {
	return (
		<>
			<section className="play-section" id="how-to-play">
				<div className="section-heading"><span className="section-index">01</span><h2>How to play</h2></div>
				<div className="play-body">
					<div className="music-panel">
						<Rhythm />
						<div className="click-legend"><span><i className="blue-dot" />Left click</span><span><i className="red-dot" />Right click</span></div>
					</div>
					<div className="play-copy"><p>{data.play}</p><p className="failure-copy">{data.failure}</p></div>
				</div>
			</section>

			<section className="mechanics-section" id="mechanics">
				<div className="section-heading"><span className="section-index">02</span><h2>The mechanics</h2><span className="section-caption">The numbers</span></div>
				<div className="mechanic-stats">
					<div><span className="big-stat">{data.sequence}<small>notes</small></span><span>Per sequence</span></div>
					<div><span className="big-stat">{data.signatureDamage}×</span><span>Signature multiplier</span></div>
					<div><span className="big-stat">+{data.payoutBonus.toFixed(1)}×</span><span>Bonus per crescendo</span></div>
				</div>
				<dl className="mechanic-table">
					<div><dt>Regular note multiplier</dt><dd>{data.normalDamage.toFixed(1)}×</dd></div>
					<div><dt>On-beat leeway</dt><dd>±{data.hitWindowFrames} frames</dd></div>
					<div><dt>Rhythm lapse</dt><dd>{data.lapseBeats} unplayed beats</dd></div>
					<div><dt>Double-time warning</dt><dd>Last {data.warningBeats} beats</dd></div>
				</dl>
			</section>

			<section className="metals-section" id="mithril">
				<div className="section-heading"><span className="section-index">03</span><h2>Sword metals</h2></div>
				<div className="metal-callout">
					<PixelImage src={data.art.mithril} width={96} height={96} />
					<div><h3><ItemLink name={data.mithril.title} description={data.mithril.description} icon={data.art.mithril} href="#mithril" /></h3><p>{data.mithril.play.split(". ")[0]}.</p></div>
					<div className="metal-stats"><span>{data.mithrilScale.toFixed(1)}×<small>note damage</small></span><span>{data.mercyNotes}<small>clean-note mercy</small></span></div>
				</div>
			</section>

			<section className="unlock-section" id="unlock">
				<div className="section-heading"><span className="section-index">04</span><h2>Unlock</h2></div>
				<div className="unlock-content"><div><span className="unlock-label">NORMAL SKILL TREE</span><h3>{data.title}</h3><p>{data.prerequisites.join(" · ")}</p></div><div className="unlock-price"><PixelImage src={data.art.marble} width={36} height={30} /><Currency value={data.unlockCost} /></div></div>
				<div className="amplified"><span>✦</span><div><h3>Crescendo+</h3><p>{data.amplified}</p></div></div>
			</section>

			<details className="spoiler-block" id="beyond">
				<summary><span className="spoiler-mark">✦</span><span>Beyond the forge<small>Void tree spoilers</small></span><span className="reveal-label">Reveal +</span></summary>
				<div className="spoiler-content"><PixelImage src={data.art.voidCrescendo} width={64} height={64} /><div><h3>{data.spoiler.title}</h3><p>{data.spoiler.description}</p><p>{data.spoiler.cost} void stars</p></div></div>
			</details>
		</>
	);
}

export function CrescendoPage({ direction }: { direction: string }) {
	const selected: Direction = direction === "forge" || direction === "in-game" ? direction : "field-guide";
	if (selected === "in-game") return <InGamePage statCard={<StatCard />} article={<Article />} />;
	return (
		<main className={`hammerbound-wiki direction-${selected}`}>
			<header className="wiki-header">
				<div className="header-inner"><a className="brand" href="/" aria-label="Tiny Doom home"><PixelImage src={data.art.logo} width={155} height={100} alt="Hammerbound" /></a><div className="header-right"><span className="wiki-wordmark">WIKI</span><a href="#how-to-play">Player guide <span>↗</span></a></div></div>
			</header>
			<div className="wiki-layout">
				<WikiNav />
				<article className="wiki-article">
					<div className="breadcrumb"><a href="#overview">Wiki</a><span>/</span><a href="#overview">Hammers</a><span>/</span><span>{data.title}</span></div>
					<div className="hero" id="overview">
						<div className="hero-copy"><div className="eyebrow"><span /> HAMMER · RHYTHM</div><h1>{data.title}</h1><p className="hero-tagline">{data.description}</p><p className="hero-summary">{data.summary}.</p><div className="hammer-stage"><div className="hero-staff"><Rhythm compact /></div><PixelImage src={data.art.hammer} width={356} height={184} className="hero-hammer" alt="Crescendo hammer with a silver head and musical clef" /></div></div>
						<StatCard />
					</div>
					<div className="article-body"><Article /></div>
					<footer className="wiki-footer"><PixelImage src={data.art.crescendo} width={32} height={32} /><span>{data.title}</span><span>Player guide</span></footer>
				</article>
			</div>
		</main>
	);
}
