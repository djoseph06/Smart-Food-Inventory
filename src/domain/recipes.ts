import {
  daysLeft,
  matchFood,
  sortInventory,
  status,
  type Food,
} from "./inventory.js";

export const recipes = [
  {
    id: "creamy",
    name: "Creamy pepper pasta",
    mins: 15,
    servings: 2,
    ingredients: ["Peppers", "Milk", "Pasta", "Cheese"],
    instructions: [
      "Cook the pasta according to the packet.",
      "Soften sliced peppers in a pan.",
      "Stir in milk and cheese, then toss with the pasta.",
    ],
  },
  {
    id: "chicken",
    name: "Chicken & pepper pasta",
    mins: 20,
    servings: 2,
    ingredients: ["Chicken breast", "Peppers", "Pasta", "Tomato sauce"],
    instructions: [
      "Cook the pasta according to the packet.",
      "Cook sliced chicken thoroughly in a hot pan.",
      "Add peppers and tomato sauce, then toss with the pasta.",
    ],
  },
  {
    id: "chilli",
    name: "Leftover chilli bowl",
    mins: 10,
    servings: 2,
    ingredients: ["Homemade chilli", "Rice"],
    instructions: [
      "Cook the rice according to the packet.",
      "Reheat the chilli following safe reheating instructions.",
      "Serve the chilli over the rice.",
    ],
  },
  {
    id: "stir",
    name: "Chicken & pepper stir-fry",
    mins: 25,
    servings: 2,
    ingredients: ["Chicken breast", "Peppers", "Rice", "Soy sauce"],
    instructions: [
      "Slice chicken and peppers.",
      "Cook chicken thoroughly in a hot pan.",
      "Add peppers and soy sauce.",
      "Serve with cooked rice.",
    ],
  },
  {
    id: "pancakes",
    name: "Simple pancakes",
    mins: 15,
    servings: 2,
    ingredients: ["Milk", "Flour", "Eggs"],
    instructions: [
      "Whisk flour, milk and eggs into a batter.",
      "Pour into a lightly oiled pan.",
      "Cook each side until golden.",
    ],
  },
  {
    id: "pasta",
    name: "Pepper pasta",
    mins: 20,
    servings: 2,
    ingredients: ["Pasta", "Peppers", "Tomato sauce"],
    instructions: [
      "Cook pasta according to the packet.",
      "Soften sliced peppers in a pan.",
      "Stir in tomato sauce and toss with pasta.",
    ],
  },
  {
    id: "toast",
    name: "Cheesy toast",
    mins: 10,
    servings: 2,
    ingredients: ["Bread", "Cheese"],
    instructions: [
      "Toast the bread.",
      "Top with cheese and grill until melted.",
    ],
  },
];

export function rankRecipes(foods: Food[], now = new Date()) {
  const stock = sortInventory(foods).filter((food) => {
    const state = status(food, now);
    return food.quantity > 0 && (state === "In Date" || state === "Use Soon");
  });
  return recipes
    .map((recipe) => {
      const allocated = new Set<string>();
      const matches = recipe.ingredients.map((ingredient) => {
        const food = stock.find(
          (item) => !allocated.has(item.id) && matchFood(ingredient, item.name),
        );
        if (food) allocated.add(food.id);
        return { ingredient, food };
      });
      const urgent = matches.filter(
        ({ food }) => food && status(food, now) === "Use Soon",
      );
      return {
        ...recipe,
        matches,
        urgent,
        available: matches.filter((match) => match.food),
        missing: matches.filter((match) => !match.food),
        earliest: Math.min(
          ...urgent.map((match) => daysLeft(match.food!.expiry, now)!),
        ),
      };
    })
    .sort(
      (a, b) =>
        b.urgent.length - a.urgent.length ||
        a.missing.length - b.missing.length ||
        a.earliest - b.earliest,
    );
}
export type RankedRecipe = ReturnType<typeof rankRecipes>[number];
