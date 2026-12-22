import path from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { declarations, functionBody, label, literal, returnValue, sceneNodes, slug, value } from "./godot.mjs";
import { addPlayerFacts, addPlayerGuides } from "./guides.mjs";
import { addHammerPages } from "./hammer-pages.mjs";
import { metalVisuals } from "./metal-visuals.mjs";
import { buildSkillTrees } from "./skill-trees.mjs";

const ROOT = "/wiki/hammerbound";
const SKILL_ICONS = "assets/visual/skill_icons";
const SECTIONS = [
	["hammers", "Hammers", `${SKILL_ICONS}/normal/small/hammer/hammer_steel.png`, "Every hammer plays differently. You start with Pennyroyal and unlock the rest in the skill trees."],
	["metals", "Metals", `${SKILL_ICONS}/normal/small/ingots/ingots_gold.png`, "Every sword is made of a metal. Fix it by hammering its bump flat; hitting anywhere else damages the blade. Pricier metals pay more, and most have a trick of their own."],
	["currency", "Currency", null, "Marbles buy upgrades in the normal skill tree, Voidstars in the void skill tree."],
	["cooksmithing", "Cooksmithing", `${SKILL_ICONS}/normal/small/cooksmithing/chef_hat.png`, "Sometimes a customer wants food instead of a sword. Every dish is its own little game."],
	["smashing", "Blacksmashing", `${SKILL_ICONS}/normal/small/hammer/hammer_impact.png`, "Smash things on the anvil for extra marbles."],
	["achievements", "Achievements", `${SKILL_ICONS}/void/small/earnings/crown.png`, "Every achievement in the game, secret ones included."],
	["skills", "Normal skill tree", `${SKILL_ICONS}/normal/small/earnings/coin_gold.png`, "Spend marbles here between runs to unlock hammers, metals, cooksmithing and more. Drag to look around, and click a skill to read about it."],
	["void-skills", "Void skill tree", `${SKILL_ICONS}/void/small/epilogue/spiral.png`, "Spend Voidstars from prestige here. These upgrades stay with you for good. Drag to look around, and click a skill to read about it."],
	["streak-and-stamina", "Streak & stamina", `${SKILL_ICONS}/normal/small/furnace/flame_small.png`, "Your streak raises your pay. Stamina limits how often you can swing.", false],
];
const ELEMENTS = "ui/hex/element_bar.tscn";
const ACHIEVEMENT_ICONS = {
	PHOTO_FINISH: `${SKILL_ICONS}/normal/small/hammer/hammer_blur.png`,
	ONE_HIT_WONDER: `${SKILL_ICONS}/normal/small/hammer/hammer_impact.png`,
	FLAWLESS: `${SKILL_ICONS}/normal/small/mercy/sword_kind.png`,
	IN_THE_POCKET: `${SKILL_ICONS}/normal/small/furnace/flame_big.png`,
	FIRST_BREAK: `${SKILL_ICONS}/void/small/darkness_grows/crack_purple.png`,
	SCRAP_METAL_DEALER: `${SKILL_ICONS}/void/small/end/ingot_void_warped.png`,
	MELTDOWN: `${SKILL_ICONS}/void/small/hammer/hammer_wildfire_remembered.png`,
	OVERCHARGED: [ELEMENTS, "AtlasTexture_magic_icon"],
	HAVE_AN_ICE_DAY: [ELEMENTS, "AtlasTexture_frost_icon"],
	INSTANT_REGRET: `${SKILL_ICONS}/void/small/darkness_grows/cinder_purple.png`,
	ROCK_BOTTOM: `${SKILL_ICONS}/normal/small/earnings/coin_copper.png`,
	HIT_THE_GROUND_RUNNING: `${SKILL_ICONS}/normal/small/hammer/hammer_swing.png`,
	ICARUS: `${SKILL_ICONS}/normal/small/furnace/sun.png`,
	RUNNING_ON_FUMES: `${SKILL_ICONS}/normal/small/bellows/bellows_2.png`,
	LUCKY_THIRTEEN: `${SKILL_ICONS}/normal/small/mercy/hand_gripping_hammer.png`,
	DEJA_VU: `${SKILL_ICONS}/void/small/wisdom/two_suns.png`,
	MARBLE_RAIN: `${SKILL_ICONS}/normal/small/earnings/coin_gold.png`,
	HUMAN_METRONOME: `${SKILL_ICONS}/void/small/game_changer/anvil_musical.png`,
	CAN_OPENER: `${SKILL_ICONS}/normal/small/ingots/ingots_steel.png`,
	BOING: `${SKILL_ICONS}/normal/small/ingots/ingots_gold.png`,
	FIRST_FIX: `${SKILL_ICONS}/normal/small/hammer/hammer_copper.png`,
	LIFETIME_SERVICE: `${SKILL_ICONS}/normal/small/mercy/seal_royal.png`,
	MARBLE_PILE: `${SKILL_ICONS}/void/small/wisdom/coins_ghostly.png`,
	MARBLE_MILLIONAIRE: `${SKILL_ICONS}/void/small/earnings/diamond.png`,
	ALL_IN: `${SKILL_ICONS}/normal/small/earnings/handshake.png`,
	CLIMBING_THE_TREE: `${SKILL_ICONS}/void/small/epilogue/mountain_gold.png`,
	LOST_IN_THE_VOID: `${SKILL_ICONS}/void/small/epilogue/sun_purple.png`,
	UNION_BREAK: `${SKILL_ICONS}/normal/small/furnace/moon.png`,
	BOOKWORM: `${SKILL_ICONS}/void/small/game_changer/brain_radiating.png`,
};
const MARBLE_TIERS = { PEBBLE: "Pebble", TRIBLE: "Tribble", EMERARBLE: "Emerarble", MARBLE: "Marble", STARBLE: "Starble", SPARKLE: "Sparkle" };

function plain(text) {
	return text.replace(/\[\/?[^\]]+\]/g, "").replace(/\*\*(.+?)\*\*/g, "$1").replaceAll("`", "").trim();
}

function markdownRows(text) {
	return text.split("\n").filter((line) => line.startsWith("|") && !/^\|[- :|]+$/.test(line)).map((line) => line.split("|").slice(1, -1).map((part) => plain(part)));
}

function introduction(text, heading) {
	const after = heading ? text.slice(text.indexOf(heading) + heading.length) : text;
	return plain(after.split("\n").find((line) => /^[\p{L}]/u.test(line) && !line.startsWith("Source:")) ?? "");
}

function marbleAmount(amount) {
	return amount < 1_000_000 ? amount.toLocaleString("en-US") : new Intl.NumberFormat("en-US", { notation: "compact", compactDisplay: "long" }).format(amount);
}

function enumNames(text, name) {
	return text.match(new RegExp(`enum ${name} \\{([^}]+)\\}`))[1].split(",").map((entry) => entry.trim()).filter(Boolean);
}

function addHatnotes(pages, sections) {
	const kinds = { hammers: "hammer", metals: "metal", skills: "skill", "void-skills": "void skill", cooksmithing: "dish", smashing: "smashable", "streak-and-stamina": "mechanic", currency: "currency", achievements: "achievement" };
	const name = (title) => title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z\d]+/g, " ").trim();
	const entries = [...pages.map((page) => ({ target: page, title: page.title, href: page.href, kind: kinds[page.section] })), ...sections.map((section) => ({ target: section, title: section.title, href: section.href, kind: "section" }))];
	const groups = Map.groupBy(entries, (entry) => name(entry.title));
	for (const group of groups.values()) {
		if (group.length < 2) continue;
		if (new Set(group.map((entry) => entry.kind)).size < group.length) throw new Error(`Wiki pages share a name and a kind: ${group.map((entry) => entry.href).join(", ")}`);
		for (const entry of group) entry.target.hatnote = { title: entry.title, kind: entry.kind, others: group.filter((other) => other !== entry).map(({ title, href, kind }) => ({ title, href, kind })) };
	}
}

export async function generateCatalog({ source, images, revision, crescendo }) {
	const pages = [];
	const sections = [];
	for (const [id, title, icon, intro, nav = true] of SECTIONS) sections.push({ id, title, href: `${ROOT}/${id}`, intro, icon: icon && await images.copy(icon), nav, tables: [] });
	const achievementTile = async (icon, key) => {
		const theme = icon.source.includes("/void/") ? "void" : "normal";
		const background = await images.copy(`${SKILL_ICONS}/${theme}/large/bgs/${theme === "void" ? "bg_big_dark" : "bg_big_beige"}.png`);
		const frame = await images.copy(`${SKILL_ICONS}/${theme}/large/frames/${theme === "void" ? "frame_big_purple" : "frame_big_gold"}.png`);
		const sprite = icon.frame ?? { x: 0, y: 0, width: icon.width, height: icon.height };
		const scale = Math.max(1, Math.floor(32 / Math.max(sprite.width, sprite.height)));
		const tile = createCanvas(frame.width, frame.height);
		const context = tile.getContext("2d");
		context.imageSmoothingEnabled = false;
		context.fillStyle = "#191219";
		context.fillRect(0, 0, tile.width, tile.height);
		context.drawImage(await images.load(background), (tile.width - background.width) / 2, (tile.height - background.height) / 2);
		context.drawImage(await images.load(icon), sprite.x, sprite.y, sprite.width, sprite.height, Math.round((tile.width - sprite.width * scale) / 2), Math.round((tile.height - sprite.height * scale) / 2), sprite.width * scale, sprite.height * scale);
		context.drawImage(await images.load(frame), 0, 0);
		return images.composite(`achievements/${key}.png`, tile, [background, icon, frame]);
	};
	const atlasIcon = async (sceneFile, id) => {
		const scene = await source(sceneFile);
		const block = scene.match(new RegExp(`\\[sub_resource type="AtlasTexture" id="${id}"\\]\\natlas = ExtResource\\("([^"]+)"\\)\\nregion = Rect2\\(([^)]+)\\)`));
		const texture = scene.match(new RegExp(`\\[ext_resource type="Texture2D"[^\\n]*path="res://([^"]+)"[^\\n]*id="${block[1]}"`))[1];
		const [x, y, width, height] = block[2].split(",").map(Number);
		const asset = await images.copy(texture);
		return asset && { ...asset, frame: { x, y, width, height } };
	};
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
			page.facts.push(fact("Top streak", value(text, "COMBO_TIERS").at(-1).mult, file, "COMBO_TIERS", "×"));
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
	const swordScene = "mechanics/forge/sword/sword.tscn";
	const bump = (await source(swordScene)).match(/\[sub_resource type="AtlasTexture"[^\n]*\]\n(?:[^\n]+\n)*?region = Rect2\(([^)]+)\)/)[1].split(",").map(Number);
	const sheetPattern = sword.match(/"res:\/\/(assets\/visual\/swords\/sword_%s_%s\.png)"/)[1];
	for (const metal of Object.values(metalNames)) {
		const items = [];
		for (const shape of Object.values(value(sword, "SHAPE_NAMES"))) {
			const sheet = await images.copy(sheetPattern.replace("%s", metal).replace("%s", shape));
			if (sheet) items.push({ title: "", caption: "", icon: { ...sheet, frame: { x: bump[0], y: bump[1], width: bump[2], height: bump[3] } } });
		}
		const page = pages.find((entry) => entry.id === id("metals", metal));
		page.gallery = { title: `${label(metal)} swords`, items };
		page.sources.push(...sourceRefs(swordFile, "SHAPE_NAMES"), ...sourceRefs(swordScene, "bump"));
	}
	const swordSceneText = await source(swordScene);
	const sceneRegion = (name) => swordSceneText.match(new RegExp(`\\[node name="${name}"[^\\]]*\\]\\n(?:[^\\n]+\\n)*?region_rect = Rect2\\(([^)]+)\\)`))[1].split(",").map(Number);
	const bladePart = await source("mechanics/forge/sword/blade_part.tscn");
	const bumpStep = sword.match(/Rect2\(frame_idx \* (\d+), (\d+), (\d+), (\d+)\)/);
	const hiltTexture = swordSceneText.match(/\[ext_resource type="Texture2D"[^\n]*path="res:\/\/([^"]*hilts\.png)"/)?.[1] ?? "assets/visual/swords/hilts.png";
	const steelScene = await source("mechanics/forge/sword/steel_sword.tscn");
	const visuals = await metalVisuals({
		images,
		armor: await images.copy(steelScene.match(/\[ext_resource type="Texture2D"[^\n]*path="res:\/\/([^"]*armor[^"]*\.png)"/)[1]),
		sheets: Object.fromEntries(await Promise.all(Object.values(metalNames).map(async (metal) => [metal, await images.copy(sheetPattern.replace("%s", metal).replace("%s", "basic"))]))),
		hilts: await images.copy(hiltTexture),
		regions: { tile: bladePart.match(/region_rect = Rect2\(([^)]+)\)/)[1].split(",").map(Number), point: sceneRegion("PointSprite"), hilt: sceneRegion("HiltSprite"), bump: [0, Number(bumpStep[2]), Number(bumpStep[3]), Number(bumpStep[4])], step: Number(bumpStep[1]), frames: Number(sword.match(/for frame_idx in range\((\d+)\)/)[1]) },
	});
	for (const [metal, animation] of Object.entries(visuals)) pages.find((entry) => entry.id === id("metals", metal)).animation = animation;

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
		const page = add("cooksmithing", food, label(food), hintStrings.join(" · "), {
			facts: [fact("Tool", label(tool), file, "tool"), fact("Verb", verb, file, "verb"), fact("Base value", effective.base_value, properties.base_value === undefined ? foodFile : sceneFile, "base_value", "marbles"), fact("Perfect bonus", value(foodBase, "PERFECT_MULTIPLIER"), foodFile, "PERFECT_MULTIPLIER", "×")],
			relations: [{ id: upgrades.get(value(state, "FOODS").indexOf(food) < value(state, "STARTER_FOODS") ? "cooksmithing" : "flipside").id, kind: "unlocked-by" }],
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
			relations: [{ id: upgrades.get(object.tier ? "smash_hit" : "blacksmashing").id, kind: "unlocked-by" }],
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
	const gallery = [];
	const marbleSources = [];
	for (const [tier, sceneFile] of Object.entries(value(currency, "TIER_SCENES"))) {
		const scenePath = sceneFile.match(/res:\/\/([^"]+)/)[1];
		const scene = await source(scenePath);
		const sheet = scene.match(/\[ext_resource type="Texture2D"[^\n]*path="res:\/\/([^"]+)"/)[1];
		const columns = Number(scene.match(/^hframes = (\d+)/m)[1]);
		const scriptFile = scenePath.replace(/\.tscn$/, ".gd");
		const types = [...(await source(scriptFile)).matchAll(/MarbleType\.(\w+):\s*\{"frame": (\d+), "value": ([\d_]+)\}/g)];
		const asset = await images.copy(sheet);
		const width = asset.width / columns;
		for (const [, name, frame, amount] of types) {
			if (denominations[Number(amount.replaceAll("_", ""))] !== name) throw new Error(`Marble ${name} missing from MARBLE_VALUES`);
			gallery.push({ title: MARBLE_TIERS[tier], caption: marbleAmount(Number(amount.replaceAll("_", ""))), icon: { ...asset, frame: { x: Number(frame) * width, y: 0, width, height: asset.height } } });
		}
		marbleSources.push(...sourceRefs(scenePath), ...sourceRefs(scriptFile, "TYPE_INFO"));
	}
	if (gallery.length !== Object.keys(denominations).length) throw new Error("Marble gallery does not cover every denomination");
	add("currency", "marbles", "Marbles", "", { facts: [fact("Starting balance", value(state, "total_currency"), stateFile, "total_currency", "marbles")], gallery: { title: "Every marble", items: gallery }, sources: [...sourceRefs(currencyFile, "MARBLE_VALUES"), ...marbleSources] });
	const prestigeBody = functionBody(state, "prestige_reward");
	const divisor = Number(prestigeBody.match(/\/\s*([\d_]+(?:\.\d+)?)/)[1].replaceAll("_", ""));
	const earnings = [1, 10, 100, 1_000, 10_000].map((factor) => divisor * factor);
	add("currency", "voidstars", "Voidstars", "", { facts: [fact("Prestige earnings divisor", divisor, stateFile, "prestige_reward", "marbles")], tables: [{ title: "How many Voidstars?", columns: ["Marbles earned in the climb", "Voidstars"], rows: earnings.map((amount) => [amount, Math.floor(Math.sqrt(amount / divisor))]), sources: sourceRefs(stateFile, "prestige_reward") }], relations: [{ id: "skills/prestige", kind: "related" }], sources: sourceRefs(stateFile, "prestige_reward") });

	const achievementsFile = "utils/global/achievement_manager.gd";
	const achievements = await source(achievementsFile);
	const references = declarations(achievements);
	const thresholds = value(achievements, "THRESHOLDS", references);
	const achievementDocs = "tools/steam/achievements.md";
	for (const row of markdownRows(await source(achievementDocs)).filter((entry) => entry[0].startsWith("ACH_"))) {
		const [apiName, title, description, hidden] = row;
		if (!(apiName in thresholds)) throw new Error(`Steam achievement missing from game thresholds: ${apiName}`);
		const summary = thresholds[apiName] > 1 ? description.replace(/\b(?:\d[\d,]*|three)\b/i, thresholds[apiName].toLocaleString("en-US")) : description;
		const iconSpec = ACHIEVEMENT_ICONS[apiName.replace(/^ACH_/, "")];
		if (!iconSpec) throw new Error(`Achievement has no wiki icon: ${apiName}`);
		const icon = Array.isArray(iconSpec) ? await atlasIcon(...iconSpec) : await images.copy(iconSpec);
		add("achievements", slug(apiName.replace(/^ACH_/, "")), title, summary, {
			icon,
			tile: await achievementTile(icon, slug(apiName.replace(/^ACH_/, ""))),
			facts: [fact("Progress target", thresholds[apiName], achievementsFile, "THRESHOLDS"), fact("Hidden on Steam", hidden === "yes", achievementDocs, apiName)],
			sources: [...sourceRefs(achievementsFile, apiName), ...sourceRefs(achievementDocs, apiName)],
		});
	}

	const spawnLevels = value(state, "METAL_SPAWN_LEVELS");
	const spawnMetals = [...new Set(spawnLevels.flatMap((row) => Object.keys(row)))].sort((left, right) => Number(left) - Number(right));
	const spawnNotes = state.slice(state.indexOf("const METAL_SPAWN_LEVELS")).split("\n").slice(1, spawnLevels.length + 1).map((line) => line.match(/#\s*(.+)$/)?.[1].trim());
	if (spawnNotes.some((note) => !note)) throw new Error("Every METAL_SPAWN_LEVELS row needs a comment naming its upgrade");
	const spawnLabel = (note) => note.startsWith("base") ? "At the start" : `After ${note.replace(/^(\w+?)(smithing| orders)/, (_, metal, kind) => `${label(metal)}${kind}`)}`;
	sections.find((section) => section.id === "metals").tables.push({ title: "Which metals get ordered", columns: ["Upgrades bought", ...spawnMetals.map((metal) => label(Object.values(metalNames)[Number(metal)]))], rows: spawnLevels.map((row, index) => [spawnLabel(spawnNotes[index]), ...spawnMetals.map((metal) => row[metal] ? `${row[metal]}%` : "")]), sources: sourceRefs(stateFile, "METAL_SPAWN_LEVELS") });
	const staminaBar = async (frameRegion, color, fill, name) => {
		const forge = await source("levels/forge.gd");
		const forgeScene = await source("levels/forge.tscn");
		const sheet = await images.copy("assets/visual/ui/stamina_bar.png");
		const region = forge.match(new RegExp(`${frameRegion}\\.region = Rect2\\(([^)]+)\\)`))[1].split(",").map(Number);
		const offsets = (node) => ["left", "top", "right", "bottom"].map((side) => Number(forgeScene.match(new RegExp(`\\[node name="${node}"[^\\]]*\\]\\n(?:[^\\n]+\\n)*?offset_${side} = ([\\d.]+)`))[1]));
		const [frameLeft, frameTop] = offsets("StaminaFrame");
		const [barLeft, barTop, barRight, barBottom] = offsets("StaminaBar");
		const full = createCanvas(region[2], region[3]);
		const context = full.getContext("2d");
		context.drawImage(await images.load(sheet), ...region, 0, 0, region[2], region[3]);
		context.fillStyle = "#1a1a1a";
		context.fillRect(barLeft - frameLeft, barTop - frameTop, barRight - barLeft, barBottom - barTop);
		context.fillStyle = `#${value(forge, color)[0]}`;
		context.fillRect(barLeft - frameLeft, barTop - frameTop, Math.round((barRight - barLeft) * fill), barBottom - barTop);
		const half = region[3] * 2;
		const mini = createCanvas(half, region[3]);
		mini.getContext("2d").drawImage(full, 0, 0, half / 2, region[3], 0, 0, half / 2, region[3]);
		mini.getContext("2d").drawImage(full, region[2] - half / 2, 0, half / 2, region[3], half / 2, 0, half / 2, region[3]);
		return images.composite(`stamina-${name}.png`, mini, [sheet]);
	};
	const pageIcons = {
		"currency/marbles": gallery.find((item) => item.title === "Marble").icon,
		"skills/prestige": await images.copy(`${SKILL_ICONS}/stars/star_light_pink.png`),
		"currency/voidstars": await images.copy("assets/visual/skill_icons/stars/star_light_pink_small.png"),
		"streak-and-stamina/streak": await images.copy("assets/visual/skill_icons/normal/small/furnace/flame_small.png"),
		"streak-and-stamina/stamina": await staminaBar("stamina_frame_green", "STAMINA_COLOR_NORMAL", 0.75, "full"),
		"streak-and-stamina/exhaustion": await staminaBar("stamina_frame_red", "STAMINA_COLOR_DEPLETED", 0.15, "exhausted"),
	};
	sections.find((section) => section.id === "currency").icon = pageIcons["currency/marbles"];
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
	await addHammerPages(pages, source, crescendo.art.hammers, images);
	addPlayerFacts(pages);
	addHatnotes(pages, sections);
	const trees = await buildSkillTrees({ source, images, pages });
	return { version: 1, sourceRevision: revision, trees, homeIcon: await images.copy("assets/visual/branding/hammerbound_icon/32.png"), sections, pages };
}
