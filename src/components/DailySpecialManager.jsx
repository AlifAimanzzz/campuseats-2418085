import { useState } from "react";
import { useSubscription } from "../hooks/useSubscription.js";
import { subscribeToMenu } from "../services/vendors.js";
import { setDailySpecial, clearDailySpecial } from "../services/specials.js";

// Personal feature (digit 5), Week 7: the vendor sets today's special and its end time.
function DailySpecialManager({ vendorId }) {
  const { data: menu } = useSubscription(subscribeToMenu, [vendorId], []);
  const [itemId, setItemId] = useState("");
  const [time, setTime] = useState("22:00");
  const [error, setError] = useState("");

  const current = menu.find((i) => i.special);
  const choices = menu.filter((i) => i.available);

  async function handleSet(e) {
    e.preventDefault();
    if (!itemId) return setError("Choose an item.");
    if (!time) return setError("Choose an end time.");
    setError("");
    try {
      await setDailySpecial(vendorId, menu, itemId, time);
      setItemId("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleClear() {
    setError("");
    try {
      await clearDailySpecial(vendorId, current.id);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card" style={{ marginTop: "1rem" }}>
      <h3>Today’s special</h3>
      {current && (
        <p>
          <strong>{current.name}</strong> until{" "}
          {current.specialEndsAt?.toDate
            ? current.specialEndsAt.toDate().toLocaleTimeString("en-MY", {
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—"}{" "}
          <button type="button" className="link danger" onClick={handleClear}>
            Remove special
          </button>
        </p>
      )}
      <form className="form" onSubmit={handleSet}>
        <label htmlFor="special-item">Item</label>
        <select
          id="special-item"
          value={itemId}
          onChange={(e) => setItemId(e.target.value)}
        >
          <option value="">Select…</option>
          {choices.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <label htmlFor="special-time">Ends at</label>
        <input
          id="special-time"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn">
          {current ? "Change special" : "Set special"}
        </button>
      </form>
    </div>
  );
}

export default DailySpecialManager;
