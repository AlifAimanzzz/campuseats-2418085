import { useEffect, useState } from "react";
import { subscribeToSpecials } from "../services/vendors.js";

// Live list of every available special, one listener per vendor (cleaned up together).
export function useSpecials(vendors) {
  const [byVendor, setByVendor] = useState({}); // { vendorId: [special items] }

  useEffect(() => {
    const stops = vendors.map((vendor) =>
      subscribeToSpecials(
        vendor.id,
        (items) => setByVendor((prev) => ({ ...prev, [vendor.id]: items })),
        (err) => console.error("Specials listener:", err.message),
      ),
    );
    return () => stops.forEach((stop) => stop());
  }, [vendors]);

  return vendors.flatMap((vendor) =>
    (byVendor[vendor.id] ?? [])
      .filter((item) => item.available)
      .map((item) => ({ vendor, item })),
  );
}
