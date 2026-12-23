import { createCanvas } from "@napi-rs/canvas";
import { functionBody, returnValue, slug, value } from "./godot.mjs";

const HAMMER_METALS = { pennyroyal: 0, crescendo: 1, hex: 2, wildfire: 3, "coup-de-grace": 4, singularity: 6 };
const ACHIEVEMENTS = {
	pennyroyal: [],
	crescendo: ["HUMAN_METRONOME"],
	wildfire: ["ICARUS", "MELTDOWN"],
	hex: ["HAVE_AN_ICE_DAY", "MELTDOWN"],
	"coup-de-grace": [],
	singularity: ["ONE_HIT_WONDER"],
};

const PLAYSTYLES = { pennyroyal: "Stamina and heat", crescendo: "Rhythm", wildfire: "Heat meter", hex: "Elements and spells", "coup-de-grace": "Stamina and heat", singularity: "Charge meter" };

function percent(amount) {
	return `${Number((amount * 100).toFixed(2))}%`;
}

function stronger(multiplier) {
	return `${percent(multiplier - 1)} stronger`;
}

async function hexBars(source, images) {
	const barScene = await source("ui/hex/element_bar.tscn");
	const forge = await source("levels/forge.gd");
	const sheet = await images.copy("assets/visual/ui/stamina_bar.png");
	const frameName = forge.match(/stamina_frame_magic = (\w+)/)[1];
	const frame = forge.match(new RegExp(`${frameName}\\.region = Rect2\\(([^)]+)\\)`))[1].split(",").map(Number);
	const region = async (material, shader) => {
		const own = barScene.match(new RegExp(`id="${material}"\\]\\n(?:[^\\n]+\\n)*?shader_parameter/region = Vector4\\(([^)]+)\\)`));
		return (own?.[1] ?? (await source(shader)).match(/uniform vec4 region = vec4\(([^)]+)\)/)[1]).split(",").map((part) => Number.parseFloat(part));
	};
	const image = await images.load(sheet);
	const bars = {};
	const fills = {};
	for (const [element, material, shader] of [["fire", "ShaderMaterial_fire", "utils/vfx/shaders/StaminaLava.gdshader"], ["frost", "ShaderMaterial_frost", "utils/vfx/shaders/StaminaIce.gdshader"], ["magic", "ShaderMaterial_lightning", "utils/vfx/shaders/StaminaLava.gdshader"]]) {
		const [x, y, width, height] = await region(material, shader);
		fills[element] = [x, y, width, height];
		const canvas = createCanvas(frame[2], frame[3]);
		const context = canvas.getContext("2d");
		context.imageSmoothingEnabled = false;
		context.drawImage(image, ...frame, 0, 0, frame[2], frame[3]);
		context.drawImage(image, x, y, width, height, (frame[2] - width) / 2, (frame[3] - height) / 2, width, height);
		const asset = await images.composite(`hex-bar-${element}.png`, canvas, [sheet]);
		bars[element] = { src: asset.src, width: asset.width, height: asset.height };
	}
	const hud = createCanvas(frame[2], frame[3]);
	const hudContext = hud.getContext("2d");
	hudContext.imageSmoothingEnabled = false;
	hudContext.drawImage(image, ...frame, 0, 0, frame[2], frame[3]);
	const [, , fillWidth, fillHeight] = fills.fire;
	const left = (frame[2] - fillWidth) / 2;
	const top = (frame[3] - fillHeight) / 2;
	const third = Math.round(fillWidth / 3);
	hudContext.fillStyle = "#1a1a1a";
	hudContext.fillRect(left, top, fillWidth, fillHeight);
	hudContext.drawImage(image, fills.fire[0], fills.fire[1], third, fillHeight, left, top, third, fillHeight);
	hudContext.drawImage(image, fills.magic[0], fills.magic[1], third, fillHeight, left + fillWidth - third, top, third, fillHeight);
	const hudAsset = await images.composite("bar-hex.png", hud, [sheet]);
	bars.hud = { src: hudAsset.src, width: hudAsset.width, height: hudAsset.height };
	return bars;
}

async function hammerBars(source, images) {
	const forge = await source("levels/forge.gd");
	const forgeScene = await source("levels/forge.tscn");
	const sheet = await images.copy("assets/visual/ui/stamina_bar.png");
	const image = await images.load(sheet);
	const frame = (name) => forge.match(new RegExp(`${forge.match(new RegExp(`${name} = (\\w+)\\n`))?.[1] ?? name}\\.region = Rect2\\(([^)]+)\\)`))[1].split(",").map(Number);
	const offsets = (node) => ["left", "top", "right", "bottom"].map((side) => Number(forgeScene.match(new RegExp(`\\[node name="${node}"[^\\]]*\\]\\n(?:[^\\n]+\\n)*?offset_${side} = ([\\d.]+)`))[1]));
	const [frameLeft, frameTop] = offsets("StaminaFrame");
	const [barLeft, barTop, barRight, barBottom] = offsets("StaminaBar");
	const fill = { x: barLeft - frameLeft, y: barTop - frameTop, width: barRight - barLeft, height: barBottom - barTop };
	const color = (name) => `#${value(forge, name)[0]}`;
	const textured = (region) => (context, share) => context.drawImage(image, region[0], region[1], Math.round(region[2] * share), region[3], fill.x, fill.y, Math.round(fill.width * share), fill.height);
	const flat = (name) => (context, share) => {
		context.fillStyle = color(name);
		context.fillRect(fill.x, fill.y, Math.round(fill.width * share), fill.height);
	};
	const lava = (await source("utils/vfx/shaders/StaminaLava.gdshader")).match(/uniform vec4 region = vec4\(([^)]+)\)/)[1].split(",").map(Number);
	const voidBar = (await source("mechanics/forge/hammers/singularity/void_bar.tscn")).match(/region = Rect2\(([^)]+)\)/)[1].split(",").map(Number);
	const recipes = {
		pennyroyal: ["stamina_frame_green", flat("STAMINA_COLOR_NORMAL"), 0.75],
		"coup-de-grace": ["stamina_frame_green", flat("STAMINA_COLOR_NORMAL"), 0.75],
		wildfire: ["stamina_frame_hot", textured(lava), 0.7],
		singularity: ["stamina_frame_void", textured(voidBar), 0.8],
	};
	const bars = {};
	for (const [slug, [frameName, paint, share]] of Object.entries(recipes)) {
		const region = frame(frameName);
		const canvas = createCanvas(region[2], region[3]);
		const context = canvas.getContext("2d");
		context.imageSmoothingEnabled = false;
		context.drawImage(image, ...region, 0, 0, region[2], region[3]);
		context.fillStyle = "#1a1a1a";
		context.fillRect(fill.x, fill.y, fill.width, fill.height);
		paint(context, share);
		const asset = await images.composite(`bar-${slug}.png`, canvas, [sheet]);
		bars[slug] = { src: asset.src, width: asset.width, height: asset.height };
	}
	return bars;
}

export async function addHammerPages(pages, source, images, art) {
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
	const bars = { ...(await hammerBars(source, art)), hex: (await hexBars(source, art)).hud };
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
			case "crescendo": stats = [friendly("Strikes per crescendo", "Notes per sequence", `${fromFact("Notes per sequence").value}`)]; break;
			case "wildfire": stats = [friendly("Hot zone", "Hot pocket starts", `${fromFact("Hot pocket starts").value} to ${fromFact("Meltdown heat").value} heat`), friendly("Hot zone hits", "Hot pocket damage", stronger(fromFact("Hot pocket damage").value)), friendly("Each strike adds", "Heat per strike", `${fromFact("Heat per strike").value} heat`), friendly("Bellows cool", "Bellows cooling", `${fromFact("Bellows cooling").value} heat`)]; break;
			case "hex": {
				const file = "mechanics/forge/hammers/hex/hex.gd";
				const text = await source(file);
				const charges = Number(functionBody(text, "cast").match(/stored_count -= (\d+)/)[1]);
				const frost = Number(text.match(/element == Element.FROST and stored_count == (\d+)/)[1]);
				const overload = Number(text.match(/if stored_count == (\d+)/)[1]);
				const hexBar = await hexBars(source, art);
				const barScene = await source("ui/hex/element_bar.tscn");
				const sheet = await art.copy("assets/visual/ui/elements_2.png");
				page.elements = Object.fromEntries(["frost", "fire", "magic"].map((element) => {
					const [x, y, width, height] = barScene.match(new RegExp(`id="AtlasTexture_${element}_icon"\\]\\natlas = [^\\n]+\\nregion = Rect2\\(([^)]+)\\)`))[1].split(",").map(Number);
					return [element, { ...sheet, frame: { x, y, width, height } }];
				}));
				page.sections = [
					...(page.sections ?? []),
					{ title: "Fire spell", bar: hexBar.fire, capture: "hammer-hex-fire", text: `Collect [[element:fire]]×${charges} and hold right click. The sword glows and every bump settles flat.` },
					{ title: "Magic spell", bar: hexBar.magic, capture: "hammer-hex-magic", text: `Collect [[element:magic]]×${charges} and hold right click. Lightning strikes every bump and they straighten at once.` },
					{ title: "Frost shatters", bar: hexBar.frost, capture: "hammer-hex-frost", text: `Collect [[element:frost]]×${frost} and the sword freezes solid and shatters. You lose that sword, and the run goes on.` },
					{ title: "Too much of a good thing", capture: "hammer-hex-overload-magic", text: `[[element:fire]]×${overload} melts the hammer, the sword and the anvil. [[element:magic]]×${overload} blows the hammer apart. Either way, the run ends.` },
				];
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
		if ([0, 3, 4].includes(metal)) stats.push(note("Wind-up", `${chargeTime} seconds`, hammerFile, "CHARGE_TIME"));
		page.hammer = {
			image: images[page.slug],
			...(bars[page.slug] ? { bar: bars[page.slug] } : {}),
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
