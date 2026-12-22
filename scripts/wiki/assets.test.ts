import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { assetPipeline } from "./assets.mjs";

test("copies sourced bytes, rejects AI art and requires committed human replacements", async () => {
	const directory = await mkdtemp(path.join(tmpdir(), "wiki-assets-"));
	const game = path.join(directory, "game");
	const assets = path.join(directory, "public");
	const sources = new Map<string, string>();
	const native = "assets/visual/native.bin";
	const sheet = "assets/visual/smashables/bee.bin";
	const git = (...args: string[]) => execFileSync("git", ["-C", game, ...args], { encoding: "utf8" });
	const commit = (author: string, message: string) => {
		git("add", "assets");
		git("-c", `user.name=${author}`, "-c", "user.email=wiki@example.invalid", "-c", "commit.gpgsign=false", "commit", "-m", message);
	};
	try {
		await mkdir(path.join(game, "assets/visual/smashables"), { recursive: true });
		git("init", "--quiet");
		await writeFile(path.join(game, native), "native artwork");
		commit("Artist", "Draw native artwork");
		await writeFile(path.join(game, sheet), "AI placeholder");
		commit("Artist", "AI-generated sheet");
		const initial = assetPipeline({ game, assets, sources });
		const record = await initial.copy(native);
		expect(await readFile(path.join(assets, "game/native.bin"), "utf8")).toBe("native artwork");
		expect(record?.sha256).toBe(createHash("sha256").update("native artwork").digest("hex"));
		expect(sources.get(native)).toBe(record?.sha256);
		expect(await initial.copy(sheet)).toBeNull();

		await writeFile(path.join(game, sheet), "hand-drawn replacement");
		commit("Lara", "Draw bee replacement");
		const replaced = assetPipeline({ game, assets, sources });
		expect((await replaced.copy(sheet))?.provenance).toBe("lara");
		const target = path.join(assets, "game/smashables/bee.bin");
		expect(await readFile(target, "utf8")).toBe("hand-drawn replacement");

		await writeFile(path.join(game, sheet), "uncommitted changes");
		const dirty = assetPipeline({ game, assets, sources });
		expect(await dirty.copy(sheet)).toBeNull();
		await expect(readFile(target)).rejects.toMatchObject({ code: "ENOENT" });
		await dirty.save(directory);
		const manifest = JSON.parse(await readFile(path.join(directory, "assets.json"), "utf8"));
		expect(manifest.excluded[0].source).toBe(sheet);
	} finally {
		await rm(directory, { recursive: true, force: true });
	}
});
