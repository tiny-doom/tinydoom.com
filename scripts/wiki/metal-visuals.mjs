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

function swordPainter(sheet, hilts, regions) {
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
	const paint = (context, bumps) => {
		context.imageSmoothingEnabled = false;
		context.drawImage(hilts, hiltX, hiltY, hiltWidth, hiltHeight, 0, Math.round(tileOffset + tileHeight / 2 - hiltHeight / 2), hiltWidth, hiltHeight);
		const covered = bumps.map((bump) => [bladeX + bump.at * tileWidth, bladeX + bump.at * tileWidth + bumpWidth]);
		for (let tile = 0; tile < TILES; tile++) {
			for (let column = 0; column < tileWidth; column++) {
				const x = bladeX + tile * tileWidth + column;
				if (covered.some(([from, to]) => x >= from && x < to)) continue;
				context.drawImage(sheet, tileX + column, tileY, 1, tileHeight, x, tileOffset, 1, tileHeight);
			}
		}
		context.drawImage(sheet, pointX, pointY, pointWidth, tileHeight, bladeX + TILES * tileWidth, tileOffset, pointWidth, tileHeight);
		for (const bump of bumps) {
			const x = bladeX + bump.at * tileWidth;
			context.drawImage(sheet, bumpX + bump.frame * regions.step, bumpY, bumpWidth, bumpHeight, x, top + (bump.lift ?? 0), bumpWidth, bumpHeight);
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
		painter.paint(context, frame.bumps);
		context.restore();
	});
	const asset = await images.composite(`metals/${name}.png`, canvas, layers);
	return { src: asset.src, frameWidth: painter.width, frameHeight: painter.height, frames: frames.length, fps };
}

export async function metalVisuals({ images, sheets, hilts, regions }) {
	const hilt = await images.load(hilts);
	const visuals = {};
	const painterFor = async (metal) => swordPainter(await images.load(sheets[metal]), hilt, regions);
	const nightsilver = await painterFor("nightsilver");
	const breathe = (at) => [0, 1, 0, 1].map((lift) => ({ bumps: [{ at, frame: 0, lift, health: 0.7 }] }));
	const duck = (at) => [1, 2, 3, 4].map((frame) => ({ bumps: [{ at, frame }] }));
	const rise = (at) => [3, 2, 1].map((frame) => ({ bumps: [{ at, frame }] }));
	visuals.nightsilver = await strip(images, "nightsilver-living-bump", nightsilver, [...breathe(2), ...duck(2), ...rise(9), ...breathe(9), ...duck(9), ...rise(2)], 6, [sheets.nightsilver, hilts]);
	const voidstone = await painterFor("voidstone");
	const spots = [1, 8, 4, 10, 2, 6];
	const frames = [];
	for (const at of spots) {
		for (const frame of [3, 2, 1, 0, 0, 0]) frames.push({ bumps: [{ at, frame }] });
		frames.push({ bumps: [{ at, frame: 4 }] });
	}
	visuals.voidstone = await strip(images, "voidstone-bumpocalypse", voidstone, frames, 6, [sheets.voidstone, hilts]);
	return visuals;
}
