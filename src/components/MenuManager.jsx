import { useState } from "react";
import { useSubscription } from "../hooks/useSubscription.js";
import {
  subscribeToMenu,
  addMenuItem,
  setItemAvailable,
  deleteMenuItem,
} from "../services/vendors.js";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  category: "",
  photoUrl: "",
};

// [field name, label shown above the input]
const FIELDS = [
  ["name", "Name"],
  ["description", "Description"],
  ["price", "Price (RM)"],
  ["category", "Category"],
  ["photoUrl", "Photo link (optional)"],
];

function MenuManager({ vendorId }) {
  const { data: menu } = useSubscription(subscribeToMenu, [vendorId], []);
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState("");
  const handleChange = (e) =>
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  async function handleAdd(e) {
    e.preventDefault();
    const price = Number(values.price);
    if (!values.name.trim() || !(price > 0))
      return setError("Name and a price above 0 are required.");
    setError("");
    try {
      await addMenuItem(vendorId, {
        ...values,
        name: values.name.trim(),
        price,
      });
      setValues(EMPTY);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="dash-grid">
      <div className="card">
        <h3>Menu</h3>
        {menu.length === 0 && <p className="muted">No items yet.</p>}
        <ul className="cart-list">
          {menu.map((item) => (
            <li key={item.id} className="dash-row">
              <div className="dash-main">
                <p className="cart-name">{item.name}</p>
                <p className="muted">RM {Number(item.price).toFixed(2)}</p>
              </div>
              <label className="available-toggle">
                <input
                  type="checkbox"
                  checked={item.available}
                  onChange={(e) =>
                    setItemAvailable(vendorId, item.id, e.target.checked)
                  }
                />
                Available
              </label>
              <button
                type="button"
                className="link danger"
                onClick={() => deleteMenuItem(vendorId, item.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
      <form className="card form" onSubmit={handleAdd}>
        <h3>Add an item</h3>
        {FIELDS.map(([f, label]) => (
          <div key={f} className="field">
            <label htmlFor={`item-${f}`}>{label}</label>
            <input
              id={`item-${f}`}
              name={f}
              type={f === "price" ? "number" : "text"}
              step={f === "price" ? "0.01" : undefined}
              min={f === "price" ? "0" : undefined}
              value={values[f]}
              onChange={handleChange}
            />
          </div>
        ))}
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn">
          Add item
        </button>
      </form>
    </div>
  );
}

export default MenuManager;
