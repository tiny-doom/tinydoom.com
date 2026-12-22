import type { CSSProperties } from "react";
import type { WikiAnimation, WikiAsset, WikiPage } from "../../catalog.types";
import { getCapture } from "../../lib/captures";
import { getWikiPageById } from "../../lib/catalog";

const ELEMENTS = { frost: 0, fire: 1, magic: 2 };
const ELEMENT_SIZE = { width: 14, height: 13 };

export function SpriteAnimation({ animation, scale }: { animation: WikiAnimation; scale: number }) {
	const width = animation.frameWidth * scale;
	const style = { width, height: animation.frameHeight * scale, backgroundImage: `url(${animation.src})`, backgroundSize: `${width * animation.frames}px ${animation.frameHeight * scale}px`, "--strip": `${-width * animation.frames}px`, animation: `classic-sprite-play ${animation.frames / animation.fps}s steps(${animation.frames}) infinite` } as CSSProperties;
	return <span className="classic-sprite-animation" style={style} role="img" aria-hidden="true" />;
}

export function sheetAnimation(asset: WikiAsset | null): WikiAnimation | null {
	if (!asset?.frame || !asset.width || !asset.height) return null;
	const frames = Math.round(asset.width / asset.frame.width);
	return frames > 1 ? { src: asset.src, frameWidth: asset.frame.width, frameHeight: asset.frame.height, frames, fps: 4 } : null;
}

export function CaptureFigure({ id, still = false }: { id: string; still?: boolean }) {
	const capture = getCapture(id);
	if (!capture) return null;
	const media = still || !capture.animation ? capture.still : capture.animation;
	return <figure className="classic-capture"><span className="classic-capture-frame"><img src={media.src} width={media.width} height={media.height} alt={capture.caption} />{media === capture.still && capture.callouts.map((callout) => <span className="classic-callout" key={callout.label} style={{ left: `${(callout.x / media.width) * 100}%`, top: `${(callout.y / media.height) * 100}%` }}>{callout.label}</span>)}</span><figcaption>{capture.caption}</figcaption></figure>;
}

export function ElementStack({ element, count }: { element: keyof typeof ELEMENTS; count: number }) {
	return <span className="classic-element-stack" aria-label={`${count} ${element}`}>{Array.from({ length: count }, (_, index) => <i key={index} style={{ backgroundPosition: `${-ELEMENTS[element] * ELEMENT_SIZE.width * 3}px 0` }} />)}</span>;
}

export function MechanicVisual({ page }: { page: WikiPage }) {
	if (page.capture && getCapture(page.capture)) return <CaptureFigure id={page.capture} />;
	const animation = page.animation ?? (page.section === "smashing" ? sheetAnimation(page.icon) : null);
	if (!animation) return null;
	const scale = Math.max(1, Math.min(4, Math.floor(560 / animation.frameWidth)));
	return <figure className="classic-capture"><span className="classic-capture-frame classic-capture-sprite"><SpriteAnimation animation={animation} scale={scale} /></span></figure>;
}

function WikiText({ text }: { text: string }) {
	return text.split(/(\[\[[^\]]+\]\])/).map((part, index) => {
		const link = part.match(/^\[\[([^|\]]+)\|([^\]]+)\]\]$/);
		if (!link) return part;
		const target = getWikiPageById(link[1]);
		if (!target) throw new Error(`Wiki copy links to a missing page: ${link[1]}`);
		return <a href={target.href} key={index}>{link[2]}</a>;
	});
}

export function MechanicSteps({ page }: { page: WikiPage }) {
	if (!page.steps?.length) return null;
	return <section className="classic-section" id="how-it-works"><h2>How it works</h2><ol className="classic-steps">{page.steps.map((step) => <li key={step}><WikiText text={step} /></li>)}</ol></section>;
}

export function MechanicSections({ page }: { page: WikiPage }) {
	return page.sections?.map((section, index) => <section className="classic-section" id={`mechanic-${index + 1}`} key={section.title}><h2>{section.title}</h2>{section.stacks && <p className="classic-element-row">{section.stacks.map((stack) => <ElementStack element={stack.element} count={stack.count} key={stack.element} />)}</p>}<p>{section.text}</p>{[section.capture, ...(section.captures ?? [])].filter((id): id is string => Boolean(id)).map((id) => <CaptureFigure id={id} key={id} />)}</section>);
}
