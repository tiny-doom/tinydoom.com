export function splitValues(text, delimiter = ",") {
	const parts = [];
	let depth = 0;
	let quote = false;
	let start = 0;
	for (let index = 0; index < text.length; index++) {
		const character = text[index];
		if (character === "\\" && quote) {
			index++;
			continue;
		}
		if (character === '"') quote = !quote;
		if (quote) continue;
		if ("[({".includes(character)) depth++;
		if ("])}".includes(character)) depth--;
		if (character === delimiter && depth === 0) {
			parts.push(text.slice(start, index).trim());
			start = index + 1;
		}
	}
	parts.push(text.slice(start).trim());
	return parts.filter(Boolean);
}

export function literal(text, references = {}) {
	const value = text.trim();
	if (/^-?[\d_]+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(value)) return Number(value.replaceAll("_", ""));
	if (value === "true") return true;
	if (value === "false") return false;
	if (value === "null") return null;
	if (/^"(?:[^"\\]|\\.)*"$/s.test(value)) return JSON.parse(value.replaceAll("\\'", "'"));
	if (value.startsWith("[")) return splitValues(value.slice(1, -1)).map((part) => literal(part, references));
	if (value.startsWith("{")) {
		return Object.fromEntries(splitValues(value.slice(1, -1)).map((entry) => {
			const [key, ...rest] = splitValues(entry, ":");
			return [literal(key, references), literal(rest.join(":"), references)];
		}));
	}
	const constructor = value.match(/^(Vector2i?|Vector3i?|Rect2|Color|NodePath|Array(?:\[[\w\[\]]+\])?|Packed\w+Array)\(([\s\S]*)\)$/);
	if (constructor) {
		const values = splitValues(constructor[2]).map((part) => literal(part, references));
		if (constructor[1] === "NodePath") return values[0];
		if (constructor[1].startsWith("Array")) return values[0];
		return values;
	}
	return references[value] ?? value;
}

export function assignment(text, name) {
	const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	const match = new RegExp(`^(?:(?:@\\w+(?:\\([^\\n]*?\\))?\\s+)*var\\s+|const\\s+)?${escaped}(?:\\s*:\\s*[\\w\\[\\]]+)?\\s*:?=\\s*`, "m").exec(text);
	if (!match) throw new Error(`Godot assignment not found: ${name}`);
	let result = "";
	let depth = 0;
	let quote = false;
	let comment = false;
	for (let index = match.index + match[0].length; index < text.length; index++) {
		const character = text[index];
		if (comment && character !== "\n") continue;
		if (character === "\n") comment = false;
		if (character === "\\" && quote) {
			result += character + text[++index];
			continue;
		}
		if (character === '"') quote = !quote;
		if (!quote) {
			if (character === "#") {
				comment = true;
				continue;
			}
			if (character === "\n" && depth === 0) break;
			if ("[({".includes(character)) depth++;
			if ("])}".includes(character)) depth--;
		}
		result += character;
	}
	return result.trim().replace(/:$/, "");
}

export function value(text, name, references = {}) {
	return literal(assignment(text, name), references);
}

export function sceneNodes(text) {
	return [...text.matchAll(/^\[node ([^\n]+)\]\n([\s\S]*?)(?=^\[|$(?![\s\S]))/gm)].map((match) => {
		const attributes = Object.fromEntries([...match[1].matchAll(/(\w+)="((?:[^"\\]|\\.)*)"/g)].map((attribute) => [attribute[1], literal(`"${attribute[2]}"`)]));
		const properties = Object.fromEntries([...match[2].matchAll(/^(\w+(?:\/\w+)*)\s*=/gm)].map((property) => [property[1], value(match[2], property[1])]));
		return { ...attributes, properties, line: text.slice(0, match.index).split("\n").length };
	});
}

export function declarations(text) {
	return Object.fromEntries([...text.matchAll(/^(?:const |(?:@\w+(?:\([^\n]*?\))?\s+)*var )(\w+)(?:\s*:\s*[\w\[\]]+)?\s*:?=/gm)].map((match) => [match[1], value(text, match[1])]));
}

export function functionBody(text, name) {
	const match = new RegExp(`^(?:static )?func ${name}\\([^\\n]*\\n([\\s\\S]*?)(?=^[^\\s#]|$(?![\\s\\S]))`, "m").exec(text);
	if (!match) throw new Error(`Godot function not found: ${name}`);
	return match[1].trim();
}

export function returnValue(text, name) {
	return literal(functionBody(text, name).match(/^return (.+)$/m)?.[1] ?? functionBody(text, name).match(/return (.+)/)?.[1] ?? "");
}

export function slug(text) {
	return text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z\d]+/g, "-").replace(/^-|-$/g, "");
}

export function label(text) {
	return text.split(/[_-]/).map((part) => part[0]?.toUpperCase() + part.slice(1).toLowerCase()).join(" ");
}
