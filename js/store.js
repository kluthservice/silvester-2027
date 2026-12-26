// Gemeinsamer Speicher: Firebase Firestore – oder lokal im Browser (Demo-Modus zum Ausprobieren)
import { firebaseConfig } from "./config.js";

const FB = "https://www.gstatic.com/firebasejs/10.12.2/";

// Spezialwerte für update(): erhöhen, an Liste anhängen, Feld löschen
export const inc = (n) => ({ __inc: n });
export const union = (...items) => ({ __union: items });
export const del = () => ({ __del: true });

export async function createStore(room, demo) {
  return demo ? localStore(room) : firebaseStore(room);
}

// ---------- Firebase ----------
async function firebaseStore(room) {
  const { initializeApp } = await import(FB + "firebase-app.js");
  const fs = await import(FB + "firebase-firestore.js");
  const app = initializeApp(firebaseConfig);
  const db = fs.getFirestore(app);
  const stateRef = fs.doc(db, "rooms", room);
  await fs.setDoc(stateRef, { room }, { merge: true });

  const conv = (v) => {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      if ("__inc" in v) return fs.increment(v.__inc);
      if ("__union" in v) return fs.arrayUnion(...v.__union);
      if ("__del" in v) return fs.deleteField();
    }
    return v;
  };
  return {
    kind: "firebase",
    onState(cb) {
      return fs.onSnapshot(stateRef, (s) => cb(s.data() || {}), (e) => console.error(e));
    },
    onCol(col, cb) {
      return fs.onSnapshot(fs.collection(db, "rooms", room, col), (snap) => {
        const out = {};
        snap.forEach((d) => (out[d.id] = d.data()));
        cb(out);
      }, (e) => console.error(e));
    },
    update(patch) {
      const p = {};
      for (const k in patch) p[k] = conv(patch[k]);
      return fs.updateDoc(stateRef, p);
    },
    // Dokument in einer Sammlung zusammenführen; Schlüssel mit Punkten = verschachtelte Felder
    put(col, id, patch) {
      const ref = fs.doc(db, "rooms", room, col, id);
      return fs.setDoc(ref, nest(patch, conv), { merge: true });
    },
    // Alles löschen: Spielstand, Anmeldungen, Antworten
    async reset() {
      for (const col of ["players", "answers", "quiz"]) {
        const snap = await fs.getDocs(fs.collection(db, "rooms", room, col));
        await Promise.all(snap.docs.map((d) => fs.deleteDoc(d.ref)));
      }
      await fs.setDoc(stateRef, { room });
    },
  };
}

function nest(patch, conv = (v) => v) {
  const o = {};
  for (const k in patch) {
    const parts = k.split(".");
    let t = o;
    parts.slice(0, -1).forEach((p) => (t = t[p] = t[p] || {}));
    t[parts.at(-1)] = conv(patch[k]);
  }
  return o;
}

// ---------- Lokal (Demo) ----------
function localStore(room) {
  const key = "silvester-demo:" + room;
  const read = () => { try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; } };
  const subs = new Set();
  const write = (all) => {
    try { localStorage.setItem(key, JSON.stringify(all)); } catch {}
    subs.forEach((f) => f(all));
  };
  addEventListener("storage", (e) => { if (e.key === key) subs.forEach((f) => f(read())); });
  const apply = (obj, k, v) => {
    const parts = k.split(".");
    let t = obj;
    parts.slice(0, -1).forEach((p) => (t = t[p] = t[p] && typeof t[p] === "object" ? t[p] : {}));
    const last = parts.at(-1);
    if (v && typeof v === "object" && !Array.isArray(v) && "__inc" in v) t[last] = (t[last] || 0) + v.__inc;
    else if (v && typeof v === "object" && !Array.isArray(v) && "__union" in v) t[last] = [...(t[last] || []), ...v.__union];
    else if (v && typeof v === "object" && !Array.isArray(v) && "__del" in v) delete t[last];
    else t[last] = structuredClone(v);
  };
  const merge = (target, src) => {
    for (const k in src) {
      const v = src[k];
      if (v && typeof v === "object" && !Array.isArray(v) && !("__inc" in v) && !("__union" in v) && !("__del" in v)) {
        target[k] = target[k] && typeof target[k] === "object" ? target[k] : {};
        merge(target[k], v);
      } else apply(target, k, v);
    }
  };
  return {
    kind: "demo",
    onState(cb) {
      const f = (all) => cb(structuredClone(all.state || {}));
      subs.add(f); f(read());
      return () => subs.delete(f);
    },
    onCol(col, cb) {
      const f = (all) => cb(structuredClone((all.cols || {})[col] || {}));
      subs.add(f); f(read());
      return () => subs.delete(f);
    },
    async update(patch) {
      const all = read(); all.state = all.state || {};
      for (const k in patch) apply(all.state, k, patch[k]);
      write(all);
    },
    async put(col, id, patch) {
      const all = read(); all.cols = all.cols || {}; all.cols[col] = all.cols[col] || {};
      const doc = (all.cols[col][id] = all.cols[col][id] || {});
      merge(doc, nest(patch));
      write(all);
    },
    async reset() { write({}); },
  };
}
