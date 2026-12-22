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
	y: number;
	scale: number;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;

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
	const drag = useRef<{ x: number; y: number; viewX: number; viewY: number; moved: boolean } | null>(null);
	const [view, setView] = useState<View | null>(null);
	const [hovered, setHovered] = useState<string | null>(null);

	const clamp = useCallback((next: View): View => {
		const box = stage.current?.getBoundingClientRect();
		if (!box) return next;
		const fit = (offset: number, size: number, room: number) => size <= room ? (room - size) / 2 : Math.min(48, Math.max(room - size - 48, offset));
		return { scale: next.scale, x: Math.round(fit(next.x, tree.width * next.scale, box.width)), y: Math.round(fit(next.y, tree.height * next.scale, box.height)) };
	}, [tree.width, tree.height]);

	const zoomAt = useCallback((pointX: number, pointY: number, step: number) => {
		setView((current) => {
			if (!current) return current;
			const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, current.scale + step));
			if (next === current.scale) return current;
			const worldX = (pointX - current.x) / current.scale;
			const worldY = (pointY - current.y) / current.scale;
			return clamp({ scale: next, x: pointX - worldX * next, y: pointY - worldY * next });
		});
	}, [clamp]);

	useEffect(() => {
		const box = stage.current?.getBoundingClientRect();
		if (!box) return;
		const scale = 2;
		setView(clamp({ scale, x: 0, y: (box.height - tree.height * scale) / 2 }));
	}, [tree.height, clamp]);

	useEffect(() => {
		const element = stage.current;
		if (!element) return;
		const onWheel = (event: WheelEvent) => {
			event.preventDefault();
			const box = element.getBoundingClientRect();
			zoomAt(event.clientX - box.left, event.clientY - box.top, event.deltaY < 0 ? 1 : -1);
		};
		element.addEventListener("wheel", onWheel, { passive: false });
		return () => element.removeEventListener("wheel", onWheel);
	}, [zoomAt]);

	useEffect(() => {
		const context = canvas.current?.getContext("2d");
		if (!context) return;
		let cancelled = false;
		Promise.all([loadImage(tree.chain.src), tree.slab ? loadImage(tree.slab.src) : null]).then(([chain, slab]) => {
			if (cancelled) return;
			context.imageSmoothingEnabled = false;
			context.fillStyle = tree.sky;
			context.fillRect(0, 0, tree.width, tree.height);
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
		if (!view || (event.target as HTMLElement).closest("button")) return;
		drag.current = { x: event.clientX, y: event.clientY, viewX: view.x, viewY: view.y, moved: false };
	};
	const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
		const start = drag.current;
		if (!start || !view) return;
		const dx = event.clientX - start.x;
		const dy = event.clientY - start.y;
		if (!start.moved && Math.hypot(dx, dy) < 4) return;
		if (!start.moved) {
			start.moved = true;
			stage.current?.setPointerCapture(event.pointerId);
			setHovered(null);
		}
		setView(clamp({ scale: view.scale, x: start.viewX + dx, y: start.viewY + dy }));
	};
	const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
		if (stage.current?.hasPointerCapture(event.pointerId)) stage.current.releasePointerCapture(event.pointerId);
		window.setTimeout(() => { drag.current = null; });
	};
	const zoomCentre = (step: number) => {
		const box = stage.current?.getBoundingClientRect();
		if (box) zoomAt(box.width / 2, box.height / 2, step);
	};

	const tip = hovered && view ? tree.nodes.find((entry) => entry.id === hovered) : null;
	const tipNode = tip ? nodes[tip.id] : null;
	return <div className="classic-tree" style={{ background: tree.sky }} ref={stage} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
		<div className="classic-tree-world" style={{ width: tree.width, height: tree.height, transform: view ? `translate(${view.x}px, ${view.y}px) scale(${view.scale})` : undefined, visibility: view ? "visible" : "hidden" }}>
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
		{tip && tipNode && view && <div className="classic-tree-tip game-card" role="tooltip" style={{ left: view.x + tip.position[0] * view.scale, top: view.y + (tip.position[1] - (tip.size === "large" ? 34 : 26)) * view.scale }}>
			<strong>{tipNode.title}</strong>
			<span className="classic-tree-cost"><i style={{ width: currencyIcon.frame.width, height: currencyIcon.frame.height, backgroundImage: `url(${currencyIcon.src})`, backgroundPosition: `${-currencyIcon.frame.x}px ${-currencyIcon.frame.y}px` }} />{tipNode.cost}{tipNode.points > 1 && ` · ${tipNode.points} levels`}</span>
			{tipNode.summary && <span>{tipNode.summary}</span>}
		</div>}
		<div className="classic-tree-controls"><button type="button" onClick={() => zoomCentre(1)} aria-label="Zoom in">+</button><button type="button" onClick={() => zoomCentre(-1)} aria-label="Zoom out">−</button></div>
	</div>;
}
