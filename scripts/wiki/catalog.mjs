import path from "node:path";
import { declarations, functionBody, label, literal, returnValue, sceneNodes, slug, value } from "./godot.mjs";
import { addPlayerGuides } from "./guides.mjs";
import { addHammerPages } from "./hammer-pages.mjs";

const ROOT = "/wiki/hammerbound";
const SECTIONS = [
	["hammers", "Hammers"],
	["metals", "Sword metals"],
	["skills", "Normal skill tree"],
	["void-skills", "Void skill tree"],
	["swords", "Sword system"],
	["cooking", "Cooking"],
	["smashing", "Blacksmashing"],
	["streak-and-stamina", "Streak & stamina"],
	["currency", "Currency"],
	["achievements", "Achievements"],
];

function plain(text) {
	return text.replace(/\[\/?[^\]]+\]/g, "").replaceAll("**", "").replaceAll("`", "").trim();
}

function markdownRows(text) {
	return text.split("\n").filter((line) => line.startsWith("|") && !/^\|[- :|]+$/.test(line)).map((line) => line.split("|").slice(1, -1).map((part) => plain(part)));
}

function introduction(text, heading) {
	const after = heading ? text.slice(text.indexOf(heading) + heading.length) : text;
	return plain(after.split("\n").find((line) => /^[\p{L}]/u.test(line) && !line.startsWith("Source:")) ?? "");
}

function enumNames(text, name) {
	return text.match(new RegExp(`enum ${name} \\{([^}]+)\\}`))[1].split(",").map((entry) => entry.trim()).filter(Boolean);
}

export async function generateCatalog({ source, images, revision, crescendo }) {
	const pages = [];
	const sections = SECTIONS.map(([id, title]) => ({ id, title, href: `${ROOT}/${id}` }));
	const sourceRefs = (file, symbol) => [{ file, ...(symbol ? { symbol } : {}) }];
	const fact = (name, amount, file, symbol, unit) => ({ label: name, value: amount, ...(unit ? { unit } : {}), sources: sourceRefs(file, symbol) });
	const id = (section, key) => `${section}/${key}`;
	const add = (section, key, title, summary, fields = {}) => {
		const page = { id: id(section, key), section, slug: key, href: `${ROOT}/${section}/${key}`, title, summary: plain(summary), status: "available", icon: null, facts: [], tables: [], relations: [], sources: [], ...fields };
		pages.push(page);
		return page;
	};
	const factsFrom = (text, file, names, overrides = {}, sceneFile) => names.map(([symbol, name, unit]) => fact(name, overrides[symbol] ?? value(text, symbol), symbol in overrides ? sceneFile : file, symbol, unit));

	const nodeScriptFile = "mechanics/upgrade_tree/upgrade_node.gd";
	const nodeDefaults = declarations(await source(nodeScriptFile));
	const upgrades = new Map();
	const paths = new Map();
	for (const [section, file] of [["skills", "levels/upgrade_tree.tscn"], ["void-skills", "mechanics/upgrade_tree/void_tree_nodes.tscn"]]) {
		const nodes = sceneNodes(await source(file)).filter((entry) => entry.properties.upgrade_id);
		const mount = section === "void-skills" ? "UpgradeNodes/VoidTree" : "";
		const nodePath = (entry) => path.posix.join(mount, entry.parent === "." ? entry.name : `${entry.parent}/${entry.name}`);
		for (const entry of nodes) paths.set(nodePath(entry), id(section, slug(entry.properties.upgrade_id)));
		for (const entry of nodes) {
			const node = { ...nodeDefaults, ...entry.properties };
			const key = slug(node.upgrade_id);
			let status = "available";
			if (node.coming_soon) status = "coming-soon";
			if (node.planned) status = "planned";
			const page = add(section, key, node.title, node.description, {
				status,
				facts: [fact("Cost", node.cost, file, node.upgrade_id, node.void_upgrade ? "voidstars" : "marbles"), fact("Maximum points", node.max_points, entry.properties.max_points === undefined ? nodeScriptFile : file, "max_points"), fact("Starts unlocked", node.starts_unlocked, file, node.upgrade_id), fact("Demo locked", node.demo_locked, file, node.upgrade_id)],
				upgrade: { id: node.upgrade_id, points: node.max_points, cost: node.cost, currency: node.void_upgrade ? "voidstars" : "marbles", amplifiedDescription: node.amplified_description, position: node.position, group: entry.parent.split("/").at(-1), requiresCompletion: node.unlock_requires_completion },
				sources: [{ file, line: entry.line }, ...sourceRefs(nodeScriptFile)],
			});
			for (const [property, kind] of [["prerequisite_nodes", "requires"], ["alternative_prerequisite_nodes", "alternative"], ["demo_prerequisite_nodes", "demo-requires"]]) {
				for (const prerequisite of node[property]) {
					const full = path.posix.normalize(path.posix.join(nodePath(entry), prerequisite));
					const target = paths.get(full);
					if (!target) throw new Error(`Unknown prerequisite ${prerequisite} on ${node.upgrade_id} (${file})`);
					page.relations.push({ id: target, kind });
				}
			}
			if (node.icon) {
				const iconPath = node.icon.startsWith("res://") ? node.icon.slice(6) : `assets/visual/skill_icons/${node.icon_theme}/${node.icon_size}/${node.icon}`;
				page.icon = await images.copy(iconPath);
			}
			upgrades.set(node.upgrade_id, page);
		}
	}

	const hammerDocs = await source("docs/hammers.md");
	const roster = markdownRows(hammerDocs.slice(hammerDocs.indexOf("| Hammer |"))).filter((row) => row.length === 3 && /normal|void/.test(row[1]));
	const hammerFiles = [
		["pennyroyal", "copper_hammer", "COPPER"],
		["crescendo", "crescendo", "STEEL"],
		["wildfire", "wildfire", "MITHRIL"],
		["hex", "hex", "GOLD"],
		["coup_de_grace", "coup_de_grace", "KINGSBANE"],
		["singularity", "singularity", "VOIDSTONE"],
	];
	const hammerBaseFile = "mechanics/forge/hammers/hammer.gd";
	const damageByMetal = value(await source(hammerBaseFile), "METAL_DAMAGE");
	for (const [key, upgradeId, metal] of hammerFiles) {
		const file = `mechanics/forge/hammers/${key}/${key}.gd`;
		const text = await source(file);
		const unlock = upgrades.get(upgradeId);
		const rosterRow = roster.find((row) => slug(row[0].replace(/^[^\p{L}]+/u, "")) === slug(key));
		const title = unlock?.title ?? plain(rosterRow?.[0].replace(/^[^\p{L}]+/u, "") ?? label(key));
		const heading = hammerDocs.split("\n").find((line) => line.startsWith("### ") && line.includes(`(${"`"}${key}/`));
		const summary = unlock?.summary ?? introduction(hammerDocs, heading);
		const page = add("hammers", slug(key), title, summary, {
			icon: unlock?.icon ?? null,
			facts: [fact("Base damage", damageByMetal[`Metal.${metal}`], hammerBaseFile, "METAL_DAMAGE"), ...(rosterRow ? [fact("Playstyle", rosterRow[2], "docs/hammers.md", "Roster")] : [])],
			relations: unlock ? [{ id: unlock.id, kind: "unlocked-by" }] : [],
			sources: [...sourceRefs(file), ...sourceRefs("docs/hammers.md", title)],
		});
		if (key === "pennyroyal") {
			const ranges = [...functionBody(text, "good_heat_range").matchAll(/Vector2\(([^)]+)\)/g)].map((match) => literal(`Vector2(${match[1]})`));
			page.facts.push(fact("Good heat", ranges.at(-1), file, "good_heat_range"), fact("Amplified good heat", ranges[0], file, "good_heat_range"), fact("Stamina multiplier", returnValue(text, "stamina_max_multiplier"), file, "stamina_max_multiplier", "×"), ...factsFrom(text, file, [["TAP_MAX_CHARGE", "Maximum tap charge"], ["HALF_CHARGE_STAMINA", "Half-charge stamina"]]));
		} else if (key === "crescendo") {
			page.facts.push(...factsFrom(text, file, [["SEQUENCE_LENGTH", "Notes per sequence"], ["NORMAL_DMG", "Normal note damage", "×"], ["CRESCENDO_DMG", "Signature damage", "×"], ["CRESCENDO_PAYOUT", "Bonus per crescendo", "×"], ["MITHRIL_DMG_SCALE", "Mithril damage scale", "×"], ["MERCY_NOTES", "Mithril mercy notes"]]), fact("On-beat window", crescendo.hitWindowFrames, "mechanics/forge/hammers/crescendo/crescendo_sheet.gd", "hit_window_frames", "frames"), fact("Rhythm lapse", crescendo.lapseBeats, "mechanics/forge/hammers/crescendo/crescendo_sheet.gd", "LAPSE_BEATS", "beats"));
		} else if (key === "wildfire") {
			page.facts.push(...factsFrom(text, file, [["ZONE2_AT", "Middle heat starts"], ["ZONE3_AT", "Hot pocket starts"], ["MELT_AT", "Meltdown heat"], ["HEAT_PER_STRIKE", "Heat per strike"], ["PASSIVE_RISE", "Passive heat gain", "/s"], ["BELLOWS_COOL", "Bellows cooling"], ["DMG_ZONE2", "Middle damage", "×"], ["DMG_ZONE3", "Hot pocket damage", "×"], ["DMG_ZONE3_PLUS", "Amplified hot pocket damage", "×"]]));
		} else if (key === "hex") {
			const hammerFile = "mechanics/forge/hammers/hex/hex_hammer.gd";
			const sceneFile = "mechanics/forge/hammers/hex/hex.tscn";
			const properties = sceneNodes(await source(sceneFile))[0].properties;
			page.facts.push(...factsFrom(await source(hammerFile), hammerFile, [["cursor_travel_time", "Cursor travel time", "s"], ["zone_min_width", "Minimum zone width"], ["magic_offer_chance", "First magic offer chance"], ["magic_second_offer_chance", "Second magic offer chance"], ["double_magic_chance", "Double magic chance"], ["cast_time", "Cast time", "s"], ["normal_damage", "Normal tap damage", "×"]], properties, sceneFile));
		} else if (key === "coup_de_grace") {
			const numbers = functionBody(text, "damage_multiplier").match(/return ([\d.]+) if[\s\S]* else ([\d.]+)/);
			page.facts.push(fact("Damage multiplier", Number(numbers[2]), file, "damage_multiplier", "×"), fact("Amplified damage multiplier", Number(numbers[1]), file, "damage_multiplier", "×"));
		} else if (key === "singularity") {
			page.facts.push(...factsFrom(text, file, [["PURPLE_START", "Purple window starts"], ["OVERCHARGE_AT", "Overcharge starts"], ["PURPLE_START_MAX", "Tightest purple start"], ["OVERCHARGE_AT_MIN", "Tightest purple end"], ["WINDOW_SHRINK_TOPS_AT", "Window stops shrinking at", "combo tiers"], ["SUPER_MULT", "Superhit damage", "×"], ["BASE_FILL_TIME", "Charge time", "s"]]));
			page.tables.push({ title: "Combo ladder", columns: ["Superhits", "Payout multiplier"], rows: value(text, "COMBO_TIERS").map((row) => [row.hits, row.mult]), sources: sourceRefs(file, "COMBO_TIERS") });
		}
	}

	const swordFile = "mechanics/forge/sword/sword.gd";
	const sword = await source(swordFile);
	const metalNames = value(sword, "METAL_NAMES");
	const metalHp = value(sword, "METAL_HP");
	const metalValues = value(sword, "METAL_VALUES");
	const stateFile = "utils/global/game_state_manager.gd";
	const state = await source(stateFile);
	await source("docs/metals.md");
	const metalStats = {
		steel: [["armor_max_hp", "Armor chips"]],
		gold: [["rubber_bounceback_chances", "Successive spring-back chances"], ["rubber_bounceback_pause", "Spring-back pause", "s"]],
		mithril: [["seesaw_raise_ratio", "Partner raise ratio"], ["seesaw_finish_partner_fraction", "Partner finish fraction"]],
	};
	const metalUnlocks = { steel: "steelsmithing", gold: "goldsmithing", mithril: "mithrilsmithing", kingsbane: "banesmithing", nightsilver: "nightsilversmithing", voidstone: "voidstonesmithing" };
	const forgeFile = "levels/forge.gd";
	await source(forgeFile);
	for (const [metal, key] of Object.entries(metalNames)) {
		const unlock = upgrades.get(metalUnlocks[key]);
		const title = label(key);
		const page = add("metals", key, title, "", {
			status: unlock?.status ?? "available", icon: key === "copper" ? upgrades.get("copper_orders").icon : unlock.icon,
			facts: [fact("Base HP", metalHp[metal], swordFile, "METAL_HP"), fact("Base value", metalValues[metal], swordFile, "METAL_VALUES", "marbles")],
			relations: unlock ? [{ id: unlock.id, kind: "unlocked-by" }] : [], sources: [...sourceRefs(swordFile), ...sourceRefs(forgeFile, "SWORD_SCENES"), ...sourceRefs("docs/metals.md", title)],
		});
		if (metalStats[key]) {
			const file = `mechanics/forge/sword/${key}_sword.gd`;
			const stats = metalStats[key];
			const sceneFile = file.replace(/\.gd$/, ".tscn");
			const properties = sceneNodes(await source(sceneFile))[0].properties;
			page.facts.push(...factsFrom(await source(file), file, stats, properties, sceneFile));
		}
	}
	add("swords", "shapes", "Sword shapes", "", { facts: [fact("Shapes", enumNames(sword, "Shape").map(label), swordFile, "Shape")], relations: pages.filter((page) => page.section === "metals").map((page) => ({ id: page.id, kind: "related" })), sources: sourceRefs(swordFile, "Shape") });
	add("swords", "repair", "Sword repair", "", { facts: factsFrom(sword, swordFile, [["good_heat_min", "Default good heat minimum"], ["good_heat_max", "Default good heat maximum"], ["bad_hits_remaining", "Default bad-hit tolerance"]]), relations: [{ id: "hammers/pennyroyal", kind: "related" }, { id: "streak-and-stamina/stamina", kind: "related" }], sources: sourceRefs(swordFile) });

	const foodFile = "mechanics/forge/cooking/food_order.gd";
	const foodBase = await source(foodFile);
	const foodDefaults = declarations(foodBase);
	for (const food of value(state, "FOODS")) {
		const file = `mechanics/forge/cooking/${food}.gd`;
		const sceneFile = `mechanics/forge/cooking/${food}.tscn`;
		const text = await source(file);
		const scene = await source(sceneFile);
		const properties = sceneNodes(scene)[0].properties;
		const own = declarations(text);
		const inheritsSteak = text.includes("extends Steak");
		const parentFile = inheritsSteak ? "mechanics/forge/cooking/steak.gd" : foodFile;
		const parent = inheritsSteak ? await source(parentFile) : foodBase;
		const effective = { ...foodDefaults, ...declarations(parent), ...own, ...properties };
		const verb = returnValue(text.includes("func verb(") ? text : parent, "verb");
		const tool = returnValue(text.includes("func tool(") ? text : foodBase, "tool").split(".").at(-1);
		const hint = functionBody(text.includes("func hint(") ? text : parent, "hint");
		const hintStrings = [...hint.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((match) => JSON.parse(`"${match[1]}"`).replace("%s", "the mouse"));
		const page = add("cooking", food, label(food), hintStrings.join(" · "), {
			facts: [fact("Tool", label(tool), file, "tool"), fact("Verb", verb, file, "verb"), fact("Base value", effective.base_value, properties.base_value === undefined ? foodFile : sceneFile, "base_value", "marbles"), fact("Perfect bonus", value(foodBase, "PERFECT_MULTIPLIER"), foodFile, "PERFECT_MULTIPLIER", "×")],
			relations: [{ id: upgrades.get(value(state, "FOODS").indexOf(food) < value(state, "STARTER_FOODS") ? "goofsmithing" : "flipside").id, kind: "unlocked-by" }],
			sources: [...sourceRefs(file), ...sourceRefs(sceneFile), ...sourceRefs(foodFile)],
		});
		const imageScene = food === "popcorn" ? await source("mechanics/forge/cooking/kernel.tscn") : scene;
		for (const texture of imageScene.matchAll(/\[ext_resource type="Texture2D"[^\n]*path="res:\/\/(assets\/visual\/forge\/food\/[^"]+\.png)"[^\n]*id="([^"]+)"/g)) {
			const icon = await images.copy(texture[1]);
			if (!icon || page.icon) continue;
			const sprite = sceneNodes(imageScene).find((entry) => entry.properties.texture === `ExtResource("${texture[2]}")`).properties;
			const columns = sprite.hframes ?? 1;
			const rows = sprite.vframes ?? 1;
			const frame = food === "pancake" ? own.FLAT_FRAME : sprite.frame ?? 0;
			page.icon = { ...icon, frame: { x: (frame % columns) * icon.width / columns, y: Math.floor(frame / columns) * icon.height / rows, width: icon.width / columns, height: icon.height / rows } };
		}
		const stats = { steak: ["charge_time", "flip_charge", "serve_hold", "even_tolerance", "perfect_gap"], pancake: ["seconds_to_done"], banana: ["squish_power", "knock", "away_bias"], wine: ["perfect_band", "short_band", "settle_time"], popcorn: ["kernels", "pop_interval", "mouth_half"], roast: ["pinches_needed", "time_limit", "grains_per_pinch"] }[food];
		const statSource = (symbol) => {
			if (symbol in properties) return sceneFile;
			if (symbol in own) return file;
			if (symbol in declarations(parent)) return parentFile;
			return foodFile;
		};
		for (const symbol of stats) page.facts.push(fact(label(symbol), effective[symbol], statSource(symbol), symbol));
		if (food === "steak" || food === "pancake") {
			for (const symbol of ["seconds_to_done", "charge_time", "flip_charge", "serve_hold", "even_tolerance", "perfect_gap"]) {
				if (!stats.includes(symbol)) page.facts.push(fact(label(symbol), effective[symbol], statSource(symbol), symbol));
			}
		}
		if (food === "steak" || food === "pancake") {
			const levels = value(text, food === "steak" ? "LEVELS" : "PANCAKE_LEVELS");
			page.tables.push({ title: "Doneness", columns: ["Doneness", "Verdicts", "Payout multiplier"], rows: levels.map((level) => [level.at ?? effective.burn_doneness, level.names, level.pay]), sources: sourceRefs(file, food === "steak" ? "LEVELS" : "PANCAKE_LEVELS") });
		}
	}

	const smashFile = "mechanics/forge/smashables/smashable.gd";
	const smash = await source(smashFile);
	await images.copy("assets/visual/smashables/bee.png");
	for (const object of value(smash, "OBJECTS")) {
		const icon = await images.copy(object.sheet.slice(6));
		add("smashing", slug(object.id), label(object.id), "", {
			icon: icon ? { ...icon, frame: { x: 0, y: 0, width: icon.width / object.frames, height: icon.height } } : null,
			facts: [fact(object.hits ? "Hits to break" : "HP", object.hits ?? object.hp, smashFile, "OBJECTS"), fact("Weight", object.weight, smashFile, "OBJECTS"), fact("Payout scale", object.value_scale, smashFile, "OBJECTS", "×"), fact("Tier", object.tier, smashFile, "OBJECTS"), fact("Base payout versus best metal", value(smash, "VALUE_VS_BEST_METAL"), smashFile, "VALUE_VS_BEST_METAL", "×"), fact("Contains loot", object.loot ?? false, smashFile, "OBJECTS")],
			relations: [{ id: upgrades.get(object.tier ? "smash_hit" : "goofsmithing").id, kind: "unlocked-by" }],
			sources: sourceRefs(smashFile, "OBJECTS"),
		});
	}

	const streakFile = "mechanics/forge/streak_manager.gd";
	const streak = await source(streakFile);
	const streakNames = enumNames(streak, "Level");
	const streakMultipliers = value(streak, "MULTIPLIERS");
	add("streak-and-stamina", "streak", "Streak", "", {
		facts: [fact("Hits per level", value(streak, "hits_per_level"), streakFile, "hits_per_level"), ...factsFrom(state, stateFile, [["BASE_STREAK_PROGRESS_MULTIPLIER", "Base streak progress", "×"], ["HOT_STREAK_STEP", "Hot Streak increment"], ["max_streak_multiplier", "Default streak ceiling", "×"]])],
		tables: [{ title: "Streak levels", columns: ["Level", "Multiplier"], rows: streakNames.map((name, index) => [label(name), streakMultipliers[index]]), sources: sourceRefs(streakFile, "MULTIPLIERS") }], sources: sourceRefs(streakFile),
	});
	add("streak-and-stamina", "stamina", "Stamina", "", { facts: factsFrom(state, stateFile, [["max_stamina", "Starting stamina"], ["stamina_drain_per_hit", "Stamina per strike"], ["stamina_refill_rate", "Stamina refill", "/s"]]), relations: [{ id: "hammers/pennyroyal", kind: "related" }, { id: "streak-and-stamina/exhaustion", kind: "related" }], sources: sourceRefs(stateFile) });
	const streakSceneFile = "mechanics/forge/streak_manager.tscn";
	const streakProperties = sceneNodes(await source(streakSceneFile))[0].properties;
	add("streak-and-stamina", "exhaustion", "Exhaustion", "", { facts: factsFrom(streak, streakFile, [["exhaustion_time_scale", "Game speed", "×"], ["exhaustion_fade_in_duration", "Fade in", "s"], ["TIRED_FADE_DURATION", "Recovery fade", "s"]], streakProperties, streakSceneFile), sources: [...sourceRefs(streakFile), ...sourceRefs(streakSceneFile)] });

	const currencyFile = "mechanics/currency/marbles_container.gd";
	const currency = await source(currencyFile);
	const denominations = value(currency, "MARBLE_VALUES");
	add("currency", "marbles", "Marbles", "", { facts: [fact("Starting balance", value(state, "total_currency"), stateFile, "total_currency", "marbles")], tables: [{ title: "Denominations", columns: ["Value", "Marble"], rows: Object.entries(denominations).map(([amount, name]) => [Number(amount), label(name)]), sources: sourceRefs(currencyFile, "MARBLE_VALUES") }], sources: sourceRefs(currencyFile) });
	const prestigeBody = functionBody(state, "prestige_reward");
	add("currency", "voidstars", "Voidstars", "", { facts: [fact("Prestige earnings divisor", Number(prestigeBody.match(/\/\s*([\d_]+(?:\.\d+)?)/)[1].replaceAll("_", "")), stateFile, "prestige_reward", "marbles")], relations: [{ id: "skills/prestige", kind: "related" }], sources: sourceRefs(stateFile, "prestige_reward") });

	const achievementsFile = "utils/global/achievement_manager.gd";
	const achievements = await source(achievementsFile);
	const references = declarations(achievements);
	const thresholds = value(achievements, "THRESHOLDS", references);
	const achievementDocs = "tools/steam/achievements.md";
	for (const row of markdownRows(await source(achievementDocs)).filter((entry) => entry[0].startsWith("ACH_"))) {
		const [apiName, title, description, hidden] = row;
		if (!(apiName in thresholds)) throw new Error(`Steam achievement missing from game thresholds: ${apiName}`);
		const summary = thresholds[apiName] > 1 ? description.replace(/\b(?:\d[\d,]*|three)\b/i, thresholds[apiName].toLocaleString("en-US")) : description;
		add("achievements", slug(apiName.replace(/^ACH_/, "")), title, summary, {
			facts: [fact("Progress target", thresholds[apiName], achievementsFile, "THRESHOLDS"), fact("Hidden on Steam", hidden === "yes", achievementDocs, apiName)],
			sources: [...sourceRefs(achievementsFile, apiName), ...sourceRefs(achievementDocs, apiName)],
		});
	}

	const spawnLevels = value(state, "METAL_SPAWN_LEVELS");
	const spawnMetals = [...new Set(spawnLevels.flatMap((row) => Object.keys(row)))].sort((left, right) => Number(left) - Number(right));
	add("swords", "orders", "Sword orders", "", { tables: [{ title: "Metal spawn pools", columns: ["Level", ...spawnMetals.map((metal) => `${label(Object.values(metalNames)[Number(metal)])} weight`)], rows: spawnLevels.map((row, index) => [index, ...spawnMetals.map((metal) => row[metal] ?? 0)]), sources: sourceRefs(stateFile, "METAL_SPAWN_LEVELS") }], sources: sourceRefs(stateFile, "METAL_SPAWN_LEVELS") });
	const marble = await images.copy("assets/visual/ui/marbles_round_small.png");
	const marbleFrames = value(await source("mechanics/currency/pebble.tscn"), "hframes");
	const stamina = await images.copy("assets/visual/ui/stamina_bar.png");
	const pageIcons = {
		"currency/marbles": marble ? { ...marble, frame: { x: 0, y: 0, width: marble.width / marbleFrames, height: marble.height } } : null,
		"currency/voidstars": await images.copy("assets/visual/skill_icons/stars/star_light_pink_small.png"),
		"streak-and-stamina/streak": await images.copy("assets/visual/skill_icons/normal/small/furnace/flame_small.png"),
		"streak-and-stamina/stamina": stamina ? { ...stamina, frame: { x: 0, y: 0, width: 107, height: 16 } } : null,
		"streak-and-stamina/exhaustion": stamina ? { ...stamina, frame: { x: 0, y: 17, width: 107, height: 16 } } : null,
		"swords/shapes": await images.copy("assets/visual/skill_icons/void/small/hero_blades/sword_shield_basic.png"),
		"swords/repair": await images.copy("assets/visual/skill_icons/normal/small/hammer/hammer_impact.png"),
		"swords/orders": upgrades.get("steel_orders").icon,
	};
	for (const page of pages) {
		if (Object.hasOwn(pageIcons, page.id)) page.icon = pageIcons[page.id];
		for (const entry of page.facts) {
			if (entry.value === undefined) throw new Error(`Missing wiki fact: ${page.id} → ${entry.label}`);
		}
		for (const relation of page.relations) {
			if (!pages.some((candidate) => candidate.id === relation.id)) throw new Error(`Unknown wiki relation: ${page.id} → ${relation.id}`);
		}
	}
	await addPlayerGuides(pages, source);
	await addHammerPages(pages, source);
	return { version: 1, sourceRevision: revision, sections, pages };
}
