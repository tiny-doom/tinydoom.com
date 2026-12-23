import Image from "next/image";
import type { WikiPage } from "../../catalog.types";
import { getCapture } from "../../lib/captures";
import { getWikiPageById } from "../../lib/catalog";
import { FittedSprite, SpriteAnimation, WikiSprite, sheetAnimation } from "./catalog-item";

const SHEET_BUTTONS = ["Left", "Left", "Right", "Left"];

function WikiText({ text, page }: { text: string; page?: WikiPage }) {
	return text.split(/(\[\[[^\]]+\]\](?:×\d+)?)/).map((part, index) => {
		const element = part.match(/^\[\[element:(\w+)\]\](?:×(\d+))?$/);
		if (element) {
			const asset = page?.elements?.[element[1]];
			if (!asset) throw new Error(`Wiki copy uses a missing element glyph: ${element[1]}`);
			return <span className="classic-glyph" key={index} aria-label={element[2] ? `${element[2]} ${element[1]}` : element[1]}><span className="classic-glyph-chip"><WikiSprite asset={asset} scale={1} /></span>{element[2] && <b>×{element[2]}</b>}</span>;
		}
		const link = part.match(/^\[\[([^|\]]+)\|([^\]]+)\]\]$/);
		if (!link) return part;
		const target = getWikiPageById(link[1]);
		if (!target) throw new Error(`Wiki copy links to a missing page: ${link[1]}`);
		return <a href={target.href} key={index}>{link[2]}</a>;
	});
}

export function CaptureFigure({ id, side = false }: { id: string; side?: boolean }) {
	const capture = getCapture(id);
	if (!capture) return null;
	const media = capture.animation ?? capture.still;
	return <figure className={`classic-capture${side ? " classic-capture-side" : ""}`}><span className="classic-capture-frame"><img src={media.src} width={media.width} height={media.height} alt={capture.caption} />{media === capture.still && capture.callouts.map((callout) => <span className="classic-callout" key={callout.label} style={{ left: `${(callout.x / media.width) * 100}%`, top: `${(callout.y / media.height) * 100}%` }}>{callout.label}</span>)}</span><figcaption>{capture.caption}</figcaption></figure>;
}

function CrescendoSheet() {
	return <div className="classic-rhythm-example"><div className="classic-note-staff">{SHEET_BUTTONS.map((button, index) => <span className={`classic-note ${button === "Right" ? "classic-red-note" : ""}`} key={index}><i /><small>{button}</small></span>)}</div><span className="classic-rhythm-legend"><i className="blue-dot" />Blue: left click <i className="red-dot" />Red: right click</span></div>;
}

function Bar({ bar }: { bar: { src: string; width: number; height: number } }) {
	const scale = Math.max(1, Math.floor(420 / bar.width));
	return <p className="classic-hex-bar"><Image src={bar.src} width={bar.width * scale} height={bar.height * scale} alt="" unoptimized /></p>;
}

function hudBar(page: WikiPage) {
	return getCapture(`${page.capture}-bar`)?.still ?? page.hammer?.bar;
}

function StaticVisual({ page }: { page: WikiPage }) {
	if (page.visual === "sheet") return <CrescendoSheet />;
	if (page.hammer || page.section === "smashing" || (page.capture && getCapture(page.capture))) return null;
	const animation = page.animation ?? sheetAnimation(page.icon);
	if (animation) return <figure className="classic-capture"><span className="classic-capture-frame classic-capture-sprite"><SpriteAnimation animation={animation} scale={Math.max(1, Math.min(4, Math.floor(520 / animation.frameWidth)))} /></span></figure>;
	if (page.icon && !page.hammer) return <figure className="classic-capture"><span className="classic-capture-frame classic-capture-sprite"><FittedSprite asset={page.icon} box={160} maxScale={4} /></span></figure>;
	return null;
}

export function MechanicVisual({ page }: { page: WikiPage }) {
	return <><StaticVisual page={page} />{page.capture && <CaptureFigure id={page.capture} />}</>;
}

export function MechanicBody({ page }: { page: WikiPage }) {
	return page.paragraphs?.map((paragraph) => <p key={paragraph}><WikiText text={paragraph} /></p>);
}

export function MechanicSections({ page }: { page: WikiPage }) {
	return page.sections?.map((section, index) => {
		const bar = section.hud ? hudBar(page) : section.bar;
		return <section className="classic-section classic-mechanic" id={`mechanic-${index + 1}`} key={section.title}><h2>{section.title}</h2>{[section.capture, ...(section.captures ?? [])].filter((id): id is string => Boolean(id)).map((id) => <CaptureFigure id={id} side key={id} />)}{bar && <Bar bar={bar} />}<p><WikiText text={section.text} page={page} /></p></section>;
	});
}
