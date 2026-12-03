import { describe, it, expect } from "vitest";
import { distribute, pickColumnCount } from "./distribute";

describe("distribute", () => {
	it("splits evenly with no remainder", () => {
		const items = ["a", "b", "c", "d", "e", "f"];
		expect(distribute(items, 3)).toEqual([
			["a", "d"],
			["b", "e"],
			["c", "f"],
		]);
	});

	it("puts a remainder of 1 in the middle column when columnCount is 3", () => {
		const items = ["a", "b", "c", "d", "e", "f", "g"];
		expect(distribute(items, 3)).toEqual([
			["a", "d"],
			["b", "e", "g"],
			["c", "f"],
		]);
	});

	it("puts a remainder of 2 in columns 0 and 2 for 4 columns", () => {
		const items = ["a", "b", "c", "d", "e", "f"];
		expect(distribute(items, 4)).toEqual([
			["a", "e"],
			["b"],
			["c", "f"],
			["d"],
		]);
	});

	it("puts a remainder of 1 in column 0 when columnCount isn't 3", () => {
		const items = ["a", "b", "c", "d", "e"];
		expect(distribute(items, 4)).toEqual([
			["a", "e"],
			["b"],
			["c"],
			["d"],
		]);
	});

	it("returns one empty array per column when there are no items", () => {
		expect(distribute([], 3)).toEqual([[], [], []]);
	});
});

describe("pickColumnCount", () => {
	it("returns max when it satisfies the balance check", () => {
		expect(pickColumnCount(12, 4)).toBe(4);
	});

	it("falls back to a smaller column count when max doesn't balance", () => {
		expect(pickColumnCount(9, 4)).toBe(3);
	});

	it("defaults to 3 when nothing between max and 3 balances", () => {
		expect(pickColumnCount(7, 4)).toBe(3);
		expect(pickColumnCount(1, 4)).toBe(3);
	});
});
