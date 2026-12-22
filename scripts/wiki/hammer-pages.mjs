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

function playerFact(entry) {
	const number = (amount) => Number(amount.toFixed(4)).toLocaleString("en-US");
	const percent = (suffix) => { entry.display = `${number(entry.value * 100)}% ${suffix}`.trim(); };
	switch (entry.label) {
		case "Good heat":
		case "Amplified good heat": entry.display = `${entry.value.map(number).join(" to ")} heat`; break;
		case "Base damage": entry.unit = "HP per full strike"; break;
		case "Base HP": entry.unit = "HP"; break;
		case "Armor chips": entry.unit = "hits"; break;
		case "Stamina multiplier": percent("of normal stamina capacity"); break;
		case "Maximum tap charge": entry.label = "Free-tap charge ceiling"; percent("of full charge"); break;
		case "Half-charge stamina": entry.label = "Stamina cost just above the tap ceiling"; percent("of a full swing’s cost"); break;
		case "Middle heat starts":
		case "Hot pocket starts":
		case "Meltdown heat":
		case "Heat per strike":
		case "Bellows cooling": entry.unit = "heat"; break;
		case "Passive heat gain": entry.unit = "heat per second"; break;
		case "Minimum zone width": percent("of the element bar"); break;
		case "First magic offer chance":
		case "Second magic offer chance":
		case "Double magic chance": percent(""); break;
		case "Purple window starts":
		case "Overcharge starts":
		case "Tightest purple start":
		case "Tightest purple end": percent("of full charge"); break;
		case "Successive spring-back chances": entry.display = entry.value.map((amount) => `${number(amount * 100)}%`).join(", "); break;
		case "Partner raise ratio": entry.unit = "× the struck bump’s movement"; break;
		case "Partner finish fraction": percent("of full bump height"); break;
		case "Maximum points": entry.display = `${entry.value} ${entry.value === 1 ? "point" : "points"}`; break;
		case "Starts unlocked": entry.label = "Available without prerequisites"; break;
		case "Demo locked": entry.label = "Unavailable in the demo"; break;
	}
	if (entry.unit === "s") entry.unit = "seconds";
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
		for (const entry of page.facts) playerFact(entry);
		for (const table of page.tables) {
			table.rows = table.rows.map((row) => row.map((cell, index) => typeof cell === "number" && /multiplier/i.test(table.columns[index]) ? `${cell}×` : cell));
		}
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
		let stats;
		switch (page.slug) {
			case "pennyroyal": stats = [fromFact("Good heat"), fromFact("Amplified good heat"), fromFact("Stamina multiplier")]; break;
			case "crescendo": stats = [fromFact("Notes per sequence"), fromFact("On-beat window"), fromFact("Rhythm lapse")]; break;
			case "wildfire": stats = [fromFact("Hot pocket starts"), fromFact("Meltdown heat"), fromFact("Heat per strike"), fromFact("Passive heat gain"), fromFact("Bellows cooling"), fromFact("Hot pocket damage")]; break;
			case "hex": {
				const file = "mechanics/forge/hammers/hex/hex.gd";
				const text = await source(file);
				const charges = Number(functionBody(text, "cast").match(/stored_count -= (\d+)/)[1]);
				const frost = Number(text.match(/element == Element.FROST and stored_count == (\d+)/)[1]);
				const overload = Number(text.match(/if stored_count == (\d+)/)[1]);
				stats = [note("Spell cost", `${charges} matching fire or magic`, file, "cast"), fromFact("Cast time"), note("Frost trap", `${frost} frost charges`, file, "stored_count"), note("Overload", `${overload} matching fire or magic`, file, "stored_count"), fromFact("Cursor travel time"), fromFact("Normal tap damage")];
				break;
			}
			case "coup-de-grace": {
				const range = returnValue(baseStyle, "good_heat_range");
				stats = [note("Good heat", `${range.join(" to ")} heat`, baseFile, "good_heat_range"), fromFact("Damage multiplier"), fromFact("Amplified damage multiplier")];
				break;
			}
			case "singularity": stats = [fromFact("Charge time"), fromFact("Purple window starts"), fromFact("Overcharge starts"), fromFact("Superhit damage")]; break;
		}
		const styleFile = `mechanics/forge/hammers/${page.slug.replaceAll("-", "_")}/${page.slug.replaceAll("-", "_")}.gd`;
		if ([0, 3, 4].includes(metal)) stats.push(note("Base charge time", `${chargeTime} seconds`, hammerFile, "CHARGE_TIME"));
		stats.push(note("Stamina", [0, 4].includes(metal) ? "Used" : "Not used", metal === 4 ? baseFile : styleFile));
		if (![0, 3, 4].includes(metal)) stats.push(note("Heat", "Not used", styleFile, "good_heat_range"));
		page.hammer = {
			flavour: selection.find((entry) => entry.metal === metal).description,
			playstyle: fromFact("Playstyle").value,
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
