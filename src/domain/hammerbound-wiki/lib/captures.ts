import type { WikiCapture } from "../catalog.types";
import captures from "../captures.json";

const catalog: Record<string, WikiCapture> = captures;

export function getCapture(id: string) {
	return Object.hasOwn(catalog, id) ? catalog[id] : undefined;
}
