export function fitSpriteScale(width: number, height: number, box: number, maxScale = Number.POSITIVE_INFINITY) {
	const size = Math.max(width, height);
	if (size <= box) return Math.min(maxScale, Math.floor(box / size));
	return 1 / Math.ceil(size / box);
}

export function inlineSpriteScale(width: number, height: number) {
	return fitSpriteScale(width, height, 32, 2);
}
