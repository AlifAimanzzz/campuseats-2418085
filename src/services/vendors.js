import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  writeBatch,
  Timestamp,
} from "firebase/firestore";
import { db } from "../firebase.js";

// Every subscribe function returns an unsubscribe function for useEffect cleanup.
export function subscribeToVendors(onData, onError) {
  return onSnapshot(
    collection(db, "vendors"),
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, "vendors", vendorId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  );
}

// Menus are a subcollection: vendors/{vendorId}/menu/{itemId}
export function subscribeToMenu(vendorId, onData, onError) {
  // TODO 1 (done): same as subscribeToVendors, but for the menu subcollection.
  // Each item also gets vendorId so the cart knows which vendor it belongs to.
  return onSnapshot(
    collection(db, "vendors", vendorId, "menu"),
    (snapshot) =>
      onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))),
    onError,
  );
}

// Personal feature (digit 5): only the special items of one vendor, live.
// A single where('special', '==', true) on a subcollection needs no extra index.
export function subscribeToSpecials(vendorId, onData, onError) {
  const q = query(
    collection(db, "vendors", vendorId, "menu"),
    where("special", "==", true),
  );
  return onSnapshot(
    q,
    (snapshot) =>
      onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))),
    onError,
  );
}

// "22:00" -> a Firestore Timestamp for today at 22:00 (Week 6 feature rule: a Timestamp)
function todayAt(time) {
  const [h, m] = time.split(":").map(Number);
  const end = new Date();
  end.setHours(h, m, 0, 0);
  return Timestamp.fromDate(end);
}

// One-off: copy public/api/vendors.json into Firestore. A batch writes all or nothing.
export async function seedDemoData(vendors) {
  const batch = writeBatch(db);
  for (const { menu, id, ...vendor } of vendors) {
    batch.set(doc(db, "vendors", id), vendor);
    for (const { id: itemId, ...item } of menu) {
      // JSON cannot hold a Timestamp, so the HH:MM text is converted while seeding
      if (typeof item.specialEndsAt === "string") {
        item.specialEndsAt = todayAt(item.specialEndsAt);
      }
      batch.set(doc(db, "vendors", id, "menu", itemId), item);
    }
  }
  await batch.commit();
}
