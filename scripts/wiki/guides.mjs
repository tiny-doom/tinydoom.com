const HAMMERS = {
	pennyroyal: {
		hook: "The forgiving starter: wind up, let go, and bring the hammer down on the bump.",
		paragraphs: ["Hold the left mouse button to wind up a swing and let go to strike. Pennyroyal likes the sword warm, and its comfortable heat range is wide. Right click works the bellows."],
		sections: [{ title: "The stamina bar", hud: true, text: "Every wound-up swing takes a bite out of the green stamina bar, and it fills back up while you rest. Quick little taps are free, and they chip Steel armor off without touching it." }],
	},
	crescendo: {
		hook: "Hammer to the beat.",
		visual: "sheet",
		paragraphs: ["The little sheet shows your next four strikes. A blue note is a left-click strike and a red note is a right-click strike. Hit the bump on the beat with the right button and its note fills in.", "Four clean strikes in a row make a crescendo: the fourth lands a big finishing hit, and a fresh sheet comes up.", "A wrong button or an off-beat strike starts the four over. As long as you hit the bump, the sword is safe."],
	},
	wildfire: {
		hook: "Every swing heats the sword, and the hotter it gets, the harder you hit.",
		sections: [
			{ title: "Hotter hits harder", hud: true, text: "Your bar is a heat meter. Every strike pushes it up, and it creeps up by itself too. The higher it is, the more damage each hit does, and the best hits sit just below the top." },
			{ title: "Cool it with the bellows", capture: "hammer-wildfire-bellows", text: "Heat only comes down when you aim the bellows at the sword itself and pump with right click. Each puff knocks the meter back." },
			{ title: "Meltdown", text: "Let the meter reach the top and the sword, the hammer and the anvil all melt. The run ends right there." },
		],
	},
	hex: {
		hook: "Spellcasting: collect fire or magic, then cast a spell that fixes the whole sword at once.",
		sections: [{ title: "The element bar", hud: true, text: "A cursor sweeps back and forth over a bar split into elements. Tap the bump while the cursor is over fire or magic to collect it. Collect the same element again and your stack grows. A different element wipes it. With enough of one kind, hold right click to cast." }],
	},
	"coup-de-grace": {
		hook: "A glass cannon: high risk, high reward.",
		paragraphs: ["Every good hit lands {coupBonus} harder. A single mistake breaks the hammer and the sword at once and ends the run, and upgrades that forgive mistakes are ignored."],
		sections: [
			{ title: "Stamina and heat", hud: true, text: "Coup de Grâce plays just like Pennyroyal: wind up, let go, and keep the sword at the right heat. Every wound-up swing spends some of the green stamina bar." },
			{ title: "One mistake", capture: "hammer-coup-de-grace-break", text: "A bad strike shatters the hammer and the sword together." },
		],
	},
	singularity: {
		hook: "One huge swing at a time.",
		sections: [
			{ title: "The charge meter", hud: true, text: "Hold left click and the charge meter fills. Let go while it's inside the purple zone for a superhit: one huge blow that usually fixes the whole sword in one go. Let go too early and the hammer fumbles. Hold on too long and the blade shatters." },
			{ title: "The superhit streak", capture: "hammer-singularity-superhit", text: "Every superhit in a row raises your [[streak-and-stamina/streak|streak]], up to {comboMax}, and the purple zone shrinks as you climb. One miss resets it." },
		],
	},
};

const METALS = {
	copper: { hook: "The plain one: a single bump that stays put.", paragraphs: ["Hit the bump the way your hammer likes until it's flat."] },
	steel: { hook: "The bump wears armor.", paragraphs: ["A plate of armor sits over the bump. Each hit knocks off one piece, however hard you swing, and it takes {armor} hits to clear it.", "Once the armor is gone the bump is bare, and you fix it like any other."] },
	gold: { hook: "Springy: right when you finish, the bump can pop back up.", paragraphs: ["Fix the bump as usual. On the finishing hit it may sit flat for a moment, then spring right back up to full.", "Fix it again. Every time it springs back, the next spring gets less likely."] },
	mithril: { hook: "Two bumps on a seesaw.", inlineCapture: false, sections: [{ title: "Hammering one side", capture: "metal-mithril-problem", text: "Hit one bump and it sinks, but the other one rises. Keep hitting the same side and the other bump just keeps coming back up." }, { title: "Switch sides", capture: "metal-mithril", text: "Go back and forth between the two bumps. Once the other bump is low enough, the finishing hit clears both." }] },
	kingsbane: { hook: "The Evil Bump. Touch it and your hammer shatters.", paragraphs: ["The bump glows with a cursed light. Hit it and your hammer shatters on the spot, and the run is over.", "So strike the blade around it instead."], inlineCapture: false, sections: [{ title: "Breaking the blade", capture: "metal-kingsbane-a", text: "Strike the blade beside the bump. One good hit breaks the sword apart and finishes the order." }, { title: "Touching the bump", capture: "metal-kingsbane-shatter", text: "One hit on the cursed bump and the hammer flies apart." }, { title: "Three curses", captures: ["metal-kingsbane-b", "metal-kingsbane-c"], text: "Every Kingsbane sword rolls one of three curses: a violet crackle, a green-black witchfire or a torn pink-white rim. They all glow, smoke and bleed into the blade, and they're all just as deadly." }] },
	nightsilver: { hook: "The Living Bump: hit it and it runs.", paragraphs: ["Every hit that does damage shows a little health bar over the bump. Then it sinks into the blade, hides for a moment and pops back up somewhere else, with the health it had left.", "When you leave it alone, it breathes and blinks. Chase it down and keep hitting until the bar is empty."] },
	voidstone: { hook: "Bumpocalypse: a long blade full of hidden bumps. The most valuable metal there is.", paragraphs: ["Five to eight bumps hide in the blade, and you never know how many are left. One to three stand up at a time, in random spots and at random heights. The taller a bump, the more hits it takes.", "Flatten one and more rise somewhere else, until they're all gone."] },
};

const FOOD = {
	steak: { hook: "Flip the steak in the pan and cook both sides the same.", paragraphs: ["Hold left click to lift the pan and let go to toss the steak. Slide the pan under it to catch it, and every toss flips it over.", "Each side cooks while it's down. Hold right click while it lies flat to serve. Even on both sides, at medium rare or well done, is perfect."] },
	pancake: { hook: "Flip it when the edge lifts.", paragraphs: ["The pancake flips just like the steak. Watch its edge: it lifts when the side in the pan is ready, and that's when to flip.", "Cook both sides golden and hold right click to serve."] },
	banana: { hook: "A bent banana. Four gentle taps straighten it.", paragraphs: ["Tap it gently and it straightens a little with every tap. The fourth tap makes it perfect.", "A real swing squashes it. Every tap also nudges it along the anvil, so keep it on."] },
	wine: { hook: "Pour the wine to the line in one go.", paragraphs: ["Hold left click to pour and let go to stop. Aim the stream into the goblet.", "The wine sloshes, so it's judged once it settles. Spill over the rim and the order is ruined."] },
	popcorn: { hook: "Catch the popcorn as it flies.", paragraphs: ["Kernels pop out one by one, faster and faster. Slide the crucible under each one to catch it.", "You're paid for how many you catch."] },
	roast: { hook: "Salt the roast before time runs out.", paragraphs: ["Wiggle the mouse back and forth fast to shake the salt box. Every shake drops a pinch.", "Land enough pinches before the timer ends for a perfect roast."] },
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

const SMASHING = { paragraphs: ["Left click swings and right click pumps the bellows, whatever hammer you brought. Every hit knocks it sideways along the anvil, so blow it back toward the middle before it falls off the edge.", "Keep hitting until it shatters into marbles."] };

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
			page.paragraphs = entry.paragraphs ?? [];
			if (entry.visual) page.visual = entry.visual;
			if (entry.inlineCapture !== false && page.section !== "smashing" && (page.section !== "cooksmithing" || page.icon)) page.capture = `${{ hammers: "hammer", metals: "metal", cooksmithing: "dish" }[page.section]}-${page.slug}`;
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
	const values = { comboMax: `${raw("hammers/singularity", "Top streak")}×`, armor: raw("metals/steel", "Armor chips"), coupBonus: percent(raw("hammers/coup-de-grace", "Damage multiplier") - 1) };
	const fill = (text) => text.replace(/\{(\w+)\}/g, (_, key) => {
		if (!(key in values)) throw new Error(`Unknown wiki copy placeholder: ${key}`);
		return values[key];
	});
	for (const page of pages) {
		if (page.paragraphs) page.paragraphs = page.paragraphs.map(fill);
		for (const section of page.sections ?? []) section.text = fill(section.text);
		for (const guide of page.guide ?? []) guide.paragraphs = guide.paragraphs.map(fill);
	}
	for (const page of pages) {
		page.facts = playerFacts(page);
		page.tables = page.tables.map(playerTable);
	}
}
