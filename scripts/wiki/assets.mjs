import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { loadImage } from "@napi-rs/canvas";

export function assetPipeline({ game, assets, sources }) {
	const history = execFileSync("git", ["-C", game, "log", "--format=%x1e%H%x1f%an%x1f%s%n%b%x1f", "--name-only", "--", "assets/visual"], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
	const files = new Map();
	for (const [order, entry] of history.split("\x1e").slice(1).entries()) {
		const [revision, author, message, paths] = entry.split("\x1f");
		const commit = { revision, author, message: message.trim(), order };
		for (const file of paths.trim().split("\n").filter(Boolean)) {
			if (!files.has(file)) files.set(file, { latest: commit, ai: null, lara: null });
			const record = files.get(file);
			if (!record.ai && /gpt[- ]?image|openai|dall[·-]?e|midjourney|ai[- ]generated|smashable_sheet\.py/i.test(message)) record.ai = commit;
			if (!record.lara && /\blara\b/i.test(`${author}\n${message}`)) record.lara = commit;
		}
	}
	const included = new Map();
	const excluded = new Map();
	const replacements = {};

	async function copy(relative, destination = `game/${relative.replace(/^assets\/visual\//, "")}`) {
		if (included.has(relative)) return included.get(relative);
		const history = files.get(relative);
		const smashable = relative.startsWith("assets/visual/smashables/");
		const evidence = history?.ai ?? (smashable ? { order: Infinity, message: "mechanics/forge/smashables/smashable.gd identifies the sheet pipeline as gpt-image through tools/smashable_sheet.py." } : null);
		const replacement = history?.lara && evidence && history.lara.order < evidence.order ? history.lara : null;
		const bytes = await readFile(path.join(game, relative));
		let reason = null;
		if (evidence && !replacement) reason = evidence.message;
		if (relative.startsWith("assets/visual/placeholders/") || /^\w+\([^)]*\): .*\bplaceholders?\b/i.test(history?.latest.message.split("\n")[0] ?? "")) reason = `Placeholder art: ${history?.latest.message.split("\n")[0] ?? relative}`;
		if (replacement) {
			const approved = execFileSync("git", ["-C", game, "show", `${history.latest.revision}:${relative}`], { maxBuffer: 16 * 1024 * 1024 });
			if (!approved.equals(bytes)) reason = "Working-copy bytes differ from the committed human-art replacement.";
			else replacements[relative] = replacement;
		}
		if (reason) {
			excluded.set(relative, { source: relative, commit: history?.latest ?? null, reason });
			await rm(path.join(assets, destination), { force: true });
			return null;
		}
		const sha256 = createHash("sha256").update(bytes).digest("hex");
		const target = path.join(assets, destination);
		await mkdir(path.dirname(target), { recursive: true });
		await writeFile(target, bytes);
		sources.set(relative, sha256);
		const dimensions = relative.endsWith(".png") ? await loadImage(bytes) : null;
		let provenance = "game-original";
		if (relative.startsWith("assets/visual/skill_icons/")) provenance = "asset-pack";
		if (replacement) provenance = "lara";
		const record = {
			src: `/wiki/hammerbound/assets/${destination}`, source: relative,
			width: dimensions?.width ?? null, height: dimensions?.height ?? null, sha256,
			provenance,
			commit: history?.latest ?? null,
			reason: replacement ? "Lara's per-file replacement is newer than the AI-art evidence." : "No AI-generation evidence in the file history; native game or asset-pack artwork.",
		};
		included.set(relative, record);
		return record;
	}

	async function composite(destination, canvas, layers) {
		const bytes = canvas.toBuffer("image/png");
		const target = path.join(assets, destination);
		await mkdir(path.dirname(target), { recursive: true });
		await writeFile(target, bytes);
		return {
			src: `/wiki/hammerbound/assets/${destination}`, source: layers.map((layer) => layer.source).join(" + "),
			width: canvas.width, height: canvas.height, sha256: createHash("sha256").update(bytes).digest("hex"),
			provenance: layers.some((layer) => layer.provenance === "lara") ? "lara" : layers.some((layer) => layer.provenance === "asset-pack") ? "asset-pack" : "game-original",
			commit: null,
			reason: "Composited by the wiki generator from the listed game sprites.",
		};
	}

	function load(record) {
		return loadImage(path.join(assets, record.src.replace("/wiki/hammerbound/assets/", "")));
	}

	async function save(output) {
		await writeFile(path.join(output, "asset-allowlist.json"), `${JSON.stringify(replacements, null, 2)}\n`);
		await writeFile(path.join(output, "assets.json"), `${JSON.stringify({ included: [...included.values()], excluded: [...excluded.values()] }, null, 2)}\n`);
	}

	return { copy, composite, load, save };
}
