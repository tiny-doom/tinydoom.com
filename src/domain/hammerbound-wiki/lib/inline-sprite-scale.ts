export function inlineSpriteScale(width: number, height: number) {
	const size = Math.max(width, height);
	if (size <= 32) return Math.floor(32 / size);
	return 1 / Math.ceil(size / 32);
}
