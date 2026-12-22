import { describe, expect, test } from "bun:test";
import { assignment, declarations, literal, sceneNodes, slug, value } from "./godot.mjs";

describe("Godot wiki extraction", () => {
	test("reads escaped apostrophes, nested values and typed arrays", () => {
		expect(literal(String.raw`"don't"`)).toBe("don't");
		expect(literal(String.raw`"don\'t"`)).toBe("don't");
		expect(literal('Array[NodePath]([NodePath("../First"), NodePath("../../Second")])')).toEqual(["../First", "../../Second"]);
		expect(literal('{"first": Vector2(1, 2), "second": [true, false]}')).toEqual({ first: [1, 2], second: [true, false] });
	});

	test("keeps hashes inside strings and removes multiline comments", () => {
		const source = 'const ITEMS = [\n "#kept", # omitted\n {"amount": 1_200},\n]\n';
		expect(value(source, "ITEMS")).toEqual(["#kept", { amount: 1200 }]);
		expect(() => assignment(source, "MISSING")).toThrow("Godot assignment not found: MISSING");
	});

	test("scene properties override script defaults including zero and false", () => {
		const defaults = declarations('@export var cost: int = 20\n@export var enabled: bool = true\n');
		const nodes = sceneNodes('[node name="Example" type="Node2D"]\ncost = 0\nenabled = false\n\n[node name="Child" parent="."]\nposition = Vector2(3, 4)\n');
		expect({ ...defaults, ...nodes[0].properties }).toEqual({ cost: 0, enabled: false });
		expect(nodes[1].properties.position).toEqual([3, 4]);
	});

	test("produces canonical slugs for accents and apostrophes", () => {
		expect(slug("Coup de Grâce")).toBe("coup-de-grace");
		expect(slug("Chef’s Kiss")).toBe("chefs-kiss");
	});
});
