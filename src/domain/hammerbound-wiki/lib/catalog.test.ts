import { describe, expect, test } from "bun:test";
import { formatWikiValue, getWikiPage, getWikiPages, getWikiSection, searchWiki } from "./catalog";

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
		expect(searchWiki("crescendo").map((page) => page.id)).toEqual(expect.arrayContaining(["hammers/crescendo", "skills/crescendo"]));
		expect(searchWiki("crescendo nonexistentword")).toEqual([]);
		expect(searchWiki("   ")).toEqual([]);
	});

	test("formats generated values without losing false or zero", () => {
		expect(formatWikiValue([0, false, true, null])).toBe("0, No, Yes, None");
		expect(formatWikiValue({ copper: 1200, steel: 0.75 })).toBe("copper: 1,200; steel: 0.75");
	});
});
