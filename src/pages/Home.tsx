import { Leaf, Plus, Snowflake } from "lucide-react";
import { FoodRow } from "../components/FoodRow";
import { RecipeCard } from "../components/RecipeCard";
import type { Filter, Food } from "../domain/inventory";
import type { RankedRecipe } from "../domain/recipes";

type Props = {
  total: number;
  soon: Food[];
  expired: number;
  freezing?: Food;
  recipe?: RankedRecipe;
  onInventory: (filter: Filter) => void;
  onAdd: () => void;
  onDetails: (food: Food) => void;
  onFreeze: (food: Food) => void;
  onRecipes: () => void;
  onRecipe: (id: string) => void;
};

export function HomePage(props: Props) {
  const {
    total,
    soon,
    expired,
    freezing,
    recipe,
    onInventory,
    onAdd,
    onDetails,
    onFreeze,
    onRecipes,
    onRecipe,
  } = props;
  return (
    <>
      <div className="stats">
        <button onClick={() => onInventory("All")}>
          <strong>{total}</strong>
          <span>Food items</span>
        </button>
        <button onClick={() => onInventory("Use Soon")}>
          <strong>{soon.length}</strong>
          <span>Use soon</span>
        </button>
        <button onClick={() => onInventory("Expired")}>
          <strong>{expired}</strong>
          <span>Expired</span>
        </button>
      </div>
      <button className="primary full quick-add" onClick={onAdd}>
        <Plus size={19} />
        Quick add food
      </button>
      <div className="section-heading">
        <h2>Use Soon</h2>
        <button className="text-button" onClick={() => onInventory("Use Soon")}>
          View all
        </button>
      </div>
      {soon.length ? (
        <>
          <p className="subtle section-copy">
            Make the most of these before they expire.
          </p>
          {soon.slice(0, 4).map((food) => (
            <FoodRow
              key={food.id}
              food={food}
              onClick={() => onDetails(food)}
            />
          ))}
        </>
      ) : (
        <div className="empty">No items approaching their recorded date.</div>
      )}
      {freezing && (
        <div className="hint freezing">
          <Snowflake size={20} aria-hidden="true" />
          <div>
            <strong>Not using {freezing.name.toLowerCase()} in time?</strong>
            <p>
              Check whether it’s suitable to freeze before its recorded expiry
              date.
            </p>
            <button className="text-button" onClick={() => onFreeze(freezing)}>
              View freezing suggestion
            </button>
          </div>
        </div>
      )}
      <section className="recipe-discovery" aria-labelledby="suggested-recipes">
        <h2 id="suggested-recipes">Suggested Recipes</h2>
        <p className="subtle section-copy">
          Recommended from your available ingredients, prioritising food
          approaching expiry.
        </p>
        <button className="secondary full" onClick={onRecipes}>
          View suggested recipes
        </button>
        {recipe && (
          <RecipeCard recipe={recipe} onClick={() => onRecipe(recipe.id)} />
        )}
      </section>
      <div className="hint">
        <Leaf size={18} aria-hidden="true" />
        <span>
          Statuses reflect recorded expiry dates only. Follow food labels and
          storage advice.
        </span>
      </div>
    </>
  );
}
