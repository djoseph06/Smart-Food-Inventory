import { useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import {
  duplicateMatches,
  duplicateSummary,
  formatDate,
  uid,
  type Food,
  type Shop,
} from "../domain/inventory";

type Props = {
  foods: Food[];
  shops: Shop[];
  onChange: (update: (list: Shop[]) => Shop[]) => void;
  onFeedback: (message: string) => void;
};

export function Shopping({ foods, shops, onChange, onFeedback }: Props) {
  const [text, setText] = useState("");
  const [pending, setPending] = useState("");
  const matches = pending ? duplicateMatches(foods, pending) : [];

  function add(name: string, override = false) {
    const clean = name.trim();
    if (!clean) return;
    if (!override && duplicateMatches(foods, clean).length) {
      setPending(clean);
      return;
    }
    const entry = { id: uid(), name: clean, done: false };
    onChange((list) => [...list, entry]);
    setPending("");
    setText("");
    onFeedback("Added to shopping list");
  }

  return (
    <>
      <p className="subtle">Buy what you need. Check what you have.</p>
      <form
        className="add-shopping"
        onSubmit={(event) => {
          event.preventDefault();
          add(text);
        }}
      >
        <input
          aria-label="New shopping item"
          placeholder="e.g. Milk"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setPending("");
          }}
        />
        <button className="primary" disabled={!!pending}>
          Add
        </button>
      </form>
      {pending && (
        <div className="warning">
          <span role="status">
            <AlertTriangle size={18} />{" "}
            {matches.length ? (
              <>
                You already have {duplicateSummary(matches)} of{" "}
                {matches[0].name}.
                {matches[0].expiry && (
                  <> Earliest recorded date {formatDate(matches[0].expiry)}.</>
                )}
              </>
            ) : (
              "The matching inventory has changed."
            )}
          </span>
          <div className="inline-actions">
            <button onClick={() => setPending("")}>Cancel</button>
            <button className="primary" onClick={() => add(pending, true)}>
              Keep on list
            </button>
          </div>
        </div>
      )}
      {[false, true].map((done) => {
        const items = shops.filter((item) => item.done === done);
        return (
          <section key={String(done)}>
            <div className="section-heading">
              <h2>
                {done ? "Completed" : "To buy"} ({items.length})
              </h2>
            </div>
            {!done && !items.length && (
              <div className="empty">Your shopping list is empty.</div>
            )}
            {items.map((item) => (
              <div
                className={"shop-row" + (done ? " completed" : "")}
                key={item.id}
              >
                <label className="shop-check">
                  <input
                    type="checkbox"
                    checked={done}
                    aria-label={`Mark ${item.name} as ${done ? "not purchased" : "purchased"}`}
                    onChange={() =>
                      onChange((list) =>
                        list.map((current) =>
                          current.id === item.id
                            ? { ...current, done: !done }
                            : current,
                        ),
                      )
                    }
                  />
                  <span>{item.name}</span>
                </label>
                <button
                  className="icon-button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() =>
                    onChange((list) =>
                      list.filter((current) => current.id !== item.id),
                    )
                  }
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </section>
        );
      })}
      <p className="caption">
        We check the inventory each time you add an item.
      </p>
    </>
  );
}
