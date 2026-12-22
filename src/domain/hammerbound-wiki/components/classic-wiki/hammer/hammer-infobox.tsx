import Image from "next/image";
import type { WikiPage } from "../../../catalog.types";
import { getCapture } from "../../../lib/captures";
import { formatWikiFact, getWikiSection } from "../../../lib/catalog";
import { CurrencyAmount } from "../currency-amount";

export function HammerInfobox({ page, hammer, unlock }: { page: WikiPage; hammer: NonNullable<WikiPage["hammer"]>; unlock: WikiPage }) {
	const upgrade = unlock.upgrade;
	if (!upgrade) throw new Error(`Missing hammer unlock data: ${unlock.id}`);
	const scale = Math.max(1, Math.floor(240 / hammer.image.width));
	const bar = getCapture(`${page.capture}-bar`);
	return <aside className="classic-infobox game-card" aria-label={`${page.title} information`}>
		<h2>{page.title}</h2><div className="classic-hammer-image"><Image src={hammer.image.src} width={hammer.image.width * scale} height={hammer.image.height * scale} alt={page.title} unoptimized /></div><p className="classic-flavour">{hammer.flavour}</p>
		{bar && <><h3>{hammer.playstyle}</h3><div className="classic-hammer-bar"><img src={bar.still.src} width={bar.still.width} height={bar.still.height} alt={bar.caption} /></div></>}
		<h3>Information</h3><dl>
			<div><dt>Playstyle</dt><dd>{hammer.playstyle}</dd></div>
			<div><dt>Found in</dt><dd><a href={unlock.href}>{getWikiSection(unlock.section)?.title}</a></dd></div>
			<div><dt>{hammer.startsAvailable ? "Upgrade cost" : "Unlock cost"}</dt><dd><CurrencyAmount amount={upgrade.cost} currency={upgrade.currency} /></dd></div>
		</dl><h3>At a glance</h3><dl>{hammer.stats.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{formatWikiFact(fact)}</dd></div>)}</dl>
	</aside>;
}
