import {
  ChevronRight,
  Croissant,
  Drumstick,
  Milk,
  Package,
  Salad,
  Snowflake,
} from "lucide-react";
import { formatDate, status, type Food } from "../domain/inventory";

function tone(food: Food) {
  const label = (food.category + " " + food.name).toLowerCase();
  if (food.location === "Freezer") return "frozen";
  if (/milk|dairy/.test(label)) return "dairy";
  if (/chicken|meat|fish/.test(label)) return "meat";
  if (/pepper|vegetable/.test(label)) return "produce";
  return "other";
}

export function FoodIcon({ food }: { food: Food }) {
  const variant = tone(food);
  const Icon =
    variant === "frozen"
      ? Snowflake
      : variant === "dairy"
        ? Milk
        : variant === "meat"
          ? Drumstick
          : variant === "produce"
            ? Salad
            : /bread|bakery/i.test(food.name)
              ? Croissant
              : Package;
  return <Icon aria-hidden="true" />;
}

export function Status({ food }: { food: Food }) {
  const state = status(food);
  return (
    <span className={"status " + state.toLowerCase().replace(" ", "-")}>
      {state === "Undated" ? "No date recorded" : state}
    </span>
  );
}

export function FoodRow({
  food,
  onClick,
}: {
  food: Food;
  onClick: () => void;
}) {
  return (
    <button className="food-row" onClick={onClick}>
      <span className="food-emoji" data-tone={tone(food)}>
        <FoodIcon food={food} />
      </span>
      <span className="food-main">
        <span className="food-category">{food.category}</span>
        <b>{food.name}</b>
        <small>
          {food.quantity} {food.unit}
          {food.expiry ? " · " + formatDate(food.expiry) : ""}
        </small>
      </span>
      <Status food={food} />
      <ChevronRight size={16} aria-hidden="true" />
    </button>
  );
}
