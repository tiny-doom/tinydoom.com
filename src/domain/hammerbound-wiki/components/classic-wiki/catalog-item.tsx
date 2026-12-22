import Image from "next/image";
import type { WikiAsset, WikiTooltip } from "../../catalog.types";

export function WikiSprite({ asset, scale = 1 }: { asset: WikiAsset | null; scale?: number }) {
	if (!asset?.width || !asset.height) return null;
	const frame = asset.frame ?? { x: 0, y: 0, width: asset.width, height: asset.height };
	return <span className="classic-sprite" style={{ width: frame.width * scale, height: frame.height * scale }}><Image src={asset.src} width={asset.width * scale} height={asset.height * scale} alt="" unoptimized style={{ left: -frame.x * scale, top: -frame.y * scale, maxWidth: "none" }} /></span>;
}

export function CatalogItem({ entry }: { entry: WikiTooltip }) {
	const width = entry.icon?.frame?.width ?? entry.icon?.width;
	return <span className="classic-item-wrap"><a className="classic-item" href={entry.href}><WikiSprite asset={entry.icon} /><span>{entry.title}</span></a><span className="classic-tooltip game-card" role="tooltip"><strong>{entry.title}</strong><WikiSprite asset={entry.icon} scale={width ? Math.max(1, Math.floor(96 / width)) : 1} />{entry.summary && <span>{entry.summary}</span>}</span></span>;
}
