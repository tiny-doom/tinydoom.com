import Image from "next/image";
import type { ReactNode } from "react";
import data from "../../generated/crescendo.json";
import { getWikiPage, getWikiPages, getWikiSection } from "../../lib/catalog";
import { CatalogItem } from "./catalog-item";
import { WikiShell } from "./wiki-shell";
import { WikiStructuredData } from "./wiki-structured-data";

const root = "/wiki/hammerbound";
const hammers = getWikiPages("hammers");
const metals = getWikiPages("metals").filter((metal) => ["copper", "steel", "gold", "mithril"].includes(metal.slug));
const normalUpgrade = getWikiPage("skills", "crescendo");
const voidUpgrade = getWikiPage("void-skills", "void-crescendo");
if (!normalUpgrade || !voidUpgrade) throw new Error("Crescendo upgrade pages are missing from the wiki catalog");
const metalInteractions: Record<string, ReactNode> = {
	copper: "Play the sequence against its single bump.",
	steel: "Notes chip armor before repairing the exposed bump. Match the beat and button for every chip.",
	gold: "The finished bump can spring back. Keep playing the next sequence if it does.",
	mithril: <>Alternate between the raised bumps. Notes deal {data.mithrilScale.toFixed(1)}× repair damage. The {data.mercyNotes}th clean note on one sword finishes both bumps; a fumble resets that count.</>,
};
const contents = [["playing", "Playing Crescendo"], ["mechanics", "Mechanics"], ["metals", "Sword metals"], ["upgrades", "Unlocking and upgrades"], ["achievements", "Achievements"], ["sources", "Sources"]];

function Sprite({ src, size }: { src: string; size?: number }) {
	const width = size ?? ([data.art.mithril, data.art.steel, data.art.gold].includes(src) ? 48 : 32);
	return <Image src={src} width={width} height={width} alt="" unoptimized />;
}

function Infobox() {
	return <aside className="classic-infobox game-card" aria-label="Crescendo information">
		<h2>{data.title}</h2>
		<div className="classic-hammer-image"><Image src={data.art.hammer} width={178} height={92} alt="Crescendo hammer" unoptimized /></div>
		<p className="classic-flavour">{data.description}</p>
		<h3>Information</h3>
		<dl>
			<div><dt>Type</dt><dd><a href={`${root}/hammers`}>Hammer</a></dd></div>
			<div><dt>Playstyle</dt><dd>Rhythm</dd></div>
			<div><dt>Source</dt><dd><a href={`${root}/skills/crescendo`}>Normal skill tree</a></dd></div>
			<div><dt>Unlock cost</dt><dd><Sprite src={data.art.marble} size={24} />{data.unlockCost.toLocaleString("en-US")} marbles</dd></div>
		</dl>
		<h3>Rhythm</h3>
		<dl>
			<div><dt>Sequence</dt><dd>{data.sequence} notes</dd></div>
			<div><dt>Timing window</dt><dd>±{data.hitWindowFrames} frames</dd></div>
			<div><dt>Rhythm lapse</dt><dd>{data.lapseBeats} beats</dd></div>
			<div><dt>Stamina</dt><dd>Not used</dd></div>
			<div><dt>Heat</dt><dd>Not used</dd></div>
		</dl>
	</aside>;
}

function NavigationBox() {
	return <nav className="classic-navbox" aria-label="Related wiki pages"><h2>At the forge</h2><div><h3>Hammers</h3><div className="classic-navbox-items">{hammers.map((hammer) => <CatalogItem key={hammer.id} entry={hammer} />)}</div></div><div><h3>Sword metals</h3><div className="classic-navbox-items">{metals.map((metal) => <CatalogItem key={metal.id} entry={metal} />)}</div></div><div><h3>More</h3><div className="classic-navbox-more"><a href={`${root}/skills`}>Normal skill tree</a><a href={`${root}/void-skills`}>Void skill tree</a><a href={`${root}/cooking`}>Cooking</a><a href={`${root}/smashing`}>Blacksmashing</a><a href={`${root}/achievements`}>Achievements</a></div></div></nav>;
}

export function CrescendoWiki() {
	return <WikiShell title={data.title} section={getWikiSection("hammers")} contents={contents.map(([id, title]) => ({ id, title }))}>
			<WikiStructuredData title={data.title} description={data.description} href={`${root}/hammers/crescendo`} article />
			<div className="classic-intro"><Infobox /><div className="classic-lead"><p><strong>Crescendo</strong> is a rhythm <a href={`${root}/hammers`}>hammer</a>. Instead of charging a swing or managing heat, you play a {data.sequence}-note sequence with left and right clicks. The last note is the crescendo.</p><p>Aim at the sword’s bump, match the next note’s colour and click on the beat. Crescendo uses no <a href={`${root}/streak-and-stamina/stamina`}>stamina</a>, and the sword’s temperature does not affect your hits.</p><p>Unlock it in the <a href={`${root}/skills/crescendo`}>normal skill tree</a> for <span className="classic-inline-currency"><Sprite src={data.art.marble} size={24} />{data.unlockCost.toLocaleString("en-US")}</span> marbles.</p></div><nav className="classic-toc" aria-label="Contents"><strong>Contents</strong><ol>{contents.map(([anchor, title]) => <li key={anchor}><a href={`#${anchor}`}>{title}</a></li>)}</ol></nav></div>

			<section className="classic-section" id="playing"><h2>Playing Crescendo</h2><p>The sheet deals faded notes from left to right. Each note tells you which mouse button to press:</p><div className="classic-rhythm-example"><div className="classic-note-staff">{Array.from({ length: data.sequence }, (_, index) => <span className={`classic-note ${index === 2 ? "classic-red-note" : ""}`} key={index}><i /><small>{index === 2 ? "Right" : "Left"}</small></span>)}</div><span className="classic-rhythm-legend"><i className="blue-dot" />Blue: left click <i className="red-dot" />Red: right click</span></div><p>Played notes fill in. Finish the sequence to land a crescendo, then keep going with the next sheet. The colours change each time.</p><ul><li><strong>Wrong click or off-beat hit:</strong> the sheet scatters and the streak resets. If you hit the bump, the blade is spared.</li><li><strong>Miss the bump:</strong> the sequence resets and the blade takes damage.</li><li><strong>Stop playing:</strong> after {data.lapseBeats} unplayed beats, the sequence expires. The next note bounces twice as fast during the last {data.warningBeats} beats as a warning.</li></ul></section>

			<section className="classic-section" id="mechanics"><h2>Mechanics</h2><p>Each clean note repairs a share of the bump’s remaining HP based on how many notes are left. The finishing note clears the current bump. <a href="#metals">Mithril</a> has separate rules.</p><table className="classic-table"><thead><tr><th>Property</th><th>Value</th><th>Notes</th></tr></thead><tbody><tr><td>Sequence length</td><td>{data.sequence} notes</td><td>The last note is the crescendo.</td></tr><tr><td>On-beat window</td><td>±{data.hitWindowFrames} frames</td><td>Timing is judged when you click.</td></tr><tr><td>Bonus per crescendo</td><td>+{data.payoutBonus.toFixed(1)}×</td><td>Added to the streak payout when the sword is fixed.</td></tr><tr><td>Rhythm lapse</td><td>{data.lapseBeats} beats</td><td>Only counts after you start a sequence.</td></tr><tr><td>Warning</td><td>Last {data.warningBeats} beats</td><td>The active note bounces at double time.</td></tr></tbody></table><p>Crescendo bonuses accumulate on the current sword and reset when it is fixed. A fumble scatters the sheet and springs the bump back up.</p></section>

			<section className="classic-section" id="metals"><h2>Sword metals</h2><p>Crescendo’s rhythm rules apply to every sword metal, including hits used to chip armor.</p><table className="classic-table classic-metal-table"><thead><tr><th>Metal</th><th>Interaction</th></tr></thead><tbody>{metals.map((metal) => <tr key={metal.id}><td><CatalogItem entry={metal} /></td><td>{metalInteractions[metal.slug]}</td></tr>)}</tbody></table></section>

			<section className="classic-section" id="upgrades"><h2>Unlocking and upgrades</h2><p>The normal-tree Crescendo node requires {data.prerequisites.map((name, index) => <span key={name}>{index > 0 && (index === data.prerequisites.length - 1 ? " and " : ", ")}<a href={`${root}/skills`}>{name}</a></span>)}.</p><table className="classic-table"><thead><tr><th>Upgrade</th><th>Effect</th><th>Cost</th></tr></thead><tbody><tr><td><CatalogItem entry={normalUpgrade} /></td><td>Unlocks Crescendo.</td><td className="classic-nowrap"><Sprite src={data.art.marble} size={24} />{data.unlockCost.toLocaleString("en-US")} marbles</td></tr><tr><td><CatalogItem entry={voidUpgrade} /></td><td>{data.spoiler.description}</td><td>{data.spoiler.cost} voidstars</td></tr></tbody></table><h3>Crescendo+</h3><p>Owning Crescendo and Crescendo da Capo amplifies the hammer. {data.amplified} The timing window becomes ±{data.hitWindowFrames * data.amplifiedWindow} frames.</p></section>

			<section className="classic-section" id="achievements"><h2>Achievements</h2><table className="classic-table"><thead><tr><th>Achievement</th><th>Requirement</th></tr></thead><tbody><tr><td><a href={`${root}/achievements/human-metronome`}><strong>Human Metronome</strong></a></td><td>Land {data.metronomeHits} consecutive on-beat Crescendo hits.</td></tr></tbody></table></section>
			<section className="classic-section classic-sources" id="sources"><h2>Sources</h2><ol><li>Crescendo hammer rules and rhythm sheet.</li><li>Normal skill tree and Crescendo da Capo upgrade data.</li><li>Achievement progress thresholds.</li></ol></section>
			<NavigationBox /><div className="classic-categories">Categories: <a href={`${root}/hammers`}>Hammers</a><span>·</span><a href={`${root}/skills`}>Normal skill tree</a></div>
	</WikiShell>;
}
