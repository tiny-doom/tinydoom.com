import Image from "next/image";
import type { ReactNode } from "react";
import data from "../../generated/crescendo.json";
import { getWikiPage, getWikiSection } from "../../lib/catalog";
import { CatalogItem } from "./catalog-item";
import { CatalogNavigation } from "./catalog-navigation";
import { CurrencyAmount } from "./currency-amount";
import { HammerMetals } from "./hammer-metals";
import { WikiShell } from "./wiki-shell";
import { WikiStructuredData } from "./wiki-structured-data";

const root = "/wiki/hammerbound";
const metalInteractions: Record<string, ReactNode> = {
	copper: "Play the tune on its one bump.",
	steel: "Notes knock off the armor before they fix the bump. Every hit still needs the right beat and button.",
	gold: "The bump can spring back. If it does, play the next tune.",
	mithril: <>Switch between the two bumps. Notes fix a bit less here, but the {data.mercyNotes}th clean note on one sword finishes both bumps. A mistake resets that count.</>,
};
const contents = [["playing", "Playing Crescendo"], ["metals", "Sword metals"], ["upgrades", "Unlocking and upgrades"], ["achievements", "Achievements"]];

function Infobox() {
	return <aside className="classic-infobox game-card" aria-label="Crescendo information">
		<h2>{data.title}</h2>
		<div className="classic-hammer-image"><Image src={data.art.hammer} width={178} height={92} alt="Crescendo hammer" unoptimized /></div>
		<p className="classic-flavour">{data.description}</p>
		<h3>Information</h3>
		<dl>
			<div><dt>Playstyle</dt><dd>Rhythm</dd></div>
			<div><dt>Found in</dt><dd><a href={`${root}/skills/crescendo`}>Normal skill tree</a></dd></div>
			<div><dt>Unlock cost</dt><dd><CurrencyAmount amount={data.unlockCost} currency="marbles" /></dd></div>
		</dl>
		<h3>At a glance</h3>
		<dl>
			<div><dt>Notes per tune</dt><dd>{data.sequence}</dd></div>
			<div><dt>Stamina</dt><dd>Not used</dd></div>
			<div><dt>Heat</dt><dd>Not used</dd></div>
		</dl>
	</aside>;
}

export function CrescendoWiki() {
	const normalUpgrade = getWikiPage("skills", "crescendo");
	const voidUpgrade = getWikiPage("void-skills", "void-crescendo");
	const metronome = getWikiPage("achievements", "human-metronome");
	const hammer = getWikiPage("hammers", "crescendo");
	if (!normalUpgrade || !voidUpgrade || !metronome || !hammer) throw new Error("Crescendo hammer, upgrade or achievement pages are missing from the wiki catalog");
	return <WikiShell title={data.title} section={getWikiSection("hammers")} contents={contents.map(([id, title]) => ({ id, title }))} hatnote={hammer.hatnote}>
			<WikiStructuredData title={data.title} description={data.description} href={`${root}/hammers/crescendo`} article />
			<div className="classic-intro"><Infobox /><div className="classic-lead"><p><strong>Crescendo</strong> is a rhythm <a href={`${root}/hammers`}>hammer</a>. Instead of winding up swings or watching the heat, you click along to a {data.sequence}-note tune with the left and right mouse buttons. The last note lands the big hit.</p><p>Unlock it in the <a href={`${root}/skills/crescendo`}>normal skill tree</a> for <CurrencyAmount amount={data.unlockCost} currency="marbles" />.</p></div><nav className="classic-toc" aria-label="Contents"><strong>Contents</strong><ol>{contents.map(([anchor, title]) => <li key={anchor}><a href={`#${anchor}`}>{title}</a></li>)}</ol></nav></div>

			<section className="classic-section" id="playing"><h2>Playing Crescendo</h2><p>Notes appear on a little sheet of music, and each one tells you which button to press:</p><div className="classic-rhythm-example"><div className="classic-note-staff">{Array.from({ length: data.sequence }, (_, index) => <span className={`classic-note ${index === 2 ? "classic-red-note" : ""}`} key={index}><i /><small>{index === 2 ? "Right" : "Left"}</small></span>)}</div><span className="classic-rhythm-legend"><i className="blue-dot" />Blue: left click <i className="red-dot" />Red: right click</span></div><p>Point at the bump on the sword and play the notes on the beat. Played notes fill in. Finish the tune to land a crescendo, then start the next one. The colours change every time.</p><ul><li><strong>Wrong button or off the beat:</strong> the tune falls apart and your streak resets. As long as you hit the bump, the sword is fine.</li><li><strong>Miss the bump:</strong> the tune starts over and the sword gets damaged.</li><li><strong>Stop playing:</strong> after {data.lapseBeats} quiet beats the tune runs out. In the last {data.warningBeats} beats, the next note bounces twice as fast to warn you.</li></ul><p>Every clean note fixes part of the bump, and the last note finishes it off. Each crescendo you land on a sword adds to its pay when you finish it. Crescendo doesn’t use <a href={`${root}/streak-and-stamina/stamina`}>stamina</a>, and the sword’s heat doesn’t matter.</p></section>

			<HammerMetals interactions={metalInteractions} />

			<section className="classic-section" id="upgrades"><h2>Unlocking and upgrades</h2><p>To unlock Crescendo in the normal skill tree, you first need {data.prerequisites.map((name, index) => <span key={name}>{index > 0 && (index === data.prerequisites.length - 1 ? " and " : ", ")}<a href={`${root}/skills`}>{name}</a></span>)}.</p><table className="classic-table"><thead><tr><th>Upgrade</th><th>What it does</th><th>Cost</th></tr></thead><tbody><tr><td><CatalogItem entry={normalUpgrade} /></td><td>Unlocks Crescendo.</td><td className="classic-nowrap"><CurrencyAmount amount={data.unlockCost} currency="marbles" /></td></tr><tr><td><CatalogItem entry={voidUpgrade} /></td><td>{data.spoiler.description}</td><td className="classic-nowrap"><CurrencyAmount amount={data.spoiler.cost} currency="voidstars" /></td></tr></tbody></table><h3>Crescendo+</h3><p>Own both Crescendo and Crescendo da Capo and the hammer gets stronger. {data.amplified}</p></section>

			<section className="classic-section" id="achievements"><h2>Achievements</h2><table className="classic-table"><thead><tr><th>Achievement</th><th>How to get it</th></tr></thead><tbody><tr><td><CatalogItem entry={metronome} /></td><td>{metronome.summary}</td></tr></tbody></table></section>
			<CatalogNavigation section="hammers" /><div className="classic-categories">Categories: <a href={`${root}/hammers`}>Hammers</a><span>·</span><a href={`${root}/skills`}>Normal skill tree</a></div>
	</WikiShell>;
}
