import { expect, test } from "bun:test";
import { fitSpriteScale, inlineSpriteScale } from "./inline-sprite-scale";

test.each([
	[4, 4, 4],
	[8, 8, 4],
	[16, 24, 1],
	[32, 32, 1],
	[48, 48, 0.5],
	[64, 64, 0.5],
	[96, 48, 1 / 3],
	[84, 24, 1 / 3],
])("fits a %s by %s sprite with integer scaling steps", (width, height, scale) => {
	expect(inlineSpriteScale(width, height)).toBe(scale);
});

test.each([
	[10, 10, 12, 1],
	[4, 4, 48, 12],
	[107, 16, 112, 1],
	[74, 81, 64, 0.5],
])("fits a %s by %s sprite into a %s pixel box", (width, height, box, scale) => {
	expect(fitSpriteScale(width, height, box, 12)).toBe(scale);
});
