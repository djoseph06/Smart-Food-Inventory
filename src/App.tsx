import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Bell,
  BookText,
  CircleHelp,
  House,
  Package,
  Plus,
  ShoppingBag,
} from "lucide-react";
import {
  blank,
  canSuggestFreezing,
  sortInventory,
  status,
  type Filter,
  type Food,
} from "./domain/inventory";
import { demoFoods, demoShopping } from "./domain/demo";
import { rankRecipes } from "./domain/recipes";
import { reminderPlan } from "./domain/reminders";
import { useClock } from "./hooks/useClock";
import { useStoredState } from "./hooks/useStoredState";
import { HomePage } from "./pages/Home";
import { Inventory } from "./pages/Inventory";
import { AddFood } from "./pages/AddFood";
import { Barcode } from "./pages/Barcode";
import { FoodDetails, Freezing } from "./pages/FoodDetails";
import { FoodForm } from "./pages/FoodForm";
import { Help } from "./pages/Help";
import { Notifications } from "./pages/Notifications";
import { Shopping } from "./pages/Shopping";
import { Recipes, RecipeDetails } from "./pages/Recipes";
import type { Product } from "./services/openFoodFacts";

const tabs = [
  { id: "home", label: "Home", icon: House },
  { id: "inventory", label: "Inventory", icon: Package },
  { id: "add", label: "Add Food", icon: Plus },
  { id: "shopping", label: "Shopping", icon: ShoppingBag },
  { id: "recipes", label: "Recipes", icon: BookText },
] as const;

type Tab = (typeof tabs)[number]["id"];
type Page =
  | { name: Tab | "help" | "notifications" }
  | { name: "details" | "freezing" | "recipe"; id: string }
  | { name: "barcode"; code: string }
  | {
      name: "form";
      food: Food;
      mode: "manual" | "leftovers" | "product" | "edit" | "opened";
    };

const titles = {
  help: "Help and Features",
  notifications: "Notifications",
  details: "Food details",
  freezing: "Freezing suggestion",
  recipe: "Recipe details",
  barcode: "Scan barcode",
  form: "Manual entry",
  home: "Food Overview",
  inventory: "Food inventory",
  add: "Add food",
  shopping: "Shopping list",
  recipes: "Recipe suggestions",
};

const formTitles = {
  manual: "Manual entry",
  leftovers: "Add leftovers",
  product: "Confirm product",
  edit: "Edit food",
  opened: "Mark as opened",
};

export function App() {
  const [foods, setFoods, foodSaved] = useStoredState("sfi_food_v1", demoFoods);
  const [shops, setShops, shoppingSaved] = useStoredState(
    "sfi_shop_v1",
    demoShopping,
  );
  const [time, setTime, timeSaved] = useStoredState("sfi_notice_time", "18:00");
  const [enabled, setEnabled, remindersSaved] = useStoredState(
    "sfi_reminders",
    true,
  );
  const [dismissedDay, setDismissedDay] = useStoredState(
    "sfi_reminder_dismissed_v1",
    "",
  );
  const [stack, setStack] = useState<Page[]>([{ name: "home" }]);
  const [filter, setFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<{ message: string }>();
  const heading = useRef<HTMLHeadingElement>(null);
  const hasNavigated = useRef(false);
  const now = useClock();
  const page = stack[stack.length - 1];
  const isEditing =
    page.name === "form" && (page.mode === "edit" || page.mode === "opened");
  const ordered = useMemo(() => sortInventory(foods), [foods]);
  const plan = useMemo(
    () => reminderPlan(ordered, now, time),
    [ordered, now, time],
  );
  const ranked = useMemo(() => rankRecipes(ordered, now), [ordered, now]);
  const current =
    "id" in page ? foods.find((food) => food.id === page.id) : undefined;
  const recipe =
    page.name === "recipe"
      ? ranked.find((item) => item.id === page.id)
      : undefined;
  const summaryDue = enabled && plan.due && dismissedDay !== plan.day;
  const title =
    page.name === "form" ? formTitles[page.mode] : titles[page.name];

  useEffect(() => {
    if (!hasNavigated.current) return;
    heading.current?.focus();
    window.scrollTo(0, 0);
  }, [page]);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(undefined), 3500);
    return () => clearTimeout(timer);
  }, [feedback]);

  function show(message: string) {
    setFeedback({ message });
  }

  function push(next: Page) {
    hasNavigated.current = true;
    setStack((old) => [...old, next]);
  }

  function back() {
    hasNavigated.current = true;
    setStack((old) => (old.length > 1 ? old.slice(0, -1) : old));
  }

  function openTab(name: Tab, nextFilter: Filter = "All") {
    hasNavigated.current = true;
    if (name === "inventory") {
      setFilter(nextFilter);
      setSearch("");
    }
    setStack([{ name }]);
  }

  function openDetails(food: Food) {
    push({ name: "details", id: food.id });
  }

  function openFreezing(food: Food) {
    push({ name: "freezing", id: food.id });
  }

  function openRecipe(id: string) {
    push({ name: "recipe", id });
  }

  function openNotifications() {
    push({ name: "notifications" });
  }

  function manual(leftovers = false, barcode = "") {
    if (barcode && page.name === "barcode") {
      setStack((old) => [
        ...old.slice(0, -1),
        { name: "barcode", code: barcode },
      ]);
    }
    push({
      name: "form",
      mode: leftovers ? "leftovers" : "manual",
      food: {
        ...blank(),
        barcode: barcode || undefined,
        category: leftovers ? "Leftovers" : "Other",
        unit: leftovers ? "portions" : "pieces",
      },
    });
  }

  function productFound(product: Product, code: string) {
    setStack((old) => [...old.slice(0, -1), { name: "barcode", code }]);
    push({
      name: "form",
      mode: "product",
      food: { ...blank(), ...product, barcode: code, unit: "pack" },
    });
  }

  function save(food: Food) {
    setFoods((old) =>
      isEditing
        ? old.map((item) => (item.id === food.id ? food : item))
        : [...old, food],
    );
    show(isEditing ? "Food updated" : "Food added to inventory");
    if (isEditing) back();
    else openTab("inventory");
  }

  function quantity(food: Food, change: number) {
    const amount = Number((food.quantity + change).toPrecision(15));
    setFoods((old) =>
      old.flatMap((item) =>
        item.id !== food.id
          ? [item]
          : amount > 0
            ? [{ ...item, quantity: amount }]
            : [],
      ),
    );
    if (amount <= 0) {
      show("Item removed from inventory");
      back();
    }
  }

  function remove(food: Food, consumed: boolean) {
    setFoods((old) => old.filter((item) => item.id !== food.id));
    show(consumed ? "Marked as consumed" : "Item removed");
    back();
  }

  function freeze(food: Food) {
    setFoods((old) =>
      old.map((item) =>
        item.id === food.id && canSuggestFreezing(item)
          ? { ...item, location: "Freezer" }
          : item,
      ),
    );
    show("Moved to Freezer");
    back();
  }

  function useIngredients(ids: string[]) {
    const selected = new Set(ids);
    setFoods((old) =>
      old.flatMap((food) => {
        const expiryStatus = status(food);
        if (
          !selected.has(food.id) ||
          expiryStatus === "Expired" ||
          expiryStatus === "Undated"
        )
          return [food];
        const remaining = Number((food.quantity - 1).toPrecision(15));
        return remaining > 0 ? [{ ...food, quantity: remaining }] : [];
      }),
    );
    show("Inventory updated for ingredients used");
    openTab("recipes");
  }

  return (
    <div className="app">
      <div className="shell">
        <header>
          <div className="eyebrow">SMART FOOD INVENTORY</div>
          <div className="header-row">
            {stack.length > 1 && (
              <button
                className="icon-button"
                aria-label="Go back"
                onClick={back}
              >
                <ArrowLeft size={22} />
              </button>
            )}
            <h1 ref={heading} tabIndex={-1}>
              {title}
            </h1>
            {page.name === "home" && (
              <>
                <button
                  className="icon-button"
                  aria-label="Help and Features"
                  onClick={() => push({ name: "help" })}
                >
                  <CircleHelp size={20} />
                </button>
                <button
                  className="icon-button bell"
                  aria-label={
                    enabled && plan.soon.length
                      ? `${plan.soon.length} expiry reminders`
                      : "View reminders"
                  }
                  onClick={openNotifications}
                >
                  <Bell size={21} />
                  {enabled && plan.soon.length > 0 && (
                    <span className="dot" aria-hidden="true">
                      {plan.soon.length}
                    </span>
                  )}
                </button>
              </>
            )}
          </div>
        </header>
        <main>
          {(!foodSaved || !shoppingSaved || !timeSaved || !remindersSaved) && (
            <p role="alert" className="warning">
              Browser storage is unavailable. Changes may be lost when you
              leave.
            </p>
          )}
          {summaryDue && (
            <div className="warning summary-banner">
              <div role="status">
                <strong>Daily Use Soon summary</strong>
                <p>{plan.soon.map((food) => food.name).join(", ")}</p>
              </div>
              <div className="inline-actions">
                <button onClick={() => setDismissedDay(plan.day)}>
                  Dismiss for today
                </button>
                {page.name !== "notifications" && (
                  <button className="primary" onClick={openNotifications}>
                    View reminders
                  </button>
                )}
              </div>
            </div>
          )}
          {page.name === "home" && (
            <HomePage
              total={foods.length}
              soon={plan.soon}
              expired={
                foods.filter((food) => status(food, now) === "Expired").length
              }
              recipe={ranked[0]}
              freezing={plan.soon.find(canSuggestFreezing)}
              onInventory={openTab.bind(null, "inventory")}
              onAdd={() => openTab("add")}
              onDetails={openDetails}
              onFreeze={openFreezing}
              onRecipes={() => openTab("recipes")}
              onRecipe={openRecipe}
            />
          )}
          {page.name === "inventory" && (
            <Inventory
              foods={ordered}
              filter={filter}
              search={search}
              onFilter={setFilter}
              onSearch={setSearch}
              onDetails={openDetails}
            />
          )}
          {page.name === "add" && (
            <AddFood
              onBarcode={() => push({ name: "barcode", code: "" })}
              onManual={manual}
            />
          )}
          {page.name === "barcode" && (
            <Barcode
              initialCode={page.code}
              onProduct={productFound}
              onManual={(code) => manual(false, code)}
              onSimulate={() =>
                productFound(
                  {
                    name: "Semi-skimmed milk",
                    brand: "Sample product",
                    category: "Dairy",
                    packSize: "1 litre",
                  },
                  "SIMULATED",
                )
              }
            />
          )}
          {page.name === "form" && (
            <FoodForm
              key={page.food.id}
              initial={page.food}
              foods={ordered}
              editing={isEditing}
              opening={page.mode === "opened"}
              fromLookup={page.mode === "product"}
              onSave={save}
            />
          )}
          {page.name === "details" &&
            (current ? (
              <FoodDetails
                food={current}
                onQuantity={(change) => quantity(current, change)}
                onEdit={() =>
                  push({ name: "form", mode: "edit", food: current })
                }
                onOpen={() =>
                  push({
                    name: "form",
                    mode: "opened",
                    food: { ...current, opened: true },
                  })
                }
                onRemove={(consumed) => remove(current, consumed)}
                onFreeze={() => openFreezing(current)}
              />
            ) : (
              <div className="empty">This item has been removed.</div>
            ))}
          {page.name === "freezing" && current && (
            <Freezing food={current} onConfirm={() => freeze(current)} />
          )}
          {page.name === "help" && <Help />}
          {page.name === "shopping" && (
            <Shopping
              shops={shops}
              foods={ordered}
              onChange={setShops}
              onFeedback={show}
            />
          )}
          {page.name === "recipes" && (
            <Recipes
              recipes={ranked}
              count={plan.soon.length}
              onRecipe={openRecipe}
            />
          )}
          {page.name === "recipe" && recipe && (
            <RecipeDetails
              key={recipe.id}
              recipe={recipe}
              onUse={useIngredients}
            />
          )}
          {page.name === "notifications" && (
            <Notifications
              plan={plan}
              enabled={enabled}
              time={time}
              now={now}
              onTime={(value) => {
                setTime(value);
                show("Daily reminder time saved");
              }}
              onEnabled={setEnabled}
              onDetails={openDetails}
              onRecipes={() => openTab("recipes")}
              onFreeze={openFreezing}
            />
          )}
        </main>
        <nav aria-label="Main navigation">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={page.name === id ? "nav-active" : ""}
              aria-current={page.name === id ? "page" : undefined}
              onClick={() => openTab(id)}
            >
              <Icon size={22} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className={feedback ? "toast" : "visually-hidden"} role="status">
          {feedback?.message}
        </div>
      </div>
    </div>
  );
}
