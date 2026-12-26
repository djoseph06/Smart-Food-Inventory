import { Bell, ChevronRight, Info } from "lucide-react";
import type { Food } from "../domain/inventory";
import { canSuggestFreezing, daysLeft } from "../domain/inventory";
import type { reminderPlan } from "../domain/reminders";

type Props = {
  plan: ReturnType<typeof reminderPlan>;
  enabled: boolean;
  time: string;
  now: Date;
  onTime: (time: string) => void;
  onEnabled: (enabled: boolean) => void;
  onDetails: (food: Food) => void;
  onRecipes: () => void;
  onFreeze: (food: Food) => void;
};

export function Notifications({
  plan,
  enabled,
  time,
  now,
  onTime,
  onEnabled,
  onDetails,
  onRecipes,
  onFreeze,
}: Props) {
  return (
    <>
      <div className="notice-settings">
        <form
          className="reminder-time"
          onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget).get("time");
            if (typeof value === "string" && value) onTime(value);
          }}
        >
          <label>
            Daily reminder time
            <input name="time" type="time" required defaultValue={time} />
          </label>
          <button className="secondary" type="submit">
            Save time
          </button>
        </form>
        <label className="toggle">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => onEnabled(event.target.checked)}
          />{" "}
          Enable reminder summary
        </label>
      </div>
      {!enabled ? (
        <div className="empty">Reminders are turned off.</div>
      ) : (
        <>
          <div className="section-heading">
            <h2>Use Soon summary</h2>
          </div>
          {plan.soon.length ? (
            plan.soon.map((food) => {
              const days = daysLeft(food.expiry, now);
              return (
                <div key={food.id}>
                  <button className="notice" onClick={() => onDetails(food)}>
                    <Bell size={19} />
                    <span>
                      <b>{food.name}</b>
                      <small>
                        {days === 0
                          ? "Recorded date is today"
                          : days === 1
                            ? "Recorded date is tomorrow"
                            : `${days} days until recorded date`}
                      </small>
                    </span>
                    <ChevronRight size={17} />
                  </button>
                  {plan.tomorrow.includes(food) && (
                    <div className="notice-actions">
                      <button className="text-button" onClick={onRecipes}>
                        See recipes
                      </button>
                      {canSuggestFreezing(food) && (
                        <button
                          className="text-button"
                          onClick={() => onFreeze(food)}
                        >
                          Freezing suggestion
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="empty">No approaching expiry dates.</div>
          )}
        </>
      )}
      <div className="hint">
        <Info size={18} />
        <span>
          The daily summary appears while the app is open or when you next open
          it that day. Phone alerts are simulated by this in-app experience.
        </span>
      </div>
    </>
  );
}
