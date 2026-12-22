import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadImage } from "@napi-rs/canvas";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const from = path.resolve(process.argv[2] ?? path.join(os.homedir(), ".agents/artifacts/hammerbound-wiki/captures"));
const target = path.join(site, "public/wiki/hammerbound/captures");
const manifest = JSON.parse(await readFile(path.join(from, "manifest.json"), "utf8"));
await mkdir(target, { recursive: true });
const captures = {};
for (const capture of manifest.captures) {
	const files = capture.files ?? { still: capture.png, animation: capture.webp };
	for (const file of Object.values(files)) await copyFile(path.join(from, file), path.join(target, file));
	const media = (file) => file && { src: `/wiki/hammerbound/captures/${file}`, width: capture.width, height: capture.height };
	captures[`${capture.kind}-${capture.id}`] = { still: media(files.still), ...(files.animation ? { animation: media(files.animation) } : {}), caption: capture.caption, callouts: capture.callouts ?? [] };
}
for (const file of (await readdir(from)).filter((name) => /^hammer-[a-z-]+-bar\.png$/.test(name))) {
	await copyFile(path.join(from, file), path.join(target, file));
	const image = await loadImage(path.join(from, file));
	captures[file.replace(/\.png$/, "")] = { still: { src: `/wiki/hammerbound/captures/${file}`, width: image.width, height: image.height }, caption: "", callouts: [] };
}
await writeFile(path.join(site, "src/domain/hammerbound-wiki/captures.json"), `${JSON.stringify(captures, null, 2)}\n`);
console.log(`Imported ${Object.keys(captures).length} captures from ${from}.`);
