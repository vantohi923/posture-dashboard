import { describe, expect, it } from "vitest";
import { validateAlertSeconds } from "./validation";

describe("validateAlertSeconds", () => {
  it("acceptă valori între 1 și 600", () => {
    expect(validateAlertSeconds("1")).toBeNull();
    expect(validateAlertSeconds("3")).toBeNull();
    expect(validateAlertSeconds("600")).toBeNull();
  });

  it("refuză câmpul gol, zecimalele și valorile din afara intervalului", () => {
    expect(validateAlertSeconds("")).not.toBeNull();
    expect(validateAlertSeconds("2.5")).not.toBeNull();
    expect(validateAlertSeconds("0")).not.toBeNull();
    expect(validateAlertSeconds("601")).not.toBeNull();
  });
});
