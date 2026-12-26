import { datePlus, daysLeft, sortInventory, type Food } from "./inventory.js";

export function reminderPlan(foods: Food[], now: Date, time: string) {
  const soon = sortInventory(foods).filter((food) => {
    const days = daysLeft(food.expiry, now);
    return days !== null && days >= 0 && days <= 3;
  });
  const currentTime = [now.getHours(), now.getMinutes()]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
  return {
    day: datePlus(0, now),
    due:
      /^([01]\d|2[0-3]):[0-5]\d$/.test(time) &&
      currentTime >= time &&
      soon.length > 0,
    soon,
    tomorrow: soon.filter((food) => daysLeft(food.expiry, now) === 1),
  };
}
