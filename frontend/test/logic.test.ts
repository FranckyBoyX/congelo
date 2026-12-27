import { expect, test } from "bun:test";
import { formatDate, todayLocal } from "../src/dates";
import { sortItems } from "../src/sort";

const item = (id: number, name: string, frozenOn: string) => ({ id, name, quantity: 1, frozenOn });
const list = [item(1, "Pain", "2026-12-02"), item(2, "Épinards", "2026-12-27"), item(3, "Pain", "2026-06-03")];

test("oldest first", () => expect(sortItems(list, "oldest").map((i) => i.id)).toEqual([3, 1, 2]));
test("French name order, then date", () => expect(sortItems(list, "name").map((i) => i.id)).toEqual([2, 3, 1]));
test("today is the local date late in the evening", () =>
  expect(todayLocal(new Date(2026, 11, 27, 23, 30))).toBe("2026-12-27"));
test("formatting keeps the day", () => expect(formatDate("2026-06-03")).toContain("3 juin 2026"));
