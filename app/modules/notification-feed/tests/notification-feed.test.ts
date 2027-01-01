import { describe, expect, it } from "vitest";
import { notificationAgeLabel } from "../index";

describe("notificationAgeLabel", () => {
  const now = new Date("2027-02-18T12:00:00Z").getTime();

  function labelAfter(seconds: number) {
    return notificationAgeLabel(
      new Date(now - seconds * 1000).toISOString(),
      now
    );
  }

  it("says right now under a minute", () => {
    expect(labelAfter(0)).toBe("right now");
    expect(labelAfter(59)).toBe("right now");
  });

  it("rounds to the nearest second before switching to minutes", () => {
    expect(labelAfter(59.4)).toBe("right now");
    expect(labelAfter(59.6)).toBe("1m");
  });

  it("counts whole minutes up to an hour", () => {
    expect(labelAfter(60)).toBe("1m");
    expect(labelAfter(3599)).toBe("59m");
  });

  it("counts whole hours up to a day", () => {
    expect(labelAfter(3600)).toBe("1h");
    expect(labelAfter(86_399)).toBe("23h");
  });

  it("counts whole days, however many", () => {
    expect(labelAfter(86_400)).toBe("1d");
    expect(labelAfter(45 * 86_400)).toBe("45d");
  });
});
