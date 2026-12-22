import Image from "next/image";
import type { WikiAsset, WikiTooltip } from "../../catalog.types";
import { inlineSpriteScale } from "../../lib/inline-sprite-scale";

export function WikiSprite({ asset, scale = 1 }: { asset: WikiAsset | null; scale?: number }) {
	if (!asset?.width || !asset.height) return null;
	const frame = asset.frame ?? { x: 0, y: 0, width: asset.width, height: asset.height };
	return <span className="classic-sprite" style={{ width: frame.width * scale, height: frame.height * scale }}><Image src={asset.src} width={asset.width * scale} height={asset.height * scale} alt="" unoptimized style={{ left: -frame.x * scale, top: -frame.y * scale, maxWidth: "none" }} /></span>;
}

export function CatalogItem({ entry }: { entry: WikiTooltip }) {
	const width = entry.icon?.frame?.width ?? entry.icon?.width;
	const height = entry.icon?.frame?.height ?? entry.icon?.height;
	const size = Math.max(width ?? 0, height ?? 0);
	return <span className="classic-item-wrap"><a className="classic-item" href={entry.href}>{width && height && <span className="classic-inline-icon"><WikiSprite asset={entry.icon} scale={inlineSpriteScale(width, height)} /></span>}<span>{entry.title}</span></a><span className="classic-tooltip game-card" role="tooltip"><strong>{entry.title}</strong><WikiSprite asset={entry.icon} scale={size ? Math.max(1, Math.floor(96 / size)) : 1} />{entry.summary && <span>{entry.summary}</span>}</span></span>;
}
