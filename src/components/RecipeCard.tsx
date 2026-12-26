import { ChevronRight, CookingPot } from "lucide-react";
import type { RankedRecipe } from "../domain/recipes";

export function RecipeCard({
  recipe,
  onClick,
}: {
  recipe: RankedRecipe;
  onClick: () => void;
}) {
  return (
    <button className="recipe-card large" onClick={onClick}>
      <span className="recipe-emoji">
        <CookingPot aria-hidden="true" />
      </span>
      <span>
        <small>
          {recipe.mins} min · {recipe.servings} servings
        </small>
        <b>{recipe.name}</b>
        <small>
          {recipe.available.length}/{recipe.ingredients.length} ingredients
          available
        </small>
        {recipe.urgent.length > 0 && (
          <em>
            Uses {recipe.urgent.length} use-soon{" "}
            {recipe.urgent.length === 1 ? "item" : "items"}
          </em>
        )}
      </span>
      <ChevronRight size={18} aria-hidden="true" />
    </button>
  );
}
