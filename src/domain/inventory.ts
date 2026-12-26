export type Food = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  expiry: string;
  location: string;
  opened: boolean;
  category: string;
  barcode?: string;
  brand?: string;
  packSize?: string;
};

export type Shop = { id: string; name: string; done: boolean };
export const expiryFilters = [
  "All",
  "Use Soon",
  "Expired",
  "In Date",
  "Undated",
] as const;
export type Filter = (typeof expiryFilters)[number];

export const uid = () => globalThis.crypto.randomUUID();
export function blank(): Food {
  return {
    id: uid(),
    name: "",
    quantity: 1,
    unit: "pieces",
    expiry: "",
    location: "Fridge",
    opened: false,
    category: "Other",
  };
}

export function datePlus(offset: number, from = new Date()) {
  const date = new Date(from);
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((number, index) => String(number).padStart(index ? 2 : 4, "0"))
    .join("-");
}

export function daysLeft(value: string, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = Date.parse(value + "T00:00:00Z");
  if (
    !Number.isFinite(date) ||
    new Date(date).toISOString().slice(0, 10) !== value
  )
    return null;
  return (date - Date.parse(datePlus(0, now) + "T00:00:00Z")) / 86400000;
}

export function status(food: Food, now?: Date) {
  const days = daysLeft(food.expiry, now);
  if (days === null) return "Undated";
  if (days < 0) return "Expired";
  return days <= 3 ? "Use Soon" : "In Date";
}

export function sortInventory(foods: Food[]) {
  return [...foods].sort((a, b) => {
    const aDate = daysLeft(a.expiry) === null ? "9999-99-99" : a.expiry;
    const bDate = daysLeft(b.expiry) === null ? "9999-99-99" : b.expiry;
    return aDate.localeCompare(bDate) || a.name.localeCompare(b.name);
  });
}

export function formatDate(date: string) {
  if (daysLeft(date) === null) return "No date recorded";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
}

function normalize(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(
      /\b(semi[- ]?skimmed|whole|fresh|organic|large|small|a|the)\b/g,
      "",
    )
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/ +/)
    .map((word) =>
      word
        .replace(/([a-z]+)ies$/, "$1y")
        .replace(/(tomato|potato)es$/, "$1")
        .replace(/([a-z]{2,}[^su])s$/, "$1"),
    )
    .join(" ");
}

export function matchFood(a: string, b: string) {
  const first = normalize(a);
  const second = normalize(b);
  if (!first || !second) return false;
  return (
    (" " + first + " ").includes(" " + second + " ") ||
    (" " + second + " ").includes(" " + first + " ")
  );
}

export function duplicateMatches(
  foods: Food[],
  name: string,
  barcode?: string,
  exclude?: string,
) {
  return sortInventory(
    foods.filter(
      (food) =>
        food.id !== exclude &&
        status(food) !== "Expired" &&
        ((barcode && food.barcode === barcode) || matchFood(food.name, name)),
    ),
  );
}

export function duplicateSummary(foods: Food[]) {
  const totals = new Map<string, number>();
  for (const food of foods) {
    const unit = food.unit.trim().toLowerCase();
    totals.set(unit, (totals.get(unit) ?? 0) + food.quantity);
  }
  return [...totals]
    .map(([unit, count]) => Number(count.toFixed(6)) + " " + unit)
    .join(" + ");
}

export function canSuggestFreezing(food: Food) {
  return (
    status(food) === "Use Soon" &&
    food.location !== "Freezer" &&
    /^(chicken breast|chicken thigh|salmon|cod|beef mince|bread|pepper|bell pepper|carrot|pea|broccoli|berry|strawberry|raspberry|blueberry)$/.test(
      normalize(food.name),
    )
  );
}
