import { Link } from "react-router";
import { useCountdown, formatCountdown } from "../hooks/useCountdown.js";
import { useSpecials } from "../hooks/useSpecials.js";

function SpecialCard({ vendor, item }) {
  const remaining = useCountdown(item.specialEndsAt);
  const ended = remaining <= 0;

  return (
    <Link to={`/vendor/${vendor.id}`} className="card special-banner">
      <p className="tag">{vendor.name}</p>
      <h3>
        {item.name} · RM {item.price.toFixed(2)}
      </h3>
      <p className="special-timer">
        {ended ? "Special ended" : `Ends in ${formatCountdown(remaining)}`}
      </p>
    </Link>
  );
}

// Menus now live in Firestore, so the specials come from a live hook, not vendor.menu.
function TodaySpecials({ vendors }) {
  const specials = useSpecials(vendors);

  if (specials.length === 0) return null;

  return (
    <section>
      <h2 className="section-title">Today’s specials</h2>
      <div className="vendor-grid">
        {specials.map(({ vendor, item }) => (
          <SpecialCard key={item.id} vendor={vendor} item={item} />
        ))}
      </div>
    </section>
  );
}

export default TodaySpecials;
