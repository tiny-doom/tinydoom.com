import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { assetPipeline } from "./assets.mjs";
import { generateCatalog } from "./catalog.mjs";
import { buildSearchIndex } from "./search-index.mjs";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const commonGit = path.resolve(site, execFileSync("git", ["-C", site, "rev-parse", "--git-common-dir"], { encoding: "utf8" }).trim());
const game = path.resolve(process.argv[2] ?? path.join(commonGit, "../../hammerbound"));
const output = path.join(site, "src/domain/hammerbound-wiki/generated");
const assets = path.join(site, "public/wiki/hammerbound/assets");
const sourceFiles = new Map();
await mkdir(output, { recursive: true });
await mkdir(assets, { recursive: true });
const images = assetPipeline({ game, assets, sources: sourceFiles });

async function source(relative) {
	const bytes = await readFile(path.join(game, relative));
	sourceFiles.set(relative, createHash("sha256").update(bytes).digest("hex"));
	return bytes.toString();
}

function capture(text, pattern) {
	const result = text.match(pattern)?.[1];
	if (result === undefined) throw new Error(`Source field not found: ${pattern}`);
	return result;
}

function constant(text, name) {
	return Number(capture(text, new RegExp(`const ${name}(?::[^=\\n]+)?\\s*:?=\\s*(-?[\\d.]+)`)));
}

function node(text, name) {
	return capture(text, new RegExp(`\\[node name="${name}"[^\\n]*\\]\\n([\\s\\S]*?)(?=\\n\\[|$)`));
}

function field(text, name) {
	return capture(text, new RegExp(`^${name} = "([^"]+)"`, "m"));
}

async function copy(relative, name = path.basename(relative)) {
	return (await images.copy(relative, name))?.src ?? "/wiki/hammerbound/assets/neutral.png";
}

const style = await source("mechanics/forge/hammers/crescendo/crescendo.gd");
const sheet = await source("mechanics/forge/hammers/crescendo/crescendo_sheet.gd");
const upgrades = await source("levels/upgrade_tree.tscn");
const remembered = await source("mechanics/upgrade_tree/void_tree_nodes.tscn");
const hammers = await source("docs/hammers.md");
const metals = await source("docs/metals.md");
const crescendoNode = node(upgrades, "Crescendo");
const voidNode = node(remembered, "CrescendodaCapo");
const hammerDocs = capture(hammers, /### 🎶 Crescendo[^\n]*\n([\s\S]*?)(?=\n###)/);
const summary = capture(hammerDocs, /^(.+?)\s*\(`/).replaceAll("**", "");
const comments = style.split("\n").filter((line) => line.startsWith("##")).map((line) => line.replace(/^## ?/, "")).join(" ");
const sheetComments = sheet.split("\n").slice(0, 18).filter((line) => line.startsWith("##")).map((line) => line.replace(/^## ?/, "")).join(" ");

const paletteBytes = await readFile(path.join(game, "assets/visual/palette.aseprite"));
sourceFiles.set("assets/visual/palette.aseprite", createHash("sha256").update(paletteBytes).digest("hex"));
const palette = [];
let frameOffset = 128;
while (frameOffset < paletteBytes.length) {
	const frameSize = paletteBytes.readUInt32LE(frameOffset);
	const oldCount = paletteBytes.readUInt16LE(frameOffset + 6);
	const chunkCount = oldCount === 0xffff ? paletteBytes.readUInt32LE(frameOffset + 12) : oldCount;
	let offset = frameOffset + 16;
	for (let chunk = 0; chunk < chunkCount; chunk++) {
		const size = paletteBytes.readUInt32LE(offset);
		if (paletteBytes.readUInt16LE(offset + 4) === 0x2019) {
			const first = paletteBytes.readUInt32LE(offset + 10);
			const last = paletteBytes.readUInt32LE(offset + 14);
			let entry = offset + 26;
			for (let index = first; index <= last; index++) {
				const flags = paletteBytes.readUInt16LE(entry);
				palette[index] = `#${paletteBytes.subarray(entry + 2, entry + 5).toString("hex")}`;
				entry += 6;
				if (flags & 1) entry += 2 + paletteBytes.readUInt16LE(entry);
			}
		}
		offset += size;
	}
	frameOffset += frameSize;
}
if (!palette.length) throw new Error("Game palette contains no palette chunk");

const neutral = createCanvas(32, 32);
const neutralContext = neutral.getContext("2d");
neutralContext.fillStyle = palette[39];
neutralContext.fillRect(8, 7, 16, 18);
neutralContext.clearRect(8, 7, 3, 3);
neutralContext.clearRect(21, 22, 3, 3);
await writeFile(path.join(assets, "neutral.png"), neutral.toBuffer("image/png"));

const art = {};
for (const [name, relative] of Object.entries({
	logo: "assets/visual/branding/hammerbound_logo.png",
	frame: "assets/visual/ui/skilltree_tooltip_frame.png",
	fontBody: "assets/visual/fonts/Pixellari.ttf",
	fontHeading: "assets/visual/fonts/Retrobit.ttf",
	crescendo: "assets/visual/skill_icons/normal/small/hammer/hammer_steel.png",
	mithril: "assets/visual/skill_icons/normal/large/ingots/ingot_mithril.png",
	copper: "assets/visual/skill_icons/normal/small/ingots/ingots_copper.png",
	steel: "assets/visual/skill_icons/normal/large/ingots/ingot_steel.png",
	gold: "assets/visual/skill_icons/normal/large/ingots/ingot_gold.png",
	hex: "assets/visual/skill_icons/void/small/hammer/hammer_nightsilver.png",
	coup: "assets/visual/skill_icons/void/small/hammer/hammer_kingsbane.png",
	singularity: "assets/visual/skill_icons/void/small/hammer/hammer_void.png",
	pennyroyal: "assets/visual/skill_icons/normal/small/hammer/hammer_copper.png",
	wildfire: "assets/visual/skill_icons/normal/small/hammer/hammer_mithril.png",
	voidCrescendo: "assets/visual/skill_icons/void/small/hammer/hammer_crescendo_remembered.png",
	marbleSheet: "assets/visual/ui/marbles_round_small.png",
	wall: "assets/visual/forge/wall.png",
	anvil: "assets/visual/forge/anvil.png",
	floor: "assets/visual/forge/floor.png",
	furnace: "assets/visual/forge/furnace.png",
	flames: "assets/visual/forge/furnace_flames.png",
	ingots: "assets/visual/forge/ingots.png",
	shadows: "assets/visual/forge/shadows.png",
	log: "assets/visual/forge/log.png",
	stone: "assets/visual/skill_tree/bg_normal.png",
	sparkles: "assets/visual/skill_tree/sparkles_dark_bg.png",
	glyph: "assets/visual/skill_tree/glyphs/glyph_big_1.png",
	glyphSmall: "assets/visual/skill_tree/glyphs/glyph01.png",
	nodeFrame: "assets/visual/skill_icons/normal/small/frames/frame_iron.png",
	staffSheet: "assets/visual/ui/sheet_notes_scrolling.png",
	rollersSheet: "assets/visual/ui/sheet_notes_top.png",
	notes: "assets/visual/ui/notes_charcoal.png",
	heads: "assets/visual/hammer/hammer_heads.png",
	handle: "assets/visual/hammer/hammer_handle.png",
	clef: "assets/visual/hammer/crescendo_clef.png",
})) art[name] = await copy(relative);

async function image(name) {
	return loadImage(path.join(assets, path.basename(art[name])));
}

const baseScene = await source("mechanics/forge/hammers/hammer.tscn");
const crescendoScene = await source("mechanics/forge/hammers/crescendo/crescendo.tscn");
const heads = await image("heads");
const handle = await image("handle");
const clef = await image("clef");
const frameCount = Number(capture(baseScene, /^hframes = (\d+)/m));
const frame = Number(capture(crescendoScene, /^frame = (\d+)/m));
const headWidth = heads.width / frameCount;
const handleRegion = capture(node(baseScene, "Handle"), /region_rect = Rect2\(([^)]+)\)/).split(",").map(Number);
const headPosition = capture(node(baseScene, "Head"), /position = Vector2\(([^)]+)\)/).split(",").map(Number);
const headOffset = capture(node(baseScene, "Head"), /offset = Vector2\(([^)]+)\)/).split(",").map(Number);
const handleOffset = capture(node(baseScene, "Handle"), /offset = Vector2\(([^)]+)\)/).split(",").map(Number);
const headLeft = headPosition[0] + headOffset[0] - headWidth / 2;
const headTop = headPosition[1] - heads.height / 2;
const handleLeft = handleOffset[0] - handleRegion[2] / 2;
const left = Math.min(headLeft, handleLeft);
const top = Math.min(headTop, handleOffset[1] - handleRegion[3] / 2);
const hammerCanvas = createCanvas(handleRegion[2], heads.height);
const hammerContext = hammerCanvas.getContext("2d");
hammerContext.imageSmoothingEnabled = false;
hammerContext.drawImage(handle, ...handleRegion, handleLeft - left, handleOffset[1] - handleRegion[3] / 2 - top, handleRegion[2], handleRegion[3]);
hammerContext.drawImage(heads, headWidth * frame, 0, headWidth, heads.height, headLeft - left, headTop - top, headWidth, heads.height);
hammerContext.drawImage(clef, headLeft - left, headTop - top);
await writeFile(path.join(assets, "crescendo-composite.png"), hammerCanvas.toBuffer("image/png"));
art.hammer = "/wiki/hammerbound/assets/crescendo-composite.png";

const marbleSheet = await image("marbleSheet");
const marbleFrames = Number(capture(await source("mechanics/currency/pebble.tscn"), /^hframes = (\d+)/m));
const marbleSize = marbleSheet.width / marbleFrames;
const marbleCanvas = createCanvas(marbleSize, marbleSheet.height);
marbleCanvas.getContext("2d").drawImage(marbleSheet, 0, 0, marbleSize, marbleSheet.height, 0, 0, marbleSize, marbleSheet.height);
await writeFile(path.join(assets, "marble.png"), marbleCanvas.toBuffer("image/png"));
art.marble = "/wiki/hammerbound/assets/marble.png";

const staffCanvas = createCanvas(125, 51);
const staffContext = staffCanvas.getContext("2d");
staffContext.drawImage(await image("staffSheet"), 0, 0, 125, 51, 0, 0, 125, 51);
staffContext.drawImage(await image("rollersSheet"), 0, 0, 125, 51, 0, 0, 125, 51);
await writeFile(path.join(assets, "staff.png"), staffCanvas.toBuffer("image/png"));
art.staff = "/wiki/hammerbound/assets/staff.png";

const noteCanvas = createCanvas(8, 12);
noteCanvas.getContext("2d").drawImage(await image("notes"), 16, 0, 8, 12, 0, 0, 8, 12);
await writeFile(path.join(assets, "note.png"), noteCanvas.toBuffer("image/png"));
art.note = "/wiki/hammerbound/assets/note.png";

const forgeScene = await source("levels/forge.tscn");
const furnaceScene = await source("mechanics/forge/furnace.tscn");
const anvilScene = await source("mechanics/forge/anvil.tscn");
const ingotScene = await source("mechanics/forge/ingots.tscn");
const rectangle = (scene, name) => capture(node(scene, name), /region_rect = Rect2\(([^)]+)\)/).split(",").map(Number);
const furnace = await image("furnace");
const furnaceFrames = Number(capture(node(furnaceScene, "Inner"), /^hframes = (\d+)/m));
const furnaceWidth = furnace.width / furnaceFrames;
const furnaceCanvas = createCanvas(furnaceWidth, furnace.height);
const furnaceContext = furnaceCanvas.getContext("2d");
furnaceContext.imageSmoothingEnabled = false;
const drawFurnaceLayer = (name) => {
	const frame = Number(node(furnaceScene, name).match(/^frame = (\d+)/m)?.[1] ?? 0);
	furnaceContext.drawImage(furnace, frame * furnaceWidth, 0, furnaceWidth, furnace.height, 0, 0, furnaceWidth, furnace.height);
};
drawFurnaceLayer("Inner");
const fireRegion = capture(furnaceScene, /\[sub_resource type="AtlasTexture" id="AtlasTexture_4wlku"\][\s\S]*?region = Rect2\(([^)]+)\)/).split(",").map(Number);
const firePosition = capture(node(furnaceScene, "Fire"), /position = Vector2\(([^)]+)\)/).split(",").map(Number);
furnaceContext.drawImage(await image("flames"), ...fireRegion, Math.round((furnaceWidth - fireRegion[2]) / 2 + firePosition[0]), Math.round((furnace.height - fireRegion[3]) / 2 + firePosition[1]), fireRegion[2], fireRegion[3]);
drawFurnaceLayer("Top");
drawFurnaceLayer("Mantle");

const sceneCanvas = createCanvas(480, 248);
const sceneContext = sceneCanvas.getContext("2d");
sceneContext.imageSmoothingEnabled = false;
const wall = await image("wall");
const floor = await image("floor");
for (let x = 0; x < sceneCanvas.width; x += wall.width) sceneContext.drawImage(wall, x, 0);
for (let x = 0; x < sceneCanvas.width; x += floor.width) sceneContext.drawImage(floor, x, sceneCanvas.height - floor.height);
const ingots = await image("ingots");
const shadows = await image("shadows");
const drawRegion = (texture, rect, x, y) => sceneContext.drawImage(texture, ...rect, x, y, rect[2], rect[3]);
sceneContext.globalAlpha = 0.5;
drawRegion(shadows, rectangle(furnaceScene, "Shadows"), 279, 192);
drawRegion(shadows, rectangle(ingotScene, "BigShadows"), 26, 218);
drawRegion(shadows, rectangle(ingotScene, "SmallShadows"), 404, 222);
sceneContext.globalAlpha = 1;
sceneContext.drawImage(furnaceCanvas, 308, 37);
drawRegion(ingots, rectangle(ingotScene, "BigGoldIron"), 28, 174);
drawRegion(ingots, rectangle(ingotScene, "SmallGoldIron"), 405, 202);
const darkness = Number(capture(node(forgeScene, "DarknessLayer"), /modulate = Color\([^,]+, [^,]+, [^,]+, ([^)]+)\)/));
sceneContext.fillStyle = palette[10];
sceneContext.globalAlpha = darkness;
sceneContext.fillRect(0, 0, sceneCanvas.width, sceneCanvas.height);
sceneContext.globalAlpha = 1;
sceneContext.drawImage(await image("log"), 207, 209);
drawRegion(await image("anvil"), rectangle(anvilScene, "IronSolid"), 160, 178);
sceneContext.fillStyle = palette[10];
sceneContext.globalAlpha = 0.4;
sceneContext.fillRect(203, 180, hammerCanvas.width, 3);
sceneContext.globalAlpha = 1;
sceneContext.drawImage(hammerCanvas, 204, 135);
await writeFile(path.join(assets, "forge-scene.png"), sceneCanvas.toBuffer("image/png"));
art.forgeScene = "/wiki/hammerbound/assets/forge-scene.png";

const backdrop = createCanvas(480, 360);
const backdropContext = backdrop.getContext("2d");
backdropContext.imageSmoothingEnabled = false;
const sky = backdropContext.createLinearGradient(0, 0, 0, 240);
sky.addColorStop(0, palette[16]);
sky.addColorStop(0.6, palette[19]);
sky.addColorStop(1, palette[10]);
backdropContext.fillStyle = sky;
backdropContext.fillRect(0, 0, 480, 360);
const sparkles = await image("sparkles");
let seed = 27;
const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
for (let index = 0; index < 24; index++) {
	backdropContext.globalAlpha = 0.35 + random() * 0.6;
	backdropContext.drawImage(sparkles, Math.floor(random() * 480), Math.floor(random() * 180));
}
for (let y = 0; y < sceneCanvas.height; y++) {
	backdropContext.globalAlpha = Math.min(1, y / 70);
	backdropContext.drawImage(sceneCanvas, 0, y, 480, 1, 0, 112 + y, 480, 1);
}
await writeFile(path.join(assets, "wiki-backdrop.png"), backdrop.toBuffer("image/png"));
art.backdrop = "/wiki/hammerbound/assets/wiki-backdrop.png";

const achievements = await source("utils/global/achievement_manager.gd");
const data = {
	slug: "crescendo",
	title: field(crescendoNode, "title"),
	description: field(crescendoNode, "description"),
	summary,
	play: capture(sheetComments, /(Four unplayed notes arrive[\s\S]*?full opacity\.)/),
	failure: capture(comments, /(A wrong click,[\s\S]*?damages the blade\.)/),
	sequence: constant(style, "SEQUENCE_LENGTH"),
	normalDamage: constant(style, "NORMAL_DMG"),
	signatureDamage: constant(style, "CRESCENDO_DMG"),
	payoutBonus: constant(style, "CRESCENDO_PAYOUT"),
	mithrilScale: constant(style, "MITHRIL_DMG_SCALE"),
	mercyNotes: constant(style, "MERCY_NOTES"),
	lapseBeats: constant(sheet, "LAPSE_BEATS"),
	warningBeats: constant(sheet, "LAPSE_WARN_BEATS"),
	hitWindowFrames: Number(capture(sheet, /@export var hit_window_frames: float = ([\d.]+)/)),
	amplified: field(crescendoNode, "amplified_description"),
	unlockCost: Number(capture(crescendoNode, /^cost = (\d+)/m)),
	metronomeHits: Number(capture(achievements, /HUMAN_METRONOME:\s*(\d+)/)),
	amplifiedWindow: Number(capture(style, /hit_window_frames \*= ([\d.]+)/)),
	prerequisites: capture(crescendoNode, /^prerequisite_nodes = (.+)$/m).match(/NodePath\("\.\.\/([^\"]+)"\)/g).map((part) => capture(part, /\.\.\/([^\"]+)/)),
	mithril: {
		title: "Mithril",
		description: capture(metals, /\*\*Seesaw\*\*, ([^|]+)/).trim().replace(/\.$/, ""),
		play: capture(metals, /### 🟢 Mithril[^\n]*\n([^\n]+)/).replaceAll("**", ""),
	},
	spoiler: { title: field(voidNode, "title"), description: field(voidNode, "description"), cost: Number(capture(voidNode, /^cost = (\d+)/m)) },
	art,
	palette,
	sources: { revision: execFileSync("git", ["-C", game, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(), files: Object.fromEntries(sourceFiles) },
};
await writeFile(path.join(output, "crescendo.json"), `${JSON.stringify(data, null, 2)}\n`);
await writeFile(path.join(assets, "palette.css"), `:root {\n${palette.map((color, index) => `\t--hb-p${index}: ${color};`).join("\n")}\n}\n`);
const catalog = await generateCatalog({ source, images, revision: data.sources.revision, crescendo: data });
catalog.sources = Object.fromEntries(sourceFiles);
await writeFile(path.join(output, "catalog.json"), `${JSON.stringify(catalog, null, 2)}\n`);
await images.save(output);
await buildSearchIndex(output);
console.log(`Generated ${catalog.pages.length} wiki pages across ${catalog.sections.length} sections from ${sourceFiles.size} source files.`);
