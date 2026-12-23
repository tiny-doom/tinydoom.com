import { describe, expect, test } from "bun:test";
import { formatWikiFact, formatWikiValue, getWikiPage, getWikiPages, getWikiSection, searchWiki } from "./catalog";

describe("Hammerbound wiki catalog", () => {
	test("resolves canonical pages within their own section", () => {
		expect(getWikiPage("hammers", "crescendo")?.href).toBe("/wiki/hammerbound/hammers/crescendo");
		expect(getWikiPage("skills", "crescendo")?.href).toBe("/wiki/hammerbound/skills/crescendo");
		expect(getWikiPage("metals", "crescendo")).toBeUndefined();
		expect(getWikiSection("missing")).toBeUndefined();
		expect(getWikiPages("hammers").map((page) => page.id)).toEqual(expect.arrayContaining(["hammers/pennyroyal", "hammers/crescendo"]));
	});

	test("searches all words without case or accent sensitivity", () => {
		expect(searchWiki("  COUP grâce  ").map((page) => page.id)).toContain("hammers/coup-de-grace");
		expect(searchWiki("  COUP  de  grace ")[0]?.id).toBe("hammers/coup-de-grace");
		expect(searchWiki("crescendo").map((page) => page.id)).toEqual(expect.arrayContaining(["hammers/crescendo", "skills/crescendo"]));
		expect(searchWiki("crescendo nonexistentword")).toEqual([]);
		expect(searchWiki("   ")).toEqual([]);
	});

	test("connects hammer articles to their distinct skill nodes and amplification purchases", () => {
		const pennyroyal = getWikiPage("hammers", "pennyroyal");
		expect(pennyroyal?.hammer?.primaryUpgradeId).toBe("skills/copper-hammer");
		expect(pennyroyal?.hammer?.amplifyIds).toContain("void-skills/pennyroyal-tea");
		expect(getWikiPage("hammers", "hex")?.hammer?.upgradeIds).toContain("void-skills/void-hex");
		expect(getWikiPage("hammers", "singularity")?.hammer?.primaryUpgradeId).toBe("void-skills/singularity");
	});

	test("words hammer stats for players", () => {
		const stats = getWikiPage("hammers", "pennyroyal")?.hammer?.stats;
		const heat = stats?.find((fact) => fact.label === "Best heat");
		const stamina = stats?.find((fact) => fact.label === "Stamina");
		if (!heat || !stamina) throw new Error("Missing Pennyroyal heat or stamina stats");
		expect(formatWikiFact(heat)).toBe("30 to 85");
		expect(formatWikiFact(stamina)).toBe("10% more than usual");
		expect(formatWikiFact({ label: "Price", value: 200, unit: "marbles", sources: [] })).toBe("200 marbles");
	});

	test("shows every marble and gives every achievement game art", () => {
		expect(getWikiPage("currency", "marbles")?.gallery?.items.map((item) => item.caption)).toContain("100 trillion");
		expect(getWikiPages("achievements").every((page) => page.icon)).toBe(true);
	});

	test("formats generated values without losing false or zero", () => {
		expect(formatWikiValue([0, false, true, null])).toBe("0, No, Yes, None");
		expect(formatWikiValue({ copper: 1200, steel: 0.75 })).toBe("copper: 1,200; steel: 0.75");
	});
});
