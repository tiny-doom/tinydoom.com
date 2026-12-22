const HAMMERS = {
	pennyroyal: {
		hook: "The forgiving starter. Wind up, let go, hit the bump, and keep the sword at a comfy heat.",
		steps: ["Point at the bump on the sword.", "Hold the left mouse button to wind up, then let go to strike.", "Each wound-up swing uses some stamina, which refills while you rest.", "Keep the sword warm. Right click works the bellows.", "Quick little taps are free and chip off Steel armor."],
	},
	crescendo: {
		hook: "Hammer to the beat. Four clean strikes in a row land a crescendo, a big finishing hit.",
		steps: ["A little sheet shows your next four strikes.", "A blue note means strike with left click. A red note means right click.", "Point at the bump and strike on the beat.", "Four clean strikes in a row land a crescendo.", "A wrong button or an off-beat strike starts the four over. The sword is safe as long as you hit the bump."],
	},
	wildfire: {
		hook: "Every swing heats the sword, and the hotter it is, the harder you hit. Cool it by aiming the bellows at the sword.",
		steps: ["Your stamina bar is a heat meter.", "Every strike heats the sword, and it warms up a little by itself too.", "The hotter the sword, the more damage each hit does.", "To cool it, aim the bellows at the sword and pump with right click.", "If the meter reaches the top, everything melts and the run ends."],
		sections: [{ title: "Cooling the sword", capture: "hammer-wildfire-bellows", text: "Point the bellows at the sword instead of the furnace and pump. The heat meter drops with every puff." }],
	},
	hex: {
		hook: "Spellcasting. Collect fire or magic, then cast a spell that fixes the whole sword at once.",
		steps: ["A cursor sweeps across a bar of elements.", "Tap the bump while the cursor is on fire or magic to collect it.", "The same element again adds to your stack. A different one wipes it.", "With enough of one kind, hold right click to cast."],
	},
	"coup-de-grace": {
		hook: "A glass cannon: high risk, high reward. It's Pennyroyal with harder hits, and one mistake breaks the hammer and the sword and ends the run.",
		steps: ["Wind up and strike just like Pennyroyal.", "Every good hit lands harder.", "One bad strike breaks the hammer and the sword, and the run ends on the spot.", "It ignores upgrades that forgive mistakes."],
		sections: [{ title: "One mistake", capture: "hammer-coup-de-grace-break", text: "A bad strike shatters the hammer and the sword together." }],
	},
	singularity: {
		hook: "One huge swing at a time. Let go inside the purple zone for a superhit.",
		steps: ["Hold left click to fill the charge meter.", "Let go while it's inside the purple zone. That's a superhit: one huge hit that usually fixes the whole sword.", "Let go too early and you fumble. Too late and the blade shatters.", "Every superhit in a row raises your [[streak-and-stamina/streak|streak]], up to {comboMax}. A miss resets it.", "The purple zone shrinks as your streak climbs."],
		sections: [{ title: "The superhit", capture: "hammer-singularity-superhit", text: "Let go with the meter inside the purple zone, and the hammer comes down with everything it has." }],
	},
};

const METALS = {
	copper: { hook: "The plain one: a single bump that stays put.", steps: ["Hit the bump the way your hammer likes until it's flat."] },
	steel: { hook: "The bump wears armor. Knock the armor off, then fix the bump underneath.", steps: ["Each hit knocks off one piece of armor, however hard you swing.", "{armor} hits clear the armor.", "Then the bump is bare. Fix it as usual."] },
	gold: { hook: "Springy: right when you finish, the bump can pop back up.", steps: ["Fix the bump as usual.", "On the finishing hit it may pause, then spring back up to full.", "Fix it again. Each time, it gets less likely to spring back."] },
	mithril: { hook: "Two bumps on a seesaw: push one down and the other goes up.", steps: ["Hit one bump and it sinks while the other rises.", "Switch sides back and forth.", "Once the other bump is low enough, the finishing hit clears both."] },
	kingsbane: { hook: "The Evil Bump. A glowing, cursed bump: touch it and your hammer shatters and the run ends. Break the blade around it instead.", steps: ["The bump glows with an evil light. Stay off it.", "Strike the blade on either side of the bump.", "Touch the bump and your hammer shatters on the spot, and the run is over.", "One good strike on the blade breaks the sword apart, and that finishes the order."], sections: [{ title: "Touching the bump", capture: "metal-kingsbane-shatter", text: "One hit on the cursed bump and the hammer flies apart." }] },
	nightsilver: { hook: "The Living Bump. It has its own little health bar, and it ducks under the blade and pops up somewhere else.", steps: ["A small health bar shows how much the bump has left.", "When it's idle, it breathes gently up and down.", "Now and then it ducks under the blade and pops up at a new spot, with the same health.", "Follow it and keep hitting until the bar is empty."] },
	voidstone: { hook: "Bumpocalypse: five to ten little bumps, one after another. The most valuable metal there is.", steps: ["One or two small bumps show up at a time, in random spots.", "One hit flattens each one.", "Another pops up somewhere else until they're all gone."] },
};

const FOOD = {
	steak: { hook: "Toss the steak in the pan to flip it and cook both sides the same, then serve.", steps: ["Hold left click to lift the pan, then let go to toss.", "Slide the pan under the steak to catch it.", "Flip it so both sides cook evenly.", "Hold right click while it lies flat to serve.", "Even, at medium rare or well done, is perfect."] },
	pancake: { hook: "Flip it like the steak, and watch the edge: it lifts when the side in the pan is ready.", steps: ["Hold and let go of left click to toss, and catch it with the pan.", "When the edge lifts, that side is done. Flip it.", "Cook both sides golden.", "Hold right click while it lies flat to serve."] },
	banana: { hook: "A bent banana on the anvil. Four gentle taps straighten it.", steps: ["Tap the banana gently. Each tap straightens it a bit.", "A real swing squashes it.", "Every tap nudges it along the anvil. Keep it on the anvil.", "The fourth tap serves a perfect banana."] },
	wine: { hook: "Pour from the jug into the goblet in one go and stop at the line.", steps: ["Hold left click to pour and let go to stop.", "Aim the stream into the goblet.", "The wine sloshes, so it's judged once it settles.", "Spill over the rim and the order is ruined."] },
	popcorn: { hook: "Kernels pop out one by one, faster and faster. Catch them with the crucible.", steps: ["Move the crucible under each falling kernel.", "They pop faster and faster.", "You're paid for how many you catch."] },
	roast: { hook: "Shake salt onto the roast before time runs out.", steps: ["Wiggle the mouse back and forth fast to shake the salt box.", "Every shake drops a pinch of salt.", "Land enough pinches before the timer ends for a perfect roast."] },
};

const SYSTEMS = {
	"streak-and-stamina/streak": ["Keep hitting well and your streak grows, and so does your pay. One bad hit resets it.", "The higher your streak, the more each sword pays. The Hot Streak upgrade fills it faster, and other upgrades raise the top.", "Singularity is a special case with a streak of its own: every superhit in a row raises it, up to {comboMax}, and a miss resets it."],
	"streak-and-stamina/stamina": ["Winding up a swing costs stamina. It refills while you rest.", "Only Pennyroyal and Coup de Grâce use stamina. Run out and you get exhausted, which resets your streak. The other hammers have their own meters instead."],
	"streak-and-stamina/exhaustion": ["Run out of stamina and you get exhausted. The game slows down and your streak resets.", "It lasts until your stamina refills or the run ends. Everything slows down together, and a heartbeat and a pulsing bar let you know."],
	"currency/marbles": ["Marbles are the money of the forge. You earn them by fixing swords, cooking and smashing things, and spend them in the normal skill tree.", "Bigger amounts show up in your jar as fancier marbles. Here's every one."],
	"currency/voidstars": ["Voidstars come from prestige, and they buy upgrades in the void skill tree that you keep for good.", "Prestige starts your climb over. You lose your marbles and normal upgrades, but keep your void upgrades, achievements and remembered hammers. The more marbles you earned in the climb, the more Voidstars you get, though each extra one takes more marbles than the last."],
};

const SMASHABLES = {
	"piggy-bank": "A piggy bank full of loot that bursts into marbles when it breaks.",
	hourglass: "An hourglass that spills sand as you smash it.",
	vase: "A breakable vase. Keep it on the anvil while you smash it.",
	"snow-globe": "A snow globe that spills snow when you hit it.",
	teapot: "A teapot that splashes tea when you hit it.",
	watermelon: "A heavy watermelon that stays squashed on the anvil after the last hit.",
	"rubber-duck": "A rubber duck that always takes the same number of hits, however hard you swing.",
	"jewelry-box": "A jewelry box full of loot that bursts into marbles when it breaks.",
	lute: "A light lute that plays musical notes when you hit it.",
	beehive: "A beehive that lets loose a swarm of bees when it breaks.",
	"marble-bust": "A heavy stone bust that takes a lot of hits.",
	"church-bell": "A heavy bell that rings when you hit it.",
	safe: "A tough safe full of loot that pays very well.",
};

const SMASHING = { steps: ["Left click swings and right click pumps the bellows, whatever hammer you brought.", "Every hit knocks the object sideways along the anvil.", "Blow it back toward the middle with the bellows before it falls off the edge.", "Keep hitting until it shatters into marbles."] };

function percent(amount) {
	return `${Number((amount * 100).toFixed(2))}%`;
}

function sentenceCase(text) {
	return text.charAt(0) + text.slice(1).toLowerCase();
}

function factValue(page, label) {
	return page.facts.find((fact) => fact.label === label)?.value;
}

function shown(fact, label, display) {
	return { ...fact, label, ...(display === undefined ? {} : { display }) };
}

function playerFacts(page) {
	const facts = [];
	const add = (name, label, display) => {
		const fact = page.facts.find((entry) => entry.label === name);
		if (!fact) throw new Error(`Missing ${name} on ${page.id}`);
		facts.push(shown(fact, label, typeof display === "function" ? display(fact.value) : display));
	};
	switch (page.section) {
		case "skills":
		case "void-skills":
			if (factValue(page, "Demo locked")) add("Demo locked", "Available in", "The full game");
			break;
		case "metals":
			add("Base HP", "Toughness", (value) => `${value}`);
			add("Base value", "Worth");
			if (page.slug === "steel") add("Armor chips", "Armor", (value) => `${value} hits to break`);
			if (page.slug === "gold") add("Successive spring-back chances", "Springs back", (value) => `${value.map(percent).join(", then ")} of the time`);
			break;
		case "cooksmithing":
			add("Tool", "Tool");
			add("Base value", "Pays");
			add("Perfect bonus", "Perfect pays", (value) => `${value} times as much`);
			if (page.slug === "popcorn") add("Kernels", "Kernels");
			if (page.slug === "roast") {
				add("Pinches Needed", "Pinches needed");
				add("Time Limit", "Time limit", (value) => `${value} seconds`);
			}
			break;
		case "smashing": {
			if (factValue(page, "Hits to break") !== undefined) add("Hits to break", "Hits to break");
			else add("HP", "Toughness", (value) => `${value}`);
			const pays = factValue(page, "Base payout versus best metal") * factValue(page, "Payout scale");
			add("Payout scale", "Pays", `${Number(pays.toFixed(2))} times your best sword`);
			if (factValue(page, "Contains loot")) add("Contains loot", "Loot inside", "Yes");
			break;
		}
		case "achievements":
			if (factValue(page, "Hidden on Steam")) add("Hidden on Steam", "Secret", "Yes");
			break;
	}
	switch (page.id) {
		case "streak-and-stamina/stamina": {
			const full = factValue(page, "Starting stamina");
			add("Stamina per strike", "Full bar", `${Math.floor(full / factValue(page, "Stamina per strike"))} swings`);
			add("Stamina refill", "Refills in", `${full / factValue(page, "Stamina refill")} seconds`);
			break;
		}
		case "streak-and-stamina/exhaustion": add("Game speed", "Game speed", (value) => `${percent(value)} of normal`); break;
		case "currency/marbles": add("Starting balance", "You start with"); break;
	}
	return facts;
}

function playerTable(table) {
	switch (table.title) {
		case "Doneness": return { ...table, title: "How it's cooked", columns: ["The verdict", "Pay"], rows: table.rows.map(([, names, pay]) => [names.map(sentenceCase).join(", "), percent(pay)]) };
		case "Streak levels": return { ...table, title: "Streak levels", columns: ["Streak", "Pay"], rows: table.rows.map(([name, multiplier]) => [name, multiplier === 1 ? "Normal" : `${multiplier} times`]) };
	}
	return table;
}

export async function addPlayerGuides(pages, source) {
	for (const file of ["docs/cooking.md", "docs/blacksmashing.md", "docs/streak-and-stamina.md", "docs/currency.md", "docs/metals.md", "docs/hammers.md"]) await source(file);
	const files = { hammers: "docs/hammers.md", metals: "docs/metals.md", cooksmithing: "docs/cooking.md", smashing: "docs/blacksmashing.md" };
	for (const page of pages) {
		const entry = { hammers: HAMMERS, metals: METALS, cooksmithing: FOOD }[page.section]?.[page.slug] ?? (page.section === "smashing" ? { hook: SMASHABLES[page.slug], ...SMASHING } : null);
		if (entry) {
			page.summary = entry.hook;
			page.steps = entry.steps;
			page.capture = `${{ hammers: "hammer", metals: "metal", cooksmithing: "dish", smashing: "smash" }[page.section]}-${page.slug}`;
			if (entry.sections) page.sections = entry.sections;
			if (!page.sources.some((source) => source.file === files[page.section])) page.sources.push({ file: files[page.section] });
		} else if (SYSTEMS[page.id]) {
			const [summary, ...paragraphs] = SYSTEMS[page.id];
			const file = { currency: "docs/currency.md", "streak-and-stamina": "docs/streak-and-stamina.md" }[page.section];
			page.summary = summary;
			page.guide = [{ title: "How it works", paragraphs, sources: [{ file }] }];
			if (!page.sources.some((source) => source.file === file)) page.sources.push({ file });
		}
	}
}

export function addPlayerFacts(pages) {
	const raw = (id, label) => pages.find((page) => page.id === id).facts.find((fact) => fact.label === label).value;
	const values = { comboMax: `${raw("hammers/singularity", "Top streak")}×`, armor: raw("metals/steel", "Armor chips") };
	const fill = (text) => text.replace(/\{(\w+)\}/g, (_, key) => {
		if (!(key in values)) throw new Error(`Unknown wiki copy placeholder: ${key}`);
		return values[key];
	});
	for (const page of pages) {
		if (page.steps) page.steps = page.steps.map(fill);
		for (const guide of page.guide ?? []) guide.paragraphs = guide.paragraphs.map(fill);
	}
	for (const page of pages) {
		page.facts = playerFacts(page);
		page.tables = page.tables.map(playerTable);
	}
}
