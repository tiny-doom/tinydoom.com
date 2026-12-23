import path from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { sceneNodes, slug, value } from "./godot.mjs";

const ICONS = "assets/visual/skill_icons";
const LAYOUT = "ui/upgrade_tree/layout.tscn";
const NORMAL = "levels/upgrade_tree.tscn";
const VOID = "mechanics/upgrade_tree/void_tree_nodes.tscn";
const CHAIN = "mechanics/upgrade_tree/skill_chain.gd";
const PADDING = 28;
const OUTLINED_ICONS = ["assets/visual/skill_icons/void/large/darkness_grows/tinydoom_logo.png"];
const OUTLINE = [0xeb, 0xf3, 0xf8, 255];
const VOID_DARKEN = 0.45;

function vector(text) {
	return text ? text.slice(text.indexOf("(") + 1, -1).split(",").map(Number) : [0, 0];
}

function node(scene, name) {
	const entry = sceneNodes(scene).find((candidate) => candidate.name === name);
	if (!entry) throw new Error(`Scene node not found: ${name}`);
	return entry;
}

function hex(channels, factor = 1) {
	return `#${channels.slice(0, 3).map((channel) => Math.round(channel * factor * 255).toString(16).padStart(2, "0")).join("")}`;
}

function offsets(scene, seed) {
	const positions = new Map(Object.entries(seed));
	const entries = sceneNodes(scene);
	for (const entry of entries) {
		const parent = entry.parent === undefined ? null : entry.parent === "." ? "" : entry.parent;
		const full = parent === null ? "" : parent ? `${parent}/${entry.name}` : entry.name;
		const base = positions.get(parent ?? "__root__") ?? positions.get(full) ?? [0, 0];
		const own = entry.properties.position ?? [0, 0];
		positions.set(full, parent === null ? base : [base[0] + own[0], base[1] + own[1]]);
		entry.full = full;
	}
	return { entries, positions };
}

function chainLinks(from, to, spacing, sagRatio, maxSag) {
	const distance = Math.hypot(to[0] - from[0], to[1] - from[1]);
	const count = Math.max(2, Math.ceil(distance / spacing) + 1);
	const middle = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + Math.min(distance * sagRatio, maxSag)];
	return Array.from({ length: count }, (_, index) => {
		const t = index / (count - 1);
		const u = 1 - t;
		const point = [0, 1].map((axis) => u * u * u * from[axis] + 3 * u * u * t * middle[axis] + 3 * u * t * t * middle[axis] + t * t * t * to[axis]);
		const slope = [0, 1].map((axis) => 3 * u * u * (middle[axis] - from[axis]) + 6 * u * t * (middle[axis] - middle[axis]) + 3 * t * t * (to[axis] - middle[axis]));
		return [Math.round(point[0] * 10) / 10, Math.round(point[1] * 10) / 10, Math.round((Math.atan2(slope[1], slope[0]) * 180) / Math.PI + 90), index % 2];
	});
}

async function shinies(layout, normal, source) {
	const starScript = await source("mechanics/upgrade_tree/void_star.gd");
	if (starScript.match(/enum StarColor \{([^}]+)\}/)[1].split(",").length < 6) throw new Error("void_star.gd StarColor enum changed");
	const overrides = new Map(sceneNodes(normal).filter((entry) => entry.parent === "Background/SkyParallax/Shinies").map((entry) => [entry.name, entry.properties]));
	const stars = sceneNodes(layout).filter((entry) => entry.parent === "Background/SkyParallax/Shinies").map((entry) => ({ ...entry.properties, ...overrides.get(entry.name) }));
	const left = Math.min(...stars.map((star) => star.position[0])) - 24;
	const top = Math.min(...stars.map((star) => star.position[1])) - 24;
	return {
		width: Math.max(...stars.map((star) => star.position[0])) + 24 - left,
		height: Math.max(...stars.map((star) => star.position[1])) + 24 - top,
		stars: stars.map((star) => {
			const color = Number(star.star_color ?? 0);
			const [sx, sy, size] = Number(star.variant ?? 2) === 1 ? [3 * color, 6, 3] : [6 * color, 0, 6];
			return [star.position[0] - left, star.position[1] - top, sx, sy, size, Math.round((star.modulate?.[3] ?? 1) * 100) / 100];
		}),
	};
}

async function outlined(images, asset) {
	const image = await images.load(asset);
	const source = createCanvas(asset.width, asset.height);
	source.getContext("2d").drawImage(image, 0, 0);
	const pixels = source.getContext("2d").getImageData(0, 0, asset.width, asset.height);
	const alpha = (x, y) => x >= 0 && y >= 0 && x < asset.width && y < asset.height ? pixels.data[(y * asset.width + x) * 4 + 3] : 0;
	const result = source.getContext("2d").createImageData(asset.width, asset.height);
	for (let y = 0; y < asset.height; y++) {
		for (let x = 0; x < asset.width; x++) {
			const index = (y * asset.width + x) * 4;
			if (alpha(x, y)) result.data.set(pixels.data.subarray(index, index + 4), index);
			else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => alpha(x + dx, y + dy))) result.data.set(OUTLINE, index);
		}
	}
	source.getContext("2d").putImageData(result, 0, 0);
	return images.composite(`outlined/${path.basename(asset.source)}`, source, [asset]);
}

export async function buildSkillTrees({ source, images, pages }) {
	const optional = async (relative) => {
		try {
			return await images.copy(relative);
		} catch (error) {
			if (error.code === "ENOENT") return null;
			throw error;
		}
	};
	const layout = await source(LAYOUT);
	const normal = await source(NORMAL);
	const chainScript = await source(CHAIN);
	const origin = node(layout, "UpgradeNodes").properties.position;
	const voidOrigin = node(normal, "VoidTree").properties.position;
	const slabNode = node(layout, "BgNormal");
	const slabTexture = layout.match(new RegExp(`\\[ext_resource type="Texture2D"[^\\n]*path="res://([^"]+)"[^\\n]*id="${slabNode.properties.texture.match(/"([^"]+)"/)[1]}"`))[1];
	const skyChannels = value(layout.slice(layout.indexOf('[sub_resource type="Gradient" id="Gradient_dv3an"]')), "colors");
	const chain = await images.copy("assets/visual/skill_tree/chain.png");
	const spacing = value(chainScript, "link_spacing");
	const sagRatio = value(chainScript, "sag_ratio");
	const maxSag = value(chainScript, "max_sag");
	const ring = vector(chainScript.match(/RING_REGION := (Rect2\([^)]+\))/)[1]);
	const bar = vector(chainScript.match(/BAR_REGION := (Rect2\([^)]+\))/)[1]);
	const defaults = {};
	for (const size of ["small", "large"]) {
		const file = `mechanics/upgrade_tree/upgrade_node_${size}.tscn`;
		defaults[`res://${file}`] = { icon_size: size, ...node(await source(file), "UpgradeNode").properties };
	}
	const starSheet = await images.copy("assets/visual/skill_tree/sparkles_dark_bg.png");
	const pattern = await shinies(layout, normal, source);
	const trees = {};
	for (const [section, file, seed] of [["skills", NORMAL, { "": [0, 0], UpgradeNodes: origin }], ["void-skills", VOID, { __root__: [origin[0] + voidOrigin[0], origin[1] + voidOrigin[1]], "": [origin[0] + voidOrigin[0], origin[1] + voidOrigin[1]] }]]) {
		const scene = await source(file);
		const scenes = Object.fromEntries([...scene.matchAll(/\[ext_resource type="PackedScene"[^\n]*path="([^"]+)"[^\n]*id="([^"]+)"/g)].map((match) => [match[2], match[1]]));
		const { entries, positions } = offsets(scene, seed);
		const lines = scene.split("\n");
		const nodes = [];
		for (const entry of entries.filter((candidate) => candidate.properties.upgrade_id)) {
			const instance = scenes[lines[entry.line - 1].match(/instance=ExtResource\("([^"]+)"\)/)?.[1]];
			const properties = { ...defaults[instance], ...entry.properties };
			const theme = properties.icon_theme ?? (properties.void_upgrade ? "void" : "normal");
			const size = properties.icon_size;
			const shared = async (folder, name) => {
				for (const candidate of [theme, "normal", "void"]) {
					const asset = await optional(`${ICONS}/${candidate}/${size}/${folder}/${name}`);
					if (asset) return asset;
				}
				return null;
			};
			const original = properties.icon.startsWith("res://") ? await optional(properties.icon.slice(6)) : await optional(`${ICONS}/${theme}/${size}/${properties.icon}`);
			const icon = original && OUTLINED_ICONS.includes(original.source) ? await outlined(images, original) : original;
			const layers = [await shared("bgs", properties.background), icon, await shared("frames", properties.frame)].filter(Boolean).map(({ src, width, height }) => ({ src, width, height }));
			const id = `${section}/${slug(properties.upgrade_id)}`;
			const page = pages.find((candidate) => candidate.id === id);
			if (!page) throw new Error(`Skill tree node has no wiki page: ${id}`);
			if (icon !== original && page.icon?.source === original.source) page.icon = icon;
			nodes.push({ id, position: positions.get(entry.full), size, layers });
		}
		const ids = new Set(nodes.map((entry) => entry.id));
		const edges = [];
		for (const entry of nodes) {
			const page = pages.find((candidate) => candidate.id === entry.id);
			for (const relation of page.relations.filter((candidate) => (candidate.kind === "requires" || candidate.kind === "alternative") && ids.has(candidate.id))) {
				const from = nodes.find((candidate) => candidate.id === relation.id).position;
				edges.push({ from: relation.id, to: entry.id, alternative: relation.kind === "alternative", links: chainLinks(from, entry.position, spacing, sagRatio, maxSag) });
			}
		}
		const slab = section === "skills" ? await images.copy(slabTexture) : null;
		const slabRect = slab && [slabNode.properties.position[0] - slab.width / 2, slabNode.properties.position[1] - slab.height / 2, slab.width, slab.height];
		const xs = [...nodes.flatMap((entry) => [entry.position[0] - 32, entry.position[0] + 32]), ...(slabRect ? [slabRect[0], slabRect[0] + slabRect[2]] : [])];
		const ys = [...nodes.flatMap((entry) => [entry.position[1] - 32, entry.position[1] + 32]), ...(slabRect ? [slabRect[1], slabRect[1] + slabRect[3]] : [])];
		const left = Math.floor(Math.min(...xs)) - PADDING;
		const top = Math.floor(Math.min(...ys)) - PADDING;
		const scatter = (rect) => {
			const items = [];
			for (let tileX = left; tileX < Math.max(...xs) + PADDING; tileX += pattern.width) {
				for (let tileY = top; tileY < Math.max(...ys) + PADDING; tileY += pattern.height) {
					for (const [x, y, ...sprite] of pattern.stars) {
						const worldX = tileX + x;
						const worldY = tileY + y;
						if (rect && worldX > rect[0] - 4 && worldX < rect[0] + rect[2] + 4 && worldY > rect[1] - 4 && worldY < rect[1] + rect[3] + 4) continue;
						items.push([Math.round(worldX - left), Math.round(worldY - top), ...sprite]);
					}
				}
			}
			return items;
		};
		const shift = ([x, y]) => [Math.round((x - left) * 10) / 10, Math.round((y - top) * 10) / 10];
		trees[section] = {
			width: Math.ceil(Math.max(...xs)) + PADDING - left,
			height: Math.ceil(Math.max(...ys)) + PADDING - top,
			sky: hex(skyChannels, section === "skills" ? 1 : VOID_DARKEN),
			stars: { src: starSheet.src, items: scatter(slabRect) },
			slab: slab && { src: slab.src, x: slabRect[0] - left, y: slabRect[1] - top, width: slab.width, height: slab.height },
			chain: { src: chain.src, ring, bar },
			nodes: nodes.map((entry) => ({ ...entry, position: shift(entry.position) })),
			edges: edges.map((edge) => ({ ...edge, links: edge.links.map(([x, y, rotation, kind]) => [...shift([x, y]), rotation, kind]) })),
			sources: [LAYOUT, NORMAL, VOID, CHAIN].map((entry) => ({ file: path.posix.normalize(entry) })),
		};
	}
	return trees;
}
