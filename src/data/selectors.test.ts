import { describe, expect, it } from "vitest";
import seed from "./seed.json";
import type { Db } from "./types";
import { currentLimits, selectHomeExtras } from "./selectors";

const db = seed as unknown as Db;
const names = (today: string, count: 2 | 4) =>
  selectHomeExtras(currentLimits(db, "M001", new Date(today)), new Date(today), count, 60).map((l) => l.service_category);

describe("home extras selection", () => {
  it("shows the most used categories outside the reset window", () => {
    expect(names("2026-06-15T10:00:00", 2)).toEqual(["Optical", "General Dental"]);
  });
  it("mixes in untouched categories close to the reset date and skips waiting periods", () => {
    expect(names("2026-12-11T10:00:00", 4)).toEqual(["Optical", "General Dental", "Dietary", "Healthier Lifestyle"]);
    expect(names("2026-12-11T10:00:00", 2)).toEqual(["Optical", "Dietary"]);
  });
});
