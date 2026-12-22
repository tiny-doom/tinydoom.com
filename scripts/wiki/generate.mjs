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
const crescendoNode = node(upgrades, "Crescendo");
const voidNode = node(remembered, "CrescendodaCapo");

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
art.hammers = {};
for (const hammer of ["pennyroyal", "crescendo", "wildfire", "hex", "coup_de_grace", "singularity"]) {
	const scene = hammer === "crescendo" ? crescendoScene : await source(`mechanics/forge/hammers/${hammer}/${hammer}.tscn`);
	const headFrame = Number(capture(node(scene, "Head"), /^frame = (\d+)/m));
	const hammerCanvas = createCanvas(handleRegion[2], heads.height);
	const hammerContext = hammerCanvas.getContext("2d");
	hammerContext.imageSmoothingEnabled = false;
	hammerContext.drawImage(handle, ...handleRegion, handleLeft - left, handleOffset[1] - handleRegion[3] / 2 - top, handleRegion[2], handleRegion[3]);
	hammerContext.drawImage(heads, headWidth * headFrame, 0, headWidth, heads.height, headLeft - left, headTop - top, headWidth, heads.height);
	if (hammer === "crescendo") hammerContext.drawImage(clef, headLeft - left, headTop - top);
	await writeFile(path.join(assets, `hammer-${hammer.replaceAll("_", "-")}.png`), hammerCanvas.toBuffer("image/png"));
	art.hammers[hammer.replaceAll("_", "-")] = { src: `/wiki/hammerbound/assets/hammer-${hammer.replaceAll("_", "-")}.png`, width: hammerCanvas.width, height: hammerCanvas.height };
}
art.hammer = art.hammers.crescendo.src;

const logo = await image("logo");
const logoCanvas = createCanvas(logo.width, logo.height);
const logoContext = logoCanvas.getContext("2d");
logoContext.drawImage(logo, 0, 0);
const logoPixels = logoContext.getImageData(0, 0, logo.width, logo.height);
const alphaAt = (x, y) => x < 0 || y < 0 || x >= logo.width || y >= logo.height ? 0 : logoPixels.data[(y * logo.width + x) * 4 + 3];
const outline = [];
for (let y = 0; y < logo.height; y++) {
	for (let x = 0; x < logo.width; x++) {
		const index = (y * logo.width + x) * 4;
		const color = `#${Buffer.from(logoPixels.data.subarray(index, index + 3)).toString("hex")}`;
		if (alphaAt(x, y) && color === palette[21] && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([dx, dy]) => !alphaAt(x + dx, y + dy))) outline.push(index);
	}
}
if (!outline.length) throw new Error("Logo outline colour not found");
for (const index of outline) logoPixels.data[index + 3] = 0;
logoContext.putImageData(logoPixels, 0, 0);

const scaledLogo = createCanvas(logo.width * 4, logo.height * 4);
const scaledLogoContext = scaledLogo.getContext("2d");
scaledLogoContext.imageSmoothingEnabled = false;
scaledLogoContext.drawImage(logoCanvas, 0, 0, scaledLogo.width, scaledLogo.height);
await writeFile(path.join(assets, "hammerbound_logo_borderless@4x.png"), scaledLogo.toBuffer("image/png"));
art.logoBorderless = "/wiki/hammerbound/assets/hammerbound_logo_borderless@4x.png";

async function studioLogo(file, factor) {
	const image = await loadImage(path.join(site, "public/logos", file));
	const canvas = createCanvas(image.width / factor, image.height / factor);
	const context = canvas.getContext("2d");
	context.imageSmoothingEnabled = false;
	context.drawImage(image, 0, 0, canvas.width, canvas.height);
	return context.getImageData(0, 0, canvas.width, canvas.height);
}
const ink = Buffer.from(palette[10].slice(1), "hex");
const light = Buffer.from(palette[21].slice(1), "hex");
const isInk = (pixels, index) => pixels.data[index + 3] && ink.equals(Buffer.from(pixels.data.subarray(index, index + 3)));
const studioText = await studioLogo("tinydoom_text.png", 5);
for (let index = 0; index < studioText.data.length; index += 4) if (isInk(studioText, index)) studioText.data.set(light, index);
const studioMark = await studioLogo("logo_x5.png", 5);
const outlined = createCanvas(studioMark.width + 2, studioMark.height + 2);
const outlinedContext = outlined.getContext("2d");
const outlinedPixels = outlinedContext.createImageData(outlined.width, outlined.height);
const markAlpha = (x, y) => x >= 0 && y >= 0 && x < studioMark.width && y < studioMark.height ? studioMark.data[(y * studioMark.width + x) * 4 + 3] : 0;
for (let y = 0; y < outlined.height; y++) {
	for (let x = 0; x < outlined.width; x++) {
		const target = (y * outlined.width + x) * 4;
		if (markAlpha(x - 1, y - 1)) outlinedPixels.data.set(studioMark.data.subarray(((y - 1) * studioMark.width + x - 1) * 4, ((y - 1) * studioMark.width + x) * 4), target);
		else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => markAlpha(x - 1 + dx, y - 1 + dy))) outlinedPixels.data.set([...light, 255], target);
	}
}
outlinedContext.putImageData(outlinedPixels, 0, 0);
await writeFile(path.join(assets, "tinydoom-mark.png"), outlined.toBuffer("image/png"));
const textCanvas = createCanvas(studioText.width, studioText.height);
textCanvas.getContext("2d").putImageData(studioText, 0, 0);
await writeFile(path.join(assets, "tinydoom-text.png"), textCanvas.toBuffer("image/png"));

const noteCanvas = createCanvas(8, 12);
noteCanvas.getContext("2d").drawImage(await image("notes"), 16, 0, 8, 12, 0, 0, 8, 12);
await writeFile(path.join(assets, "note.png"), noteCanvas.toBuffer("image/png"));
art.note = "/wiki/hammerbound/assets/note.png";

const achievements = await source("utils/global/achievement_manager.gd");
const data = {
	slug: "crescendo",
	title: field(crescendoNode, "title"),
	description: field(crescendoNode, "description"),
	sequence: constant(style, "SEQUENCE_LENGTH"),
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
