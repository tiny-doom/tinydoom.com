const HAMMERS = {
	pennyroyal: {
		summary: "Pennyroyal is a charge-and-release hammer with a forgiving heat window. Keep the blade warm, charge a swing and release on the raised bump. Its stamina bar refills between strikes.",
		paragraphs: ["Aim at the raised bump, hold left click to charge and release to strike. Keep the sword inside Pennyroyal’s good-heat range. Right click works the bellows.", "Small taps cost no stamina and do no repair damage. They can chip Steel armor; charge a swing once the bump is exposed. Pennyroyal’s amplified version widens the good-heat range."],
	},
	crescendo: {
		summary: "A rhythm hammer. Match the note’s mouse button and play on the beat to finish each sequence.",
		paragraphs: ["Blue notes use left click; red notes use right click. Aim at the raised bump and follow the sheet from left to right. Crescendo uses neither stamina nor heat.", "A wrong button or off-beat click scatters the sequence. Missing the bump can damage the blade; a timing mistake that still hits the bump spares it. Keep alternating targets on Mithril."],
	},
	wildfire: {
		summary: "Wildfire replaces the stamina bar with a heat meter. Hotter strikes deal more damage, but crossing into meltdown ends the run. Use the bellows to cool the blade before the next swing.",
		paragraphs: ["Wildfire replaces stamina with a heat meter. Strikes add heat, the blade heats up between swings, and the bellows cool it. Heat does not fall on its own.", "The upper safe zone gives the strongest hits. Reaching the meltdown zone melts the equipment and ends the run. Cool before the next strike would push the meter over the edge."],
	},
	hex: {
		metalInteractions: {
			steel: "Taps chip armor and preserve the element stack. A completed fire or magic spell repairs the whole sword, including its armor.",
			gold: "Finishing taps can trigger a spring-back. A completed fire or magic spell finishes the sword directly and cancels any spring-back animation.",
			mithril: "Taps move the linked bumps as usual. A completed fire or magic spell repairs both bumps at once.",
		},
		summary: "Hex is an elemental hammer that collects fire or magic from a moving cursor. Tap matching elements, then hold right click to cast a spell that repairs the whole sword. Frost shatters the blade, and collecting too many fire or magic charges ends the run.",
		paragraphs: ["Tap the bump while the cursor crosses an element. Matching elements build a stack. A different element clears the stack without adding itself; a blank zone leaves it alone. Armor chips preserve the stack.", "Hold right click once enough fire or magic is stored. A completed cast repairs the whole sword, including its armor or linked bumps. Releasing early preserves the charges. Collecting a second frost shatters the sword; overloading fire or magic ends the run."],
	},
	"coup-de-grace": {
		summary: "Coup de Grâce is a glass-cannon hammer with stronger hits. Charge and release as with Pennyroyal, keeping the blade at the right heat. Any failed strike breaks the hammer and ends the run, even with forgiveness upgrades.",
		paragraphs: ["Charge and release as with Pennyroyal. Aim at the bump and keep the blade at the right heat. Coup de Grâce uses the normal stamina bar.", "Every good strike gets a damage bonus, but a failed strike breaks the hammer and ends the run. Forgiveness upgrades do not prevent this."],
	},
	singularity: {
		summary: "Singularity is a charge-timing hammer with its own payout combo. Hold left click and release inside the purple window for a superhit. Each success raises the payout and narrows the window; releasing in red breaks the blade and resets the combo.",
		paragraphs: ["Hold left click to fill the meter and release inside the purple window. Singularity uses no stamina. Releasing below the window fumbles the swing; overcharging shatters the blade.", "Consecutive purple hits climb the combo ladder. Each tier raises the payout and narrows the purple window; a red release resets the combo. Charge time stays constant."],
	},
};

const METALS = {
	copper: ["The starting sword metal. Repair its single stationary bump.", "Copper has no extra bump mechanic. Aim at the raised section and follow the rules of your chosen hammer."],
	steel: ["An armored sword metal. Chip away the armor before repairing the bump.", "Every legal armor hit removes a chip regardless of charge. Armor chips do no repair damage. Crescendo still needs the correct beat and mouse button; heat-gated hammers can chip at any heat. Once the armor breaks, repair the exposed bump normally."],
	gold: ["A springy sword metal. A finished bump can spring back to full height.", "After a finishing hit, the bump may pause and spring back up. Wait for the animation, then repair it again. Each spring-back lowers the chance of another one. Extra clicks during the animation do not skip it."],
	mithril: ["A sword metal with linked seesaw bumps. Lowering one raises the other.", "Alternate between the raised bumps. Repeatedly hitting the same side raises its partner without finishing the sword. A finishing hit clears both when the partner is low enough. Hex’s repair spells finish the whole sword."],
	kingsbane: ["A high-value sword metal unlocked by Banesmithing.", "Kingsbane currently uses a stationary bump. Follow your chosen hammer’s repair rules."],
	nightsilver: ["A sword metal unlocked in the void skill tree.", "Nightsilver currently uses the standard stationary bump. Its higher value rewards each completed repair; the hammer’s heat, rhythm or charge rules still apply."],
	voidstone: ["A valuable sword metal unlocked deep in the void skill tree.", "Voidstone currently uses the standard stationary bump. Unlocking it adds Voidstone swords to the order pool and changes the forge’s ingot pile."],
};

const FOOD = {
	steak: ["Cook both sides evenly, toss the steak to flip it and hold right click to serve.", "Hold left click to lift the pan, then release to toss. Move the pan under the falling steak to catch it. Holding too long slides the steak off the pan. Serve while it lies flat; the payout depends on doneness and how evenly the sides are cooked."],
	pancake: ["Flip and catch the pancake, watching its raised edge for the cooking window.", "The controls match Steak. Hold and release left click to toss, catch it with the pan, and hold right click to serve while it lies flat. The edge lifts when the side on the pan is ready. Both sides affect the verdict."],
	banana: ["Straighten the banana with light taps. Charged swings squash it.", "Aim at the banana and tap. Each hit straightens it and knocks it along the anvil, usually away from the hammer. Follow it without pushing it off an edge. A fully straightened banana is always perfect."],
	wine: ["Fill the goblet to its marked line in a single pour.", "Hold left click to pour and release to stop. Aim the jug’s stream into the goblet. The order is judged after the liquid settles, so the moving surface can look higher than the final fill. Overflow spoils the order."],
	popcorn: ["Move the crucible under the falling popcorn to catch it.", "Kernels pop faster as the order continues. Follow each falling kernel with the crucible. The order ends after the final kernel lands; the share caught determines the payout. Catching none spoils it."],
	roast: ["Shake the salt box to season the roast before time runs out.", "Reverse the hand’s direction quickly to shake out a pinch. Enough pinches before the deadline gives a perfect order. If time expires, the payout depends on how much seasoning landed; none spoils the order."],
};

const SYSTEMS = {
	"swords/shapes": ["Sword shapes change the blade’s outline. The sword metal and your hammer determine its repair rules.", "The available shapes are listed below. Aim at the raised bump rather than the flat blade, hilt or point."],
	"swords/repair": ["Flatten the sword’s raised bump without breaking the blade.", "Aim at the bump and follow your hammer’s timing, heat or charge rules. Hitting another part of the sword causes structural damage. Forgiveness upgrades can absorb mistakes, except when a hammer explicitly ignores them."],
	"swords/orders": ["Sword orders draw their metal from a shared spawn pool that changes with upgrades.", "Smithing unlocks and Orders upgrades advance the pool. Later pools favor more valuable metals and eventually stop offering the cheapest ones. The table lists each pool’s relative weights."],
	"streak-and-stamina/streak": ["Successful play builds a streak that increases your earnings. Bad hits reset it.", "The current streak tier changes the payout multiplier. Hot Streak improves progress toward the next tier, while other upgrades raise the ceiling. Singularity uses its own combo ladder instead of the shared streak payout."],
	"streak-and-stamina/stamina": ["Charged hammer swings spend stamina. It refills between strikes.", "Pennyroyal and Coup de Grâce use the stamina bar. Reaching zero causes exhaustion and resets the streak. Crescendo, Wildfire, Hex and Singularity replace stamina with their own mechanics."],
	"streak-and-stamina/exhaustion": ["Running out of stamina slows the game and resets your streak.", "Exhaustion lasts until stamina refills or the run ends. Movement, charging and the countdown slow together. The heartbeat and pulsing bar mark the exhausted state."],
	"currency/marbles": ["Marbles are the currency earned at the forge and spent in the normal skill tree.", "Repair swords, finish cooking orders and break smashables to earn marbles. The jar uses different marble shapes for larger denominations; the wallet keeps the full balance even when a marble falls out of view."],
	"currency/voidstars": ["Prestige awards Voidstars for permanent purchases in the void skill tree.", "Prestige trades the current climb for Voidstars and resets normal-tree purchases and marbles. Void purchases, achievements and Remembered hammers remain. To calculate the reward, divide climb earnings by the divisor below, take the square root, then round down."],
};

const SMASHABLES = {
	"piggy-bank": "A loot-filled piggy bank that bursts into marbles when broken.",
	hourglass: "An hourglass that spills sand as you smash it.",
	vase: "A breakable vase. Keep it on the anvil while chipping away its HP.",
	"snow-globe": "A snow globe that spills white particles when struck and smashed.",
	teapot: "A teapot that spills tea-colored particles when hit.",
	watermelon: "A heavy watermelon that stays flattened on the anvil after the final hit.",
	"rubber-duck": "A rubber duck that needs a fixed number of hits, regardless of hammer damage.",
	"jewelry-box": "A loot-filled jewelry box that bursts into marbles when broken.",
	lute: "A light smashable that releases musical notes when struck.",
	beehive: "A beehive that releases a swarm of bees when broken.",
	"marble-bust": "A heavy stone bust with a large HP pool.",
	"church-bell": "A heavy bell that rings when struck.",
	safe: "A tough, loot-filled safe with a high payout scale.",
};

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
			guide = ["Aim at the object and strike. Every hit knocks it along the anvil; pump the bellows from the side to push it back toward the middle. An object that falls off the edge is lost. Its weight changes how far hits and gusts move it.", "The payout scales with the value of your best unlocked sword metal, the object’s payout scale and your upgrades. Loot-filled objects also release a visible shower of marbles."];
			file = "docs/blacksmashing.md";
		}
		if (guide) {
			page.guide = [{ title: page.section === "hammers" || page.section === "cooking" ? `Playing ${page.title}` : "Mechanics", paragraphs: guide, sources: [{ file }] }];
			if (!page.sources.some((entry) => entry.file === file)) page.sources.push({ file });
		}
	}
}
