// Ziua 10: teste pentru funcțiile pure din format.ts — cele mai simple teste posibile:
// dau o valoare, verific rezultatul.
import { describe, expect, it } from "vitest";
import { dayLabel, formatDuration, parseServerDate, toIsoDate } from "./format";

describe("formatDuration", () => {
  it("afișează doar secunde sub un minut", () => {
    expect(formatDuration(0)).toBe("0 s");
    expect(formatDuration(40)).toBe("40 s");
  });

  it("afișează minute și secunde", () => {
    expect(formatDuration(375)).toBe("6 min 15 s");
    expect(formatDuration(120)).toBe("2 min");
  });

  it("afișează ore și minute peste o oră", () => {
    expect(formatDuration(3725)).toBe("1 h 2 min");
  });
});

describe("toIsoDate", () => {
  it("pune zerouri în față la lună și zi", () => {
    expect(toIsoDate(new Date(2027, 0, 5))).toBe("2027-01-05");   // luna 0 = ianuarie
  });
});

describe("dayLabel", () => {
  it("dă numele scurt al zilei", () => {
    expect(dayLabel(new Date(2026, 11, 20))).toBe("Du");   // 20 decembrie 2026 = duminică
    expect(dayLabel(new Date(2026, 11, 21))).toBe("Lu");
    expect(dayLabel(new Date(2026, 11, 22))).toBe("Ma");
  });
});

describe("parseServerDate", () => {
  it("înțelege data trimisă de Java, cu multe zecimale la secunde", () => {
    const date = parseServerDate("2026-12-22T16:50:03.5009697");
    expect(date.getHours()).toBe(16);
    expect(date.getMinutes()).toBe(50);
  });
});
