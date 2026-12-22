export type WikiValue = string | number | boolean | null | WikiValue[] | { [key: string]: WikiValue };

export interface WikiSource {
	file: string;
	symbol?: string;
	line?: number;
}

export interface WikiAsset {
	src: string;
	source: string;
	width: number | null;
	height: number | null;
	frame?: { x: number; y: number; width: number; height: number };
	sha256: string;
	provenance: "game-original" | "asset-pack" | "lara";
	commit: { revision: string; author: string; message: string; order: number } | null;
	reason: string;
}

export interface WikiFact {
	label: string;
	display?: string;
	value: WikiValue;
	unit?: string;
	sources: WikiSource[];
}

export interface WikiTable {
	title: string;
	columns: string[];
	rows: WikiValue[][];
	sources: WikiSource[];
}

export interface WikiAnimation {
	src: string;
	frameWidth: number;
	frameHeight: number;
	frames: number;
	fps: number;
	vertical?: boolean;
}

export interface WikiMechanicSection {
	title: string;
	text: string;
	capture?: string;
	captures?: string[];
	stacks?: { element: "frost" | "fire" | "magic"; count: number }[];
	bar?: { src: string; width: number; height: number };
	hud?: boolean;
}

export interface WikiCapture {
	still: { src: string; width: number; height: number };
	animation?: { src: string; width: number; height: number };
	caption: string;
	callouts: { x: number; y: number; label: string }[];
}

export interface WikiHatnote {
	title: string;
	kind: string;
	others: { title: string; href: string; kind: string }[];
}

export interface WikiTooltip {
	title: string;
	href: string;
	summary: string;
	icon: WikiAsset | null;
}

export interface WikiPage extends WikiTooltip {
	id: string;
	section: string;
	slug: string;
	status: "available" | "planned" | "coming-soon";
	facts: WikiFact[];
	tables: WikiTable[];
	relations: { id: string; kind: "requires" | "alternative" | "demo-requires" | "unlocked-by" | "related" }[];
	sources: WikiSource[];
	guide?: { title: string; paragraphs: string[]; sources: WikiSource[] }[];
	paragraphs?: string[];
	visual?: string;
	capture?: string;
	sections?: WikiMechanicSection[];
	animation?: WikiAnimation;
	category?: string;
	hatnote?: WikiHatnote;
	gallery?: { title: string; items: { title: string; caption: string; icon: WikiAsset }[] };
	hammer?: {
		image: { src: string; width: number; height: number };
		bar?: { src: string; width: number; height: number };
		flavour: string;
		playstyle: string;
		stats: WikiFact[];
		primaryUpgradeId: string;
		upgradeIds: string[];
		amplifyIds: string[];
		startsAvailable: boolean;
		achievementIds: string[];
	};
	upgrade?: {
		id: string;
		points: number;
		cost: number;
		currency: "marbles" | "voidstars";
		amplifiedDescription: string;
		position: number[];
		group: string;
		requiresCompletion: boolean;
	};
}

export interface WikiSection {
	id: string;
	title: string;
	href: string;
	intro: string;
	icon: WikiAsset | null;
	nav: boolean;
	capture?: string;
	tables: WikiTable[];
	hatnote?: WikiHatnote;
}

export interface WikiTree {
	width: number;
	height: number;
	sky: string;
	stars: { src: string; items: number[][] };
	slab: { src: string; x: number; y: number; width: number; height: number } | null;
	chain: { src: string; ring: number[]; bar: number[] };
	nodes: { id: string; position: number[]; size: string; layers: { src: string; width: number; height: number }[] }[];
	edges: { from: string; to: string; alternative: boolean; links: number[][] }[];
	sources: WikiSource[];
}

export interface WikiCatalog {
	version: number;
	sourceRevision: string;
	trees: Record<string, WikiTree>;
	homeIcon: WikiAsset | null;
	sections: WikiSection[];
	pages: WikiPage[];
}

export interface WikiSearchEntry {
	id: string;
	title: string;
	summary: string;
	section: string;
	href: string;
	keywords: string;
}

export interface WikiContentsEntry {
	id: string;
	title: string;
}
