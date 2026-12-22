"use client";

import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import type { WikiTree } from "../../catalog.types";

export interface SkillTreeNode {
	id: string;
	href: string;
	title: string;
	summary: string;
	cost: string;
	points: number;
	dimmed: boolean;
}

interface View {
	x: number;
	scale: number;
	width: number;
}

const BOTTOM_GAP = 16;

function loadImage(src: string) {
	return new Promise<HTMLImageElement>((resolve, reject) => {
		const image = new Image();
		image.onload = () => resolve(image);
		image.onerror = reject;
		image.src = src;
	});
}

export function SkillTreeExplorer({ tree, nodes, currencyIcon }: { tree: WikiTree; nodes: Record<string, SkillTreeNode>; currencyIcon: { src: string; frame: { x: number; y: number; width: number; height: number } } }) {
	const stage = useRef<HTMLDivElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const drag = useRef<{ x: number; viewX: number; moved: boolean } | null>(null);
	const [view, setView] = useState<View | null>(null);
	const [hovered, setHovered] = useState<string | null>(null);

	const place = useCallback((x: number, scale: number, width: number) => {
		const size = tree.width * scale;
		return Math.round(size <= width ? (width - size) / 2 : Math.min(0, Math.max(width - size, x)));
	}, [tree.width]);

	const pan = useCallback((dx: number) => {
		setView((current) => current && { ...current, x: place(current.x + dx, current.scale, current.width) });
	}, [place]);

	useEffect(() => {
		const element = stage.current;
		if (!element) return;
		const measure = () => {
			const top = element.getBoundingClientRect().top + window.scrollY;
			const scale = Math.max(1, Math.floor((window.innerHeight - top - BOTTOM_GAP) / tree.height));
			const width = element.getBoundingClientRect().width;
			setView((current) => ({ scale, width, x: place(current && current.scale === scale ? current.x : 0, scale, width) }));
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(element);
		window.addEventListener("resize", measure);
		return () => {
			observer.disconnect();
			window.removeEventListener("resize", measure);
		};
	}, [tree.height, place]);

	useEffect(() => {
		const element = stage.current;
		if (!element) return;
		const onWheel = (event: WheelEvent) => {
			const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
			if (!delta) return;
			event.preventDefault();
			pan(-delta);
		};
		element.addEventListener("wheel", onWheel, { passive: false });
		return () => element.removeEventListener("wheel", onWheel);
	}, [pan]);

	useEffect(() => {
		const context = canvas.current?.getContext("2d");
		if (!context) return;
		let cancelled = false;
		Promise.all([loadImage(tree.chain.src), tree.slab ? loadImage(tree.slab.src) : null]).then(([chain, slab]) => {
			if (cancelled) return;
			context.imageSmoothingEnabled = false;
			if (slab && tree.slab) context.drawImage(slab, tree.slab.x, tree.slab.y);
			for (const edge of tree.edges) {
				context.globalAlpha = edge.alternative ? 0.5 : 1;
				for (const [x, y, rotation, kind] of edge.links) {
					const [sx, sy, width, height] = kind === 0 ? tree.chain.ring : tree.chain.bar;
					context.save();
					context.translate(Math.round(x), Math.round(y));
					context.rotate((rotation * Math.PI) / 180);
					context.drawImage(chain, sx, sy, width, height, -Math.floor(width / 2), -Math.floor(height / 2), width, height);
					context.restore();
				}
			}
			context.globalAlpha = 1;
		});
		return () => { cancelled = true; };
	}, [tree]);

	const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
		if (!view) return;
		drag.current = { x: event.clientX, viewX: view.x, moved: false };
	};
	const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
		const start = drag.current;
		if (!start || !view) return;
		const dx = event.clientX - start.x;
		if (!start.moved && Math.abs(dx) < 4) return;
		if (!start.moved) {
			start.moved = true;
			stage.current?.setPointerCapture(event.pointerId);
			setHovered(null);
		}
		setView({ ...view, x: place(start.viewX + dx, view.scale, view.width) });
	};
	const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
		if (stage.current?.hasPointerCapture(event.pointerId)) stage.current.releasePointerCapture(event.pointerId);
		window.setTimeout(() => { drag.current = null; });
	};

	const tip = hovered && view ? tree.nodes.find((entry) => entry.id === hovered) : null;
	const tipNode = tip ? nodes[tip.id] : null;
	return <div className="classic-tree" style={{ height: view ? tree.height * view.scale : tree.height }} ref={stage} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
		<div className="classic-tree-world" style={{ width: tree.width, height: tree.height, transform: view ? `translate(${view.x}px, 0) scale(${view.scale})` : undefined, visibility: view ? "visible" : "hidden" }}>
			<canvas ref={canvas} width={tree.width} height={tree.height} />
			{tree.nodes.map((entry) => {
				const page = nodes[entry.id];
				return <a key={entry.id} href={page.href} className={`classic-tree-node${page.dimmed ? " dimmed" : ""}`} style={{ left: entry.position[0], top: entry.position[1] }} aria-label={page.title} draggable={false}
					onClick={(event) => { if (drag.current?.moved) event.preventDefault(); }}
					onPointerEnter={(event) => { if (event.pointerType === "mouse" && !drag.current?.moved) setHovered(entry.id); }}
					onPointerLeave={() => setHovered((current) => current === entry.id ? null : current)}
					onFocus={() => setHovered(entry.id)} onBlur={() => setHovered(null)}>
					{entry.layers.map((layer) => <img key={layer.src} src={layer.src} width={layer.width} height={layer.height} alt="" draggable={false} style={{ left: -layer.width / 2, top: -layer.height / 2 }} />)}
				</a>;
			})}
		</div>
		{tip && tipNode && view && <div className="classic-tree-tip game-card" role="tooltip" style={{ left: view.x + tip.position[0] * view.scale, top: (tip.position[1] - (tip.size === "large" ? 34 : 26)) * view.scale }}>
			<strong>{tipNode.title}</strong>
			<span className="classic-tree-cost"><i style={{ width: currencyIcon.frame.width, height: currencyIcon.frame.height, backgroundImage: `url(${currencyIcon.src})`, backgroundPosition: `${-currencyIcon.frame.x}px ${-currencyIcon.frame.y}px` }} />{tipNode.cost}{tipNode.points > 1 && ` · ${tipNode.points} levels`}</span>
			{tipNode.summary && <span>{tipNode.summary}</span>}
		</div>}
	</div>;
}
