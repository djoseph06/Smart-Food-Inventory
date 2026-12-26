import { Search } from "lucide-react";
import { FoodRow } from "../components/FoodRow";
import {
  expiryFilters,
  status,
  type Filter,
  type Food,
} from "../domain/inventory";

type Props = {
  foods: Food[];
  filter: Filter;
  search: string;
  onFilter: (filter: Filter) => void;
  onSearch: (value: string) => void;
  onDetails: (food: Food) => void;
};

export function Inventory({
  foods,
  filter,
  search,
  onFilter,
  onSearch,
  onDetails,
}: Props) {
  const query = search.trim().toLowerCase();
  const visible = foods.filter(
    (food) =>
      (filter === "All" || status(food) === filter) &&
      [food.name, food.brand, food.category, food.location].some((value) =>
        value?.toLowerCase().includes(query),
      ),
  );
  return (
    <>
      <div className="search">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          aria-label="Search inventory"
          placeholder="Search your food"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </div>
      <div className="filters" role="group" aria-label="Expiry filter">
        {expiryFilters.map((value) => (
          <button
            key={value}
            className={filter === value ? "active" : ""}
            aria-pressed={filter === value}
            onClick={() => onFilter(value)}
          >
            {value}
          </button>
        ))}
      </div>
      <p className="count" role="status">
        {visible.length} {visible.length === 1 ? "item" : "items"} · earliest
        expiry first, undated last
      </p>
      {visible.length ? (
        visible.map((food) => (
          <FoodRow key={food.id} food={food} onClick={() => onDetails(food)} />
        ))
      ) : (
        <div className="empty">No matching food items.</div>
      )}
      <p className="caption">
        Follow food labels and storage advice when deciding whether to use an
        item.
      </p>
    </>
  );
}
