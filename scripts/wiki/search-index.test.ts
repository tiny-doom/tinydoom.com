import { expect, test } from "bun:test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildSearchIndex } from "./search-index.mjs";

test("indexes every article with normalized facts, guide text and table values", async () => {
	const directory = await mkdtemp(path.join(tmpdir(), "wiki-index-"));
	const page = { id: "hammers/coup-de-grace", title: "Coup de Grâce", section: "hammers", slug: "coup-de-grace", href: "/wiki/hammerbound/hammers/coup-de-grace", summary: "Glass cannon", facts: [{ label: "Damage", value: 1.3 }], guide: [{ title: "Playing", paragraphs: ["Charge and release"] }], tables: [{ title: "Heat", columns: ["Minimum"], rows: [[30]] }] };
	try {
		await writeFile(path.join(directory, "catalog.json"), JSON.stringify({ sections: [{ id: "hammers", title: "Hammers" }], pages: [page, { ...page, id: "hammers/hex", title: "Hex", slug: "hex", href: "/wiki/hammerbound/hammers/hex" }] }));
		expect(await buildSearchIndex(directory)).toBe(2);
		const entries = JSON.parse(await readFile(path.join(directory, "search-index.json"), "utf8"));
		expect(entries.map((entry: { href: string }) => entry.href)).toEqual([page.href, "/wiki/hammerbound/hammers/hex"]);
		expect(entries[0].section).toBe("Hammers");
		for (const term of ["coup de grace", "damage 1.3", "playing charge and release", "heat minimum [[30]]"]) {
			expect(entries[0].keywords).toContain(term);
		}
	} finally {
		await rm(directory, { recursive: true, force: true });
	}
});
