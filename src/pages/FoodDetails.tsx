import { Check, Minus, PenLine, Plus, Snowflake, Trash2 } from "lucide-react";
import { canSuggestFreezing, formatDate, type Food } from "../domain/inventory";
import { FoodIcon, Status } from "../components/FoodRow";

type Props = {
  food: Food;
  onQuantity: (change: number) => void;
  onEdit: () => void;
  onOpen: () => void;
  onRemove: (consumed: boolean) => void;
  onFreeze: () => void;
};

export function FoodDetails({
  food,
  onQuantity,
  onEdit,
  onOpen,
  onRemove,
  onFreeze,
}: Props) {
  return (
    <>
      <div className="hero">
        <div className="food-icon">
          <FoodIcon food={food} />
        </div>
        <h2>{food.name}</h2>
        <Status food={food} />
      </div>
      <div className="detail-grid">
        <div>
          <span>Quantity</span>
          <b>
            {food.quantity} {food.unit}
          </b>
        </div>
        <div>
          <span>Recorded date</span>
          <b>{formatDate(food.expiry)}</b>
        </div>
        <div>
          <span>Storage</span>
          <b>{food.location}</b>
        </div>
        <div>
          <span>Condition</span>
          <b>{food.opened ? "Opened" : "Unopened"}</b>
        </div>
        {food.brand && (
          <div>
            <span>Brand</span>
            <b>{food.brand}</b>
          </div>
        )}
        {food.packSize && (
          <div>
            <span>Pack size</span>
            <b>{food.packSize}</b>
          </div>
        )}
      </div>
      <div className="section-heading">
        <h2>Update quantity</h2>
      </div>
      <div className="quantity">
        <button aria-label="Decrease quantity" onClick={() => onQuantity(-1)}>
          <Minus />
        </button>
        <strong role="status">
          {food.quantity} {food.unit}
        </strong>
        <button aria-label="Increase quantity" onClick={() => onQuantity(1)}>
          <Plus />
        </button>
      </div>
      <button className="secondary full" onClick={onEdit}>
        <PenLine size={18} /> Edit details
      </button>
      {!food.opened && (
        <button className="secondary full" onClick={onOpen}>
          <Check size={18} /> Mark as opened
        </button>
      )}
      {canSuggestFreezing(food) && (
        <button className="secondary full" onClick={onFreeze}>
          <Snowflake size={18} /> View freezing suggestion
        </button>
      )}
      <button className="secondary full" onClick={() => onRemove(true)}>
        Mark as consumed
      </button>
      <button className="danger full" onClick={() => onRemove(false)}>
        <Trash2 size={17} /> Remove item
      </button>
    </>
  );
}

export function Freezing({
  food,
  onConfirm,
}: {
  food: Food;
  onConfirm: () => void;
}) {
  if (!canSuggestFreezing(food))
    return (
      <div className="empty">
        A freezing suggestion is no longer available for this item.
      </div>
    );
  return (
    <>
      <div className="hero">
        <div className="food-icon">
          <Snowflake />
        </div>
        <h2>{food.name}</h2>
        <Status food={food} />
      </div>
      <p className="subtle">
        Check the pack’s freezing instructions. If it’s suitable, freeze before
        the recorded date and follow the pack’s defrosting and storage guidance.
      </p>
      <button className="primary full" onClick={onConfirm}>
        I’ve frozen this item
      </button>
      <p className="caption">
        The original date stays on your record. Edit it only if you have
        appropriate storage guidance.
      </p>
    </>
  );
}
