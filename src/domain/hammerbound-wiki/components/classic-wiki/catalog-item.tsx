import Image from "next/image";
import type { WikiAsset, WikiTooltip } from "../../catalog.types";
import { fitSpriteScale, inlineSpriteScale } from "../../lib/inline-sprite-scale";

function frameOf(asset: WikiAsset) {
	return asset.frame ?? { x: 0, y: 0, width: asset.width ?? 0, height: asset.height ?? 0 };
}

export function WikiSprite({ asset, scale = 1 }: { asset: WikiAsset | null; scale?: number }) {
	if (!asset?.width || !asset.height) return null;
	const frame = frameOf(asset);
	return <span className="classic-sprite" style={{ width: frame.width * scale, height: frame.height * scale }}><Image src={asset.src} width={asset.width * scale} height={asset.height * scale} alt="" unoptimized style={{ left: -frame.x * scale, top: -frame.y * scale, maxWidth: "none" }} /></span>;
}

export function FittedSprite({ asset, box, maxScale }: { asset: WikiAsset | null; box: number; maxScale?: number }) {
	if (!asset) return null;
	const frame = frameOf(asset);
	return <WikiSprite asset={asset} scale={fitSpriteScale(frame.width, frame.height, box, maxScale)} />;
}

export function NavIcon({ asset }: { asset: WikiAsset | null }) {
	return <span className="classic-nav-icon"><FittedSprite asset={asset} box={32} maxScale={2} /></span>;
}

function firstSentence(text: string) {
	return text.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? text;
}

export function CatalogItem({ entry, icon = true }: { entry: WikiTooltip; icon?: boolean }) {
	const frame = entry.icon && frameOf(entry.icon);
	return <span className="classic-item-wrap"><a className="classic-item" href={entry.href}>{icon && frame?.width && frame.height ? <span className="classic-inline-icon"><WikiSprite asset={entry.icon} scale={inlineSpriteScale(frame.width, frame.height)} /></span> : null}<span>{entry.title}</span></a><span className="classic-tooltip game-card" role="tooltip"><strong>{entry.title}</strong><FittedSprite asset={entry.icon} box={40} />{entry.summary && <span>{firstSentence(entry.summary)}</span>}</span></span>;
}
