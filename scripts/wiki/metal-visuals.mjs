import { createCanvas } from "@napi-rs/canvas";

const TILES = 14;
const HEALTH = ["#191219", "#c0455a", "#ebf3f8"];

function firstOpaqueRow(context, x, y, width, height) {
	const pixels = context.getImageData(x, y, width, height).data;
	for (let row = 0; row < height; row++) {
		for (let column = 0; column < width; column++) if (pixels[(row * width + column) * 4 + 3]) return row;
	}
	return 0;
}

function swordPainter(sheet, hilts, regions, armor) {
	const probe = createCanvas(sheet.width, sheet.height).getContext("2d");
	probe.drawImage(sheet, 0, 0);
	const [tileX, tileY, tileWidth, tileHeight] = regions.tile;
	const [bumpX, bumpY, bumpWidth, bumpHeight] = regions.bump;
	const flat = regions.frames - 1;
	const tileTop = firstOpaqueRow(probe, tileX, tileY, tileWidth, tileHeight);
	const bumpTop = firstOpaqueRow(probe, bumpX + flat * regions.step, bumpY, bumpWidth, bumpHeight);
	const [hiltX, hiltY, hiltWidth, hiltHeight] = regions.hilt;
	const [pointX, pointY, pointWidth] = regions.point;
	const top = 6;
	const tileOffset = top + bumpTop - tileTop;
	const width = hiltWidth + TILES * tileWidth + pointWidth;
	const height = top + bumpHeight + 2;
	const bladeX = hiltWidth;
	const paint = (context, bumps, tint) => {
		context.imageSmoothingEnabled = false;
		context.drawImage(hilts, hiltX, hiltY, hiltWidth, hiltHeight, 0, Math.round(tileOffset + tileHeight / 2 - hiltHeight / 2), hiltWidth, hiltHeight);
		for (let tile = 0; tile < TILES; tile++) context.drawImage(sheet, tileX, tileY, tileWidth, tileHeight, bladeX + tile * tileWidth, tileOffset, tileWidth, tileHeight);
		context.drawImage(sheet, pointX, pointY, pointWidth, tileHeight, bladeX + TILES * tileWidth, tileOffset, pointWidth, tileHeight);
		for (const bump of bumps) {
			const x = bladeX + bump.at * tileWidth;
			context.drawImage(sheet, bumpX + bump.frame * regions.step, bumpY, bumpWidth, bumpHeight, x, top + (bump.lift ?? 0), bumpWidth, bumpHeight);
			if (tint) {
				const glow = createCanvas(bumpWidth, bumpHeight);
				const glowContext = glow.getContext("2d");
				glowContext.drawImage(sheet, bumpX + bump.frame * regions.step, bumpY, bumpWidth, bumpHeight, 0, 0, bumpWidth, bumpHeight);
				glowContext.globalCompositeOperation = "source-atop";
				glowContext.fillStyle = tint;
				glowContext.fillRect(0, 0, bumpWidth, bumpHeight);
				context.drawImage(glow, x, top + (bump.lift ?? 0));
			}
			if (armor && bump.armor !== undefined) context.drawImage(armor, 0, bump.armor * bumpHeight, bumpWidth, bumpHeight, x, top + (bump.lift ?? 0), bumpWidth, bumpHeight);
			if (bump.health !== undefined) {
				const barX = x + Math.round(bumpWidth / 2) - 9;
				context.fillStyle = HEALTH[0];
				context.fillRect(barX, 0, 18, 4);
				context.fillStyle = HEALTH[1];
				context.fillRect(barX + 1, 1, Math.round(16 * bump.health), 2);
			}
		}
	};
	return { width, height, paint, bumpWidth, tileWidth };
}

async function strip(images, name, painter, frames, fps, layers) {
	const canvas = createCanvas(painter.width * frames.length, painter.height);
	const context = canvas.getContext("2d");
	frames.forEach((frame, index) => {
		context.save();
		context.translate(index * painter.width, 0);
		painter.paint(context, frame.bumps, frame.tint);
		context.restore();
	});
	const asset = await images.composite(`metals/${name}.png`, canvas, layers);
	return { src: asset.src, frameWidth: painter.width, frameHeight: painter.height, frames: frames.length, fps };
}

export async function metalVisuals({ images, sheets, hilts, armor, regions }) {
	const hilt = await images.load(hilts);
	const visuals = {};
	const painterFor = async (metal, overlay) => swordPainter(await images.load(sheets[metal]), hilt, regions, overlay);
	const one = (frames) => frames.map((frame) => ({ bumps: [{ at: 5, frame }] }));
	visuals.copper = await strip(images, "copper-fix", await painterFor("copper"), one([0, 0, 1, 2, 3, 4, 4, 4]), 4, [sheets.copper, hilts]);
	const armorSheet = await images.load(armor);
	const plates = Math.round(armor.height / regions.bump[3]);
	visuals.steel = await strip(images, "steel-armor", await painterFor("steel", armorSheet), [...Array.from({ length: plates }, (_, plate) => ({ bumps: [{ at: 5, frame: 0, armor: plate }] })), ...one([0, 1, 2, 3, 4, 4, 4])], 4, [sheets.steel, hilts, armor]);
	visuals.gold = await strip(images, "gold-spring-back", await painterFor("gold"), one([0, 1, 2, 3, 4, 4, 4, 4, 0, 0, 1, 2, 3, 4, 4]), 5, [sheets.gold, hilts]);
	const seesaw = [[1, 3], [2, 2], [3, 1], [2, 2], [3, 2], [4, 4], [4, 4]];
	visuals.mithril = await strip(images, "mithril-seesaw", await painterFor("mithril"), seesaw.map(([left, right]) => ({ bumps: [{ at: 2, frame: left }, { at: 8, frame: right }] })), 3, [sheets.mithril, hilts]);
	const kingsbane = await painterFor("kingsbane");
	visuals.kingsbane = await strip(images, "kingsbane-evil-bump", kingsbane, [0.25, 0.5, 0.75, 0.5].map((alpha) => ({ bumps: [{ at: 5, frame: 0 }], tint: `rgba(214, 36, 64, ${alpha})` })), 4, [sheets.kingsbane, hilts]);
	const nightsilver = await painterFor("nightsilver");
	const breathe = (at) => [0, 1, 0, 1].map((lift) => ({ bumps: [{ at, frame: 0, lift, health: 0.7 }] }));
	const duck = (at) => [1, 2, 3, 4].map((frame) => ({ bumps: [{ at, frame }] }));
	const rise = (at) => [3, 2, 1].map((frame) => ({ bumps: [{ at, frame }] }));
	visuals.nightsilver = await strip(images, "nightsilver-living-bump", nightsilver, [...breathe(2), ...duck(2), ...rise(8), ...breathe(8), ...duck(8), ...rise(2)], 6, [sheets.nightsilver, hilts]);
	const voidstone = await painterFor("voidstone");
	const sequence = [[1, 9], [4, 9], [4, 11], [7, 11], [7, 2], [10, 2]];
	const frames = [];
	sequence.forEach((spots, index) => {
		frames.push({ bumps: spots.map((at) => ({ at, frame: 2 })) });
		frames.push({ bumps: spots.map((at) => ({ at, frame: 2 })) });
		const next = sequence[index + 1] ?? sequence[0];
		const gone = spots.find((spot) => !next.includes(spot));
		frames.push({ bumps: spots.map((at) => ({ at, frame: at === gone ? 4 : 2 })) });
	});
	visuals.voidstone = await strip(images, "voidstone-bumpocalypse", voidstone, frames, 4, [sheets.voidstone, hilts]);
	return visuals;
}
