import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import {
  daysLeft,
  duplicateMatches,
  duplicateSummary,
  type Food,
} from "../domain/inventory";

type Props = {
  initial: Food;
  foods: Food[];
  editing: boolean;
  fromLookup: boolean;
  opening: boolean;
  onSave: (food: Food) => void;
};

export function FoodForm({
  initial,
  foods,
  editing,
  fromLookup,
  opening,
  onSave,
}: Props) {
  const [draft, setDraft] = useState(initial);
  const [quantity, setQuantity] = useState(String(initial.quantity));
  const [unknown, setUnknown] = useState(
    !initial.expiry && !opening && editing,
  );
  const [confirmDuplicate, setConfirmDuplicate] = useState(false);
  const [error, setError] = useState("");
  const matches = editing
    ? []
    : duplicateMatches(foods, draft.name, draft.barcode, draft.id);

  function update<K extends keyof Food>(field: K, value: Food[K]) {
    setDraft((old) => ({ ...old, [field]: value }));
    setConfirmDuplicate(false);
  }

  function save(override = false) {
    const amount = Number(quantity);
    if (
      !draft.name.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !draft.unit.trim()
    ) {
      setError("Enter a food name, a positive quantity and a unit.");
      return;
    }
    if (draft.expiry && !unknown && daysLeft(draft.expiry) === null) {
      setError("Enter a valid recorded date.");
      return;
    }
    if (matches.length && !override) {
      setConfirmDuplicate(true);
      return;
    }
    onSave({
      ...draft,
      name: draft.name.trim(),
      unit: draft.unit.trim(),
      quantity: amount,
      expiry: unknown ? "" : draft.expiry,
    });
  }

  return (
    <>
      <p className="subtle">
        {opening
          ? "Check the pack’s once-opened guidance and update the recorded date if needed."
          : fromLookup
            ? "Check the product details and enter the date printed on the pack."
            : "Add the details you know. The recorded date is optional."}
      </p>
      <form
        className="form"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <label>
          Food name
          <input
            required
            value={draft.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="e.g. Milk"
          />
        </label>
        {matches.length > 0 && (
          <div className="warning">
            <AlertTriangle size={17} /> You already have{" "}
            {duplicateSummary(matches)} of {matches[0].name}.
          </div>
        )}
        {draft.barcode && <p className="count">Barcode {draft.barcode}</p>}
        {(fromLookup || draft.brand || draft.packSize) && (
          <div className="two">
            <label>
              Brand
              <input
                value={draft.brand ?? ""}
                onChange={(event) => update("brand", event.target.value)}
              />
            </label>
            <label>
              Pack size
              <input
                value={draft.packSize ?? ""}
                onChange={(event) => update("packSize", event.target.value)}
              />
            </label>
          </div>
        )}
        <div className="two">
          <label>
            Quantity
            <input
              required
              type="number"
              min="0"
              step="any"
              value={quantity}
              onChange={(event) => {
                setQuantity(event.target.value);
                setConfirmDuplicate(false);
              }}
            />
          </label>
          <label>
            Unit
            <input
              required
              value={draft.unit}
              onChange={(event) => update("unit", event.target.value)}
            />
          </label>
        </div>
        <label>
          Recorded expiry / use-by date
          <input
            type="date"
            value={unknown ? "" : draft.expiry}
            disabled={unknown}
            onChange={(event) => update("expiry", event.target.value)}
          />
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            checked={unknown}
            onChange={(event) => setUnknown(event.target.checked)}
          />
          No expiry date / Unknown
        </label>
        <label>
          Storage location
          <select
            value={draft.location}
            onChange={(event) => update("location", event.target.value)}
          >
            {["Fridge", "Freezer", "Cupboard", "Other"].map((location) => (
              <option key={location}>{location}</option>
            ))}
          </select>
        </label>
        <label>
          Category
          <input
            value={draft.category}
            onChange={(event) => update("category", event.target.value)}
          />
        </label>
        {error && (
          <div className="warning" role="alert">
            {error}
          </div>
        )}
        {confirmDuplicate && matches.length > 0 ? (
          <div className="warning">
            <span role="status">Add another item anyway?</span>
            <div className="inline-actions">
              <button type="button" onClick={() => setConfirmDuplicate(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="primary"
                onClick={() => save(true)}
              >
                Add anyway
              </button>
            </div>
          </div>
        ) : (
          <button className="primary full">
            {editing ? "Save changes" : "Add to inventory"}
          </button>
        )}
      </form>
      <p className="caption">
        Product barcodes identify the product. Use the date printed on your
        pack.
      </p>
    </>
  );
}
