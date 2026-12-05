import { beforeEach, describe, expect, it } from "vitest";
import { addLine, countUnits, readCart, setLine } from "../src/lib/cart";
import { pricePerPercent, toggleId } from "../src/lib/compare";
import { EMAIL_RE, PHONE_RE } from "../src/lib/validate";

describe("cart", () => {
  beforeEach(() => localStorage.clear());
  it("adds to an existing line and counts every unit", () => {
    const lines = addLine(addLine([], "d01", 1), "d01", 2);
    expect(lines).toEqual([{ product_id: "d01", quantity: 3 }]);
    expect(countUnits(addLine(lines, "d02", 2))).toBe(5);
  });
  it("removes a line when quantity drops to 0", () => {
    expect(setLine([{ product_id: "d01", quantity: 2 }], "d01", 0)).toEqual([]);
  });
  it("reads a stored cart and ignores junk", () => {
    localStorage.setItem("take-ownership-cart", JSON.stringify([{ product_id: "d01", quantity: 2 }, { bad: 1 }]));
    expect(readCart()).toEqual([{ product_id: "d01", quantity: 2 }]);
    localStorage.setItem("take-ownership-cart", "not json");
    expect(readCart()).toEqual([]);
  });
});

describe("compare", () => {
  it("keeps at most three devices and toggles off", () => {
    let ids = ["a", "b", "c"];
    expect(toggleId(ids, "d")).toEqual(ids);
    ids = toggleId(ids, "b");
    expect(ids).toEqual(["a", "c"]);
  });
  it("prices each battery percent, none for accessories", () => {
    expect(pricePerPercent({ price: 9000000, battery: 90 })).toBe(100000);
    expect(pricePerPercent({ price: 390000, battery: null })).toBeNull();
  });
});

describe("validation", () => {
  it("accepts 10-digit phones starting with 0 and simple emails", () => {
    expect(PHONE_RE.test("0901234567")).toBe(true);
    expect(PHONE_RE.test("901234567")).toBe(false);
    expect(PHONE_RE.test("09012345678")).toBe(false);
    expect(EMAIL_RE.test("name@domain.com")).toBe(true);
    expect(EMAIL_RE.test("name@domain")).toBe(false);
  });
});
