import { functionBody, returnValue, slug, value } from "./godot.mjs";

const HAMMER_METALS = { pennyroyal: 0, crescendo: 1, hex: 2, wildfire: 3, "coup-de-grace": 4, singularity: 6 };
const ACHIEVEMENTS = {
	pennyroyal: ["RUNNING_ON_FUMES"],
	crescendo: ["HUMAN_METRONOME"],
	wildfire: ["ICARUS", "MELTDOWN"],
	hex: ["OVERCHARGED", "HAVE_AN_ICE_DAY"],
	"coup-de-grace": ["FLAWLESS", "RUNNING_ON_FUMES"],
	singularity: ["ONE_HIT_WONDER", "MARBLE_RAIN"],
};

const PLAYSTYLES = { pennyroyal: "Stamina and heat", crescendo: "Rhythm", wildfire: "Heat meter", hex: "Elements and spells", "coup-de-grace": "Stamina and heat", singularity: "Charge meter" };

function percent(amount) {
	return `${Number((amount * 100).toFixed(2))}%`;
}

function stronger(multiplier) {
	return `${percent(multiplier - 1)} stronger`;
}

export async function addHammerPages(pages, source) {
	const selectFile = "levels/hammer_select.gd";
	const selection = value(await source(selectFile), "HAMMERS");
	const stateFile = "utils/global/game_state_manager.gd";
	const state = await source(stateFile);
	const amplification = value(state, "AMPLIFIED_HAMMERS");
	const startingHammers = value(state, "unlocked_hammers");
	const baseFile = "mechanics/forge/hammers/hammer_style.gd";
	const baseStyle = await source(baseFile);
	const hammerFile = "mechanics/forge/hammers/hammer.gd";
	const chargeTime = value(await source(hammerFile), "CHARGE_TIME");
	const byId = new Map(pages.map((page) => [page.id, page]));
	for (const page of pages) {
		for (const relation of page.relations) if (relation.id === page.id) throw new Error(`Self-link on ${page.id}`);
		if (page.section !== "hammers") continue;
		const metal = HAMMER_METALS[page.slug];
		const primaryId = page.relations.find((relation) => relation.kind === "unlocked-by").id;
		const amplifyIds = (amplification[metal] ?? []).map((key) => [...byId.values()].find((entry) => entry.upgrade?.id === key).id);
		const fromFact = (label) => {
			const entry = page.facts.find((fact) => fact.label === label);
			if (!entry) throw new Error(`Missing ${label} on ${page.id}`);
			return entry;
		};
		const note = (label, text, file = baseFile, symbol = "stamina_cost") => ({ label, value: text, sources: [{ file, symbol }] });
		const friendly = (label, name, display) => ({ ...fromFact(name), label, display });
		let stats;
		switch (page.slug) {
			case "pennyroyal": stats = [friendly("Best heat", "Good heat", fromFact("Good heat").value.join(" to ")), friendly("Stamina", "Stamina multiplier", `${percent(fromFact("Stamina multiplier").value - 1)} more than usual`)]; break;
			case "crescendo": stats = [friendly("Notes per tune", "Notes per sequence", `${fromFact("Notes per sequence").value}`)]; break;
			case "wildfire": stats = [friendly("Hot zone", "Hot pocket starts", `${fromFact("Hot pocket starts").value} to ${fromFact("Meltdown heat").value} heat`), friendly("Hot zone hits", "Hot pocket damage", stronger(fromFact("Hot pocket damage").value)), friendly("Each strike adds", "Heat per strike", `${fromFact("Heat per strike").value} heat`), friendly("Bellows cool", "Bellows cooling", `${fromFact("Bellows cooling").value} heat`)]; break;
			case "hex": {
				const file = "mechanics/forge/hammers/hex/hex.gd";
				const text = await source(file);
				const charges = Number(functionBody(text, "cast").match(/stored_count -= (\d+)/)[1]);
				const frost = Number(text.match(/element == Element.FROST and stored_count == (\d+)/)[1]);
				const overload = Number(text.match(/if stored_count == (\d+)/)[1]);
				stats = [note("A spell needs", `${charges} fire or ${charges} magic`, file, "cast"), friendly("Casting takes", "Cast time", `${fromFact("Cast time").value} seconds`), note("Shatters at", `${frost} frost`, file, "stored_count"), note("Blows up at", `${overload} fire or ${overload} magic`, file, "stored_count")];
				break;
			}
			case "coup-de-grace": {
				const range = returnValue(baseStyle, "good_heat_range");
				stats = [note("Best heat", range.join(" to "), baseFile, "good_heat_range"), friendly("Hits", "Damage multiplier", stronger(fromFact("Damage multiplier").value))];
				break;
			}
			case "singularity": stats = [friendly("Purple zone", "Purple window starts", `${percent(fromFact("Purple window starts").value)} to ${percent(fromFact("Overcharge starts").value)} full`), friendly("Superhits", "Superhit damage", `${fromFact("Superhit damage").value} times as strong`), friendly("Fills in", "Charge time", `${fromFact("Charge time").value} seconds`)]; break;
		}
		const styleFile = `mechanics/forge/hammers/${page.slug.replaceAll("-", "_")}/${page.slug.replaceAll("-", "_")}.gd`;
		if ([0, 3, 4].includes(metal)) stats.push(note("Wind-up", `${chargeTime} seconds`, hammerFile, "CHARGE_TIME"));
		if (![0, 4].includes(metal)) stats.push(note("Stamina", "Not used", styleFile));
		if (![0, 3, 4].includes(metal)) stats.push(note("Heat", "Not used", styleFile, "good_heat_range"));
		page.hammer = {
			flavour: selection.find((entry) => entry.metal === metal).description,
			playstyle: PLAYSTYLES[page.slug],
			stats,
			primaryUpgradeId: primaryId,
			upgradeIds: [...new Set([primaryId, ...amplifyIds])],
			amplifyIds,
			startsAvailable: startingHammers.includes(metal),
			achievementIds: ACHIEVEMENTS[page.slug].map((name) => `achievements/${slug(name)}`),
		};
		page.sources.push({ file: selectFile, symbol: "HAMMERS" }, { file: stateFile, symbol: "AMPLIFIED_HAMMERS" });
	}
}
