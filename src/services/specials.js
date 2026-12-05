import { doc, updateDoc, writeBatch, Timestamp } from "firebase/firestore";
import { db } from "../firebase.js";

// Make ONE item today's special for a vendor, ending today at endTime ("HH:MM").
// A batch also switches off the previous special, so there is only ever one.
// The menu rule in firestore.rules lets only the stall owner (or an admin) do this.
export async function setDailySpecial(vendorId, menu, itemId, endTime) {
  const [h, m] = endTime.split(":").map(Number);
  const end = new Date();
  end.setHours(h, m, 0, 0);
  if (end <= new Date()) throw new Error("Choose an end time later than now.");

  const batch = writeBatch(db);
  for (const item of menu) {
    if (item.id !== itemId && item.special) {
      batch.update(doc(db, "vendors", vendorId, "menu", item.id), {
        special: false,
      });
    }
  }
  batch.update(doc(db, "vendors", vendorId, "menu", itemId), {
    special: true,
    specialEndsAt: Timestamp.fromDate(end),
  });
  await batch.commit();
}

export const clearDailySpecial = (vendorId, itemId) =>
  updateDoc(doc(db, "vendors", vendorId, "menu", itemId), { special: false });
