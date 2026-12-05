import { describe, expect, it } from "vitest";
import { formatMoney, formatNumber } from "../src/lib/money";

describe("money", () => {
  it("formats VND with dots and the currency", () => {
    expect(formatMoney(190000)).toBe("190.000 ₫");
    expect(formatMoney(14900000)).toBe("14.900.000 ₫");
    expect(formatMoney(0)).toBe("0 ₫");
    expect(formatNumber(999)).toBe("999");
  });
});
