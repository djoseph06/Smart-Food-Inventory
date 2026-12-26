import assert from "node:assert/strict";
import { test } from "node:test";
import {
  datePlus,
  daysLeft,
  status,
  duplicateMatches,
  duplicateSummary,
  canSuggestFreezing,
  sortInventory,
} from "../.test-build/domain/inventory.js";
import { reminderPlan } from "../.test-build/domain/reminders.js";
import { rankRecipes } from "../.test-build/domain/recipes.js";

const clock = new Date(2026, 2, 28, 18, 0);
function food(name, expiry, overrides = {}) {
  return {
    id: name,
    name,
    expiry,
    quantity: 1,
    unit: "pack",
    location: "Fridge",
    opened: false,
    category: "Other",
    ...overrides,
  };
}

test("calendar-day expiry boundaries and unknown dates", () => {
  assert.equal(daysLeft("2026-03-29", clock), 1);
  assert.equal(daysLeft("2026-02-30", clock), null);
  assert.equal(status(food("Milk", "2026-03-27"), clock), "Expired");
  assert.equal(status(food("Milk", "2026-03-28"), clock), "Use Soon");
  assert.equal(status(food("Milk", "2026-03-31"), clock), "Use Soon");
  assert.equal(status(food("Milk", "2026-04-01"), clock), "In Date");
  assert.equal(status(food("Milk", ""), clock), "Undated");
});

test("sorts earliest dates first and missing dates last", () => {
  const foods = [
    food("Rice", ""),
    food("Milk", "2026-03-31"),
    food("Bread", "2026-03-27"),
  ];
  assert.deepEqual(
    sortInventory(foods).map((item) => item.name),
    ["Bread", "Milk", "Rice"],
  );
});

test("duplicate matching groups units, skips expired stock and respects word boundaries", () => {
  const foods = [
    food("Semi-skimmed milk", datePlus(1), { unit: "litre" }),
    food("MILK", datePlus(3), { unit: "litre", quantity: 2 }),
    food("Milk", datePlus(-1), { quantity: 99 }),
    food("Milky bar", datePlus(4)),
    food("Rice", datePlus(4)),
    food("Nutella", "", { barcode: "3017620422003" }),
  ];
  assert.equal(duplicateSummary(duplicateMatches(foods, "milk")), "3 litre");
  assert.equal(duplicateMatches(foods, "ice").length, 0);
  assert.equal(
    duplicateMatches(foods, "Spread", "3017620422003")[0].name,
    "Nutella",
  );
});

test("daily reminder is due at selected time and identifies tomorrow’s items", () => {
  const plan = reminderPlan(
    [
      food("Expired chicken", "2026-03-27"),
      food("Milk", "2026-03-29"),
      food("Pepper", "2026-03-31"),
      food("Undated pasta", ""),
    ],
    clock,
    "18:00",
  );
  assert.equal(plan.due, true);
  assert.deepEqual(
    plan.soon.map((item) => item.name),
    ["Milk", "Pepper"],
  );
  assert.deepEqual(
    plan.tomorrow.map((item) => item.name),
    ["Milk"],
  );
  assert.equal(reminderPlan(plan.soon, clock, "18:01").due, false);
  assert.equal(reminderPlan([], clock, "18:00").due, false);
});

test("recipes prefer urgent stock and exclude expired and undated stock", () => {
  const ranked = rankRecipes(
    [
      food("Milk", "2026-03-29"),
      food("Peppers", "2026-03-30"),
      food("Pasta", "2026-05-01"),
      food("Cheese", "2026-03-27"),
      food("Chicken breast", ""),
    ],
    clock,
  );
  assert.equal(ranked[0].id, "creamy");
  assert.equal(ranked[0].urgent.length, 2);
  assert.deepEqual(
    ranked[0].missing.map((item) => item.ingredient),
    ["Cheese"],
  );
});

test("freezing only appears for suitable named stock that is still approaching its recorded date", () => {
  assert.equal(canSuggestFreezing(food("Chicken breast", datePlus(2))), true);
  assert.equal(
    canSuggestFreezing(
      food("Chicken breast", datePlus(2), { location: "Freezer" }),
    ),
    false,
  );
  assert.equal(canSuggestFreezing(food("Chicken breast", datePlus(-1))), false);
  assert.equal(canSuggestFreezing(food("Milk", datePlus(1))), false);
});
