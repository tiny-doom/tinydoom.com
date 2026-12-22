import Image from "next/image";
import type { WikiAsset, WikiTooltip } from "../../catalog.types";

export function WikiSprite({ asset, scale = 1 }: { asset: WikiAsset | null; scale?: number }) {
	if (!asset?.width || !asset.height || asset.width > 128 || asset.height > 128) return null;
	return <Image src={asset.src} width={asset.width * scale} height={asset.height * scale} alt="" unoptimized />;
}

export function CatalogItem({ entry }: { entry: WikiTooltip }) {
	return <span className="classic-item-wrap"><a className="classic-item" href={entry.href}><WikiSprite asset={entry.icon} /><span>{entry.title}</span></a><span className="classic-tooltip game-card" role="tooltip"><strong>{entry.title}</strong><WikiSprite asset={entry.icon} scale={entry.icon?.width === 32 ? 3 : 1} />{entry.summary && <span>{entry.summary}</span>}</span></span>;
}
