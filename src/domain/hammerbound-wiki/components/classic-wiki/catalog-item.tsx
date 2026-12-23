import Image from "next/image";
import type { CSSProperties } from "react";
import type { WikiAnimation, WikiAsset, WikiTooltip } from "../../catalog.types";
import { wikiRoot } from "../../lib/catalog";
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

export function SpriteAnimation({ animation, scale }: { animation: WikiAnimation; scale: number }) {
	const width = animation.frameWidth * scale;
	const height = animation.frameHeight * scale;
	const vertical = animation.vertical === true;
	const style = {
		width,
		height,
		backgroundImage: `url(${animation.src})`,
		backgroundSize: vertical ? `${width}px ${height * animation.frames}px` : `${width * animation.frames}px ${height}px`,
		"--strip-x": vertical ? "0px" : `${-width * animation.frames}px`,
		"--strip-y": vertical ? `${-height * animation.frames}px` : "0px",
		animation: `classic-sprite-play ${animation.frames / animation.fps}s steps(${animation.frames}) infinite`,
	} as CSSProperties;
	return <span className="classic-sprite-animation" style={style} role="img" aria-hidden="true" />;
}

export function sheetAnimation(asset: WikiAsset | null): WikiAnimation | null {
	if (!asset?.frame || !asset.width || !asset.height) return null;
	const columns = Math.round(asset.width / asset.frame.width);
	const rows = Math.round(asset.height / asset.frame.height);
	if (columns * rows < 2 || (columns > 1 && rows > 1)) return null;
	return { src: asset.src, frameWidth: asset.frame.width, frameHeight: asset.frame.height, frames: columns * rows, fps: 3, vertical: rows > 1 };
}

function firstSentence(text: string) {
	return text.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? text;
}

export function AnimatedOrStill({ asset, box, maxScale, animate }: { asset: WikiAsset | null; box: number; maxScale?: number; animate: boolean }) {
	const animation = animate ? sheetAnimation(asset) : null;
	if (!animation) return <FittedSprite asset={asset} box={box} maxScale={maxScale} />;
	return <SpriteAnimation animation={animation} scale={fitSpriteScale(animation.frameWidth, animation.frameHeight, box, maxScale)} />;
}

function TooltipArt({ entry }: { entry: WikiTooltip }) {
	return <AnimatedOrStill asset={entry.icon} box={40} animate={entry.href.startsWith(`${wikiRoot}/smashing/`)} />;
}

export function CatalogItem({ entry, icon = true }: { entry: WikiTooltip; icon?: boolean }) {
	const frame = entry.icon && frameOf(entry.icon);
	return <span className="classic-item-wrap"><a className="classic-item" href={entry.href}>{icon && frame?.width && frame.height ? <span className="classic-inline-icon"><WikiSprite asset={entry.icon} scale={inlineSpriteScale(frame.width, frame.height)} /></span> : null}<span>{entry.title}</span></a><span className="classic-tooltip game-card" role="tooltip"><strong>{entry.title}</strong><TooltipArt entry={entry} />{entry.summary && <span>{firstSentence(entry.summary)}</span>}</span></span>;
}
