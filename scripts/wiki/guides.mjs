const HAMMERS = {
	pennyroyal: {
		summary: "Pennyroyal is your first hammer and the most forgiving one. Hold the mouse to wind up, let go to strike, and keep the sword at a good heat.",
		paragraphs: ["Point at the bump on the sword, hold the left mouse button to wind up and let go to strike. Each swing uses some stamina, which refills while you rest. The sword works best when it's warm but not too hot, and right click works the bellows.", "Quick little taps are free. They don't use stamina, but they don't fix anything either. They're handy for knocking Steel armor off before a proper swing. Pennyroyal+ makes the comfortable heat range wider."],
	},
	crescendo: {
		summary: "A rhythm hammer. Click along to the beat, and the last note of every tune hits extra hard.",
		paragraphs: ["Blue notes mean left click and red notes mean right click. Point at the bump and play the notes from left to right, on the beat. Crescendo doesn't care about stamina or heat.", "Press the wrong button or miss the beat and the tune falls apart, but the sword is fine as long as you hit the bump. Missing the bump can damage the blade. On Mithril, keep switching between the two bumps."],
	},
	wildfire: {
		summary: "Wildfire swaps stamina for a heat meter. The hotter the sword, the harder you hit, but let it get too hot and it melts.",
		paragraphs: ["Every strike adds heat, and the sword warms up a little on its own between swings. It never cools down by itself, so right click the bellows to cool it.", "The zone just below the top gives your strongest hits. Go past it and the sword melts, which ends your run. Cool it off before a strike that would tip it over."],
	},
	hex: {
		metalInteractions: {
			steel: "Taps knock off armor and keep your collection. A spell fixes everything, armor included.",
			gold: "A spell finishes the sword for good, so it can't spring back.",
			mithril: "Taps move the two bumps as usual. A spell fixes both at once.",
		},
		summary: "Hex is a magic hammer. Collect fire or magic, then cast a spell that fixes the whole sword at once. Watch out for frost.",
		paragraphs: ["A cursor sweeps across a bar of elements. Tap the bump while it's over fire or magic to collect it. Collecting the same element again stacks it up, a different one wipes your stack, and blank spaces do nothing.", "Once you have enough, hold right click to cast. A finished spell repairs the whole sword. Let go early and you keep what you collected. Two frosts shatter the sword, and collecting too much fire or magic ends your run."],
	},
	"coup-de-grace": {
		summary: "Coup de Grâce hits hard and breaks easily. Every good strike is stronger, but one bad strike breaks the hammer and ends your run.",
		paragraphs: ["It works like Pennyroyal: hold to wind up, let go to strike, and keep the sword at the right heat. It uses the normal stamina bar.", "There are no second chances. Even upgrades that forgive mistakes won't save you from a bad strike."],
	},
	singularity: {
		summary: "Singularity is all about timing one big swing. Let go in the purple zone for a superhit, and chain them together for bigger pay.",
		paragraphs: ["Hold left click to fill the meter, then let go while it's in the purple zone. Singularity doesn't use stamina. Let go too early and you fumble. Hold on too long and the blade shatters.", "Every superhit in a row raises your pay and makes the purple zone smaller. A miss starts the chain over. The meter always takes the same time to fill."],
	},
};

const METALS = {
	copper: ["Copper is the first metal you work with. It has one bump that stays put.", "Nothing tricky here. Hit the bump the way your hammer likes."],
	steel: ["Steel has armor. Knock the armor off first, then fix the bump underneath.", "Every hit on the armor knocks off one piece, however hard you swing, and works at any heat. Armor hits don't fix the sword. With Crescendo you still need the right beat and button. Once the armor is gone, fix the bump as usual."],
	gold: ["Gold is springy. Just when you think you're done, the bump can pop back up.", "After the finishing hit, the bump may pause and spring back. Wait for it, then fix it again. Every time it springs back, it gets less likely to happen again. Clicking during the bounce won't skip it."],
	mithril: ["Mithril has two bumps on a seesaw. Push one down and the other goes up.", "Switch between the two bumps. Hitting the same one over and over only raises the other. Once the other bump is low enough, a finishing hit clears both. A Hex spell fixes both at once."],
	kingsbane: ["Kingsbane is a pricey metal you unlock with Banesmithing.", "It has one bump that stays put. Hit it the way your hammer likes."],
	nightsilver: ["Nightsilver is a metal from the void skill tree.", "It has one bump that stays put. It's worth more than most metals, so every fix pays well."],
	voidstone: ["Voidstone is one of the most valuable metals, found deep in the void skill tree.", "It has one bump that stays put. Unlocking it adds Voidstone swords to your orders and changes the pile of ingots in the forge."],
};

const FOOD = {
	steak: ["Cook both sides evenly. Toss the steak to flip it, then hold right click to serve.", "Hold left click to lift the pan and let go to toss. Slide the pan under the steak to catch it. Hold too long and it slides off. Serve while it's lying flat. You're paid for how well it's cooked and how evenly both sides are done."],
	pancake: ["Flip and catch the pancake. When its edge lifts, that side is done.", "It works like the steak: hold and let go of left click to toss, catch it with the pan, and hold right click to serve while it's flat. Both sides count."],
	banana: ["Straighten the banana with gentle taps. Big swings squash it.", "Tap the banana. Each tap straightens it a bit and nudges it along the anvil, usually away from the hammer. Follow it, and don't knock it off the edge. A perfectly straight banana always counts as perfect."],
	wine: ["Fill the goblet to the line in one pour.", "Hold left click to pour and let go to stop. Aim the stream into the goblet. The wine sloshes about, so the order is judged once it settles. Spill over the top and the order is ruined."],
	popcorn: ["Catch the popcorn as it falls.", "Move the crucible under each falling kernel. They pop faster and faster. The order ends when the last kernel lands, and you're paid for how many you caught. Catch none and the order is ruined."],
	roast: ["Shake salt on the roast before time runs out.", "Shake the hand back and forth quickly to sprinkle a pinch. Get enough pinches in before the timer ends for a perfect order. If time runs out, you're paid for how much salt landed. No salt at all ruins it."],
};

const SYSTEMS = {
	"swords/shapes": ["Swords come in a few shapes. The shape changes the outline of the blade, while the metal and your hammer decide how you fix it.", "Always aim for the bump, not the flat of the blade, the handle or the tip."],
	"swords/repair": ["Your job is to hammer the bump on the sword flat without breaking the blade.", "Hit the bump and follow your hammer's rules for timing, heat or wind-up. Hitting anywhere else damages the sword. Some upgrades forgive a few mistakes, unless your hammer says otherwise."],
	"swords/orders": ["Which metals customers order depends on the upgrades you've bought.", "Each smithing unlock and Orders upgrade shifts the mix toward pricier metals, and eventually the cheapest ones stop showing up. The table shows the chance of each metal after each upgrade."],
	"streak-and-stamina/streak": ["Keep hitting well and your streak grows, and so does your pay. One bad hit resets it.", "The higher your streak, the more each sword pays. The Hot Streak upgrade fills it faster, and other upgrades raise the top. Singularity has its own combo instead."],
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

const SMASHING = ["Hit the object to smash it. Every hit knocks it along the anvil, so pump the bellows from the side to blow it back toward the middle. If it falls off the edge, it's gone. Heavier things move less.", "The better your best sword metal, the more smashing pays. Some objects are full of loot and burst into a shower of marbles."];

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
			if (factValue(page, "Demo locked")) add("Demo locked", "In the demo", "No, full game only");
			break;
		case "metals":
			add("Base HP", "Toughness", (value) => `${value}`);
			add("Base value", "Worth");
			if (page.slug === "steel") add("Armor chips", "Armor", (value) => `${value} hits to break`);
			if (page.slug === "gold") add("Successive spring-back chances", "Springs back", (value) => `${value.map(percent).join(", then ")} of the time`);
			break;
		case "cooking":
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
		case "swords/shapes": add("Shapes", "Shapes", (value) => value.join(", ")); break;
		case "swords/repair":
			add("Default good heat minimum", "Best heat", `${factValue(page, "Default good heat minimum")} to ${factValue(page, "Default good heat maximum")}`);
			add("Default bad-hit tolerance", "Free mistakes", (value) => `${value}`);
			break;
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
		case "Combo ladder": return { ...table, title: "Superhit combo", columns: ["Superhits in a row", "Pay"], rows: table.rows.map(([hits, multiplier]) => [hits, `${multiplier} times`]) };
		case "Doneness": return { ...table, title: "How it's cooked", columns: ["The verdict", "Pay"], rows: table.rows.map(([, names, pay]) => [names.map(sentenceCase).join(", "), percent(pay)]) };
		case "Streak levels": return { ...table, title: "Streak levels", columns: ["Streak", "Pay"], rows: table.rows.map(([name, multiplier]) => [name, multiplier === 1 ? "Normal" : `${multiplier} times`]) };
	}
	return table;
}

export async function addPlayerGuides(pages, source) {
	for (const file of ["docs/cooking.md", "docs/blacksmashing.md", "docs/streak-and-stamina.md", "docs/currency.md"]) await source(file);
	for (const page of pages) {
		let guide;
		let file;
		if (page.section === "hammers") {
			const hammer = HAMMERS[page.slug];
			page.summary = hammer.summary;
			if (hammer.metalInteractions) page.metalInteractions = hammer.metalInteractions;
			guide = hammer.paragraphs;
			file = "docs/hammers.md";
		} else if (page.section === "metals") {
			[page.summary, ...guide] = METALS[page.slug];
			file = "docs/metals.md";
		} else if (page.section === "cooking") {
			[page.summary, ...guide] = FOOD[page.slug];
			file = "docs/cooking.md";
		} else if (SYSTEMS[page.id]) {
			[page.summary, ...guide] = SYSTEMS[page.id];
			file = { currency: "docs/currency.md", swords: "mechanics/forge/sword/sword.gd", "streak-and-stamina": "docs/streak-and-stamina.md" }[page.section];
		} else if (page.section === "smashing") {
			page.summary = SMASHABLES[page.slug];
			guide = SMASHING;
			file = "docs/blacksmashing.md";
		}
		if (guide) {
			page.guide = [{ title: page.section === "hammers" || page.section === "cooking" ? `Playing ${page.title}` : "How it works", paragraphs: guide, sources: [{ file }] }];
			if (!page.sources.some((entry) => entry.file === file)) page.sources.push({ file });
		}
	}
}

export function addPlayerFacts(pages) {
	for (const page of pages) {
		page.facts = playerFacts(page);
		page.tables = page.tables.map(playerTable);
	}
}
