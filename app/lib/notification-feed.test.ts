import { describe, expect, it } from "vitest";
import {
  ageLabel,
  badgeLabel,
  clickNotification,
  unreadAmong,
} from "./notification-feed";

const unread = { id: "n1", readAt: null };
const read = { id: "n2", readAt: "2026-10-01T10:00:00.000Z" };

describe("unreadAmong", () => {
  const loaded = [unread, read, { id: "n3", readAt: null }];

  it("keeps only the asked-for Notifications that are still unread", () => {
    expect(unreadAmong(loaded, ["n1", "n2", "n3"])).toEqual(["n1", "n3"]);
  });

  it("is empty when everything asked for is already read", () => {
    expect(unreadAmong(loaded, ["n2"])).toEqual([]);
  });

  it("is empty when nothing is asked for, or the ids aren't loaded", () => {
    expect(unreadAmong(loaded, [])).toEqual([]);
    expect(unreadAmong(loaded, ["gone"])).toEqual([]);
  });
});

describe("clickNotification", () => {
  it("marks an unread Notification read and goes to its click target", () => {
    expect(clickNotification(unread, "/courses/a/lessons/1")).toEqual({
      markRead: ["n1"],
      navigateTo: "/courses/a/lessons/1",
    });
  });

  it("only navigates when the Notification is already read", () => {
    expect(clickNotification(read, "/courses/a/lessons/1")).toEqual({
      markRead: [],
      navigateTo: "/courses/a/lessons/1",
    });
  });

  it("only marks read when there is nowhere to go", () => {
    expect(clickNotification(unread, undefined)).toEqual({
      markRead: ["n1"],
      navigateTo: null,
    });
    expect(clickNotification(unread, "")).toEqual({
      markRead: ["n1"],
      navigateTo: null,
    });
  });
});

describe("badgeLabel", () => {
  it("shows nothing when nothing is unseen", () => {
    expect(badgeLabel(0)).toBeNull();
  });

  it("shows the count up to nine", () => {
    expect(badgeLabel(1)).toBe("1");
    expect(badgeLabel(9)).toBe("9");
  });

  it("caps at 9+ above nine", () => {
    expect(badgeLabel(10)).toBe("9+");
    expect(badgeLabel(250)).toBe("9+");
  });
});

describe("ageLabel", () => {
  const now = new Date("2027-02-18T12:00:00Z").getTime();

  function labelAfter(seconds: number) {
    return ageLabel(new Date(now - seconds * 1000).toISOString(), now);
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
