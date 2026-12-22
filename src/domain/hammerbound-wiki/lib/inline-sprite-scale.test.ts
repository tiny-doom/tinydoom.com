import { expect, test } from "bun:test";
import { inlineSpriteScale } from "./inline-sprite-scale";

test.each([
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
