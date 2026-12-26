import { useState } from "react";
import { CookingPot, Info } from "lucide-react";
import { RecipeCard } from "../components/RecipeCard";
import type { RankedRecipe } from "../domain/recipes";

export function Recipes({
  recipes,
  count,
  onRecipe,
}: {
  recipes: RankedRecipe[];
  count: number;
  onRecipe: (id: string) => void;
}) {
  return (
    <>
      <div className="hint recipe-intro">
        <div>
          <h2>Start with what needs using</h2>
          <p>
            {count} {count === 1 ? "item" : "items"} approaching expiry. Recipes
            using more of these ingredients appear first.
          </p>
        </div>
      </div>
      {recipes.map((recipe) => (
        <RecipeCard
          recipe={recipe}
          key={recipe.id}
          onClick={() => onRecipe(recipe.id)}
        />
      ))}
      <div className="hint">
        <Info size={18} />
        <span>
          Example recipes. Check dietary needs and food labels. Expired and
          undated stock is excluded from ingredient matching.
        </span>
      </div>
    </>
  );
}

export function RecipeDetails({
  recipe,
  onUse,
}: {
  recipe: RankedRecipe;
  onUse: (ids: string[]) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const usableIds = recipe.matches.flatMap(({ food }) =>
    food && selected.includes(food.id) ? [food.id] : [],
  );
  return (
    <>
      <div className="hero">
        <div className="recipe-big">
          <CookingPot />
        </div>
        <h2>{recipe.name}</h2>
        <p className="subtle">
          {recipe.mins} min · {recipe.servings} servings · Uses{" "}
          {recipe.urgent.length} use-soon{" "}
          {recipe.urgent.length === 1 ? "item" : "items"}
        </p>
      </div>
      <h2>Ingredients</h2>
      <p className="caption">
        Select the ingredients you used. Each selection deducts one inventory
        unit, up to the amount available.
      </p>
      {recipe.matches.map(({ ingredient, food }) => (
        <div className="ingredient" key={ingredient}>
          <span>{ingredient}</span>
          <span className={food ? "available" : "missing"}>
            {food ? "Available" : "Missing"}
          </span>
          {food && (
            <label className="ingredient-check">
              <input
                type="checkbox"
                aria-label={`Used ${ingredient}`}
                checked={selected.includes(food.id)}
                onChange={(event) =>
                  setSelected((old) =>
                    event.target.checked
                      ? [...old, food.id]
                      : old.filter((id) => id !== food.id),
                  )
                }
              />
            </label>
          )}
        </div>
      ))}
      <div className="section-heading">
        <h2>Method</h2>
      </div>
      <ol className="method">
        {recipe.instructions.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <button
        className="primary full"
        disabled={!usableIds.length}
        onClick={() => onUse(usableIds)}
      >
        Update inventory for used ingredients
      </button>
    </>
  );
}
