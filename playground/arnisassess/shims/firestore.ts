/**
 * A small in-memory stand-in for the parts of Firestore that ArnisAssess uses. Everything a
 * visitor does stays in this page and is gone when it reloads.
 */
import { seed } from "./seed";

type Data = Record<string, any>;
type Ref = { path: string; id: string; collection: string };
type Filter = { field: string; op: string; value: unknown };
type Query = { collection: string; filters: Filter[] };

const store = new Map<string, Map<string, Data>>();
const table = (name: string) => {
  if (!store.has(name)) store.set(name, new Map());
  return store.get(name)!;
};
for (const [name, docs] of Object.entries(seed)) {
  for (const [id, data] of Object.entries(docs)) table(name).set(id, data as Data);
}

const NOW = Symbol("serverTimestamp");
export const timestamp = (ms: number) => ({
  seconds: Math.floor(ms / 1000),
  toMillis: () => ms,
  toDate: () => new Date(ms),
});
const settle = (data: Data): Data =>
  Object.fromEntries(
    Object.entries(data).map(([k, v]) => [k, v === NOW ? timestamp(Date.now()) : v]),
  );

const newId = () => Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 12);
// A short wait, like a fast connection, so loading states show as they do on a phone.
const wait = () => new Promise((r) => setTimeout(r, 90));

export const getFirestore = () => ({ demo: true });
export const serverTimestamp = () => NOW;
export const collection = (_db: unknown, name: string): Query => ({ collection: name, filters: [] });
export function doc(parent: any, name?: string, id?: string): Ref {
  const col = name ?? parent.collection;
  const key = id ?? newId();
  return { collection: col, id: key, path: `${col}/${key}` };
}
export const where = (field: string, op: string, value: unknown): Filter => ({ field, op, value });
export const query = (base: Query, ...filters: Filter[]): Query => ({
  ...base,
  filters: [...base.filters, ...filters],
});

const snapshot = (ref: Ref) => {
  const data = table(ref.collection).get(ref.id);
  return { id: ref.id, ref, exists: () => data !== undefined, data: () => ({ ...data }) };
};
const matches = (data: Data, f: Filter) =>
  f.op === "array-contains"
    ? Array.isArray(data[f.field]) && data[f.field].includes(f.value)
    : data[f.field] === f.value;

export async function getDoc(ref: Ref) {
  await wait();
  return snapshot(ref);
}
export const getDocFromCache = async (ref: Ref) => snapshot(ref);
export async function getDocs(q: Query) {
  await wait();
  const docs = [...table(q.collection).entries()]
    .filter(([, data]) => q.filters.every((f) => matches(data, f)))
    .map(([id]) => snapshot({ collection: q.collection, id, path: `${q.collection}/${id}` }));
  return { docs, size: docs.length, empty: docs.length === 0 };
}
export async function setDoc(ref: Ref, data: Data, options?: { merge?: boolean }) {
  await wait();
  const old = options?.merge ? table(ref.collection).get(ref.id) : undefined;
  table(ref.collection).set(ref.id, { ...old, ...settle(data) });
}
export async function updateDoc(ref: Ref, data: Data) {
  await wait();
  const old = table(ref.collection).get(ref.id);
  if (!old) throw Object.assign(new Error("No document to update"), { code: "firestore/not-found" });
  table(ref.collection).set(ref.id, { ...old, ...settle(data) });
}
export async function deleteDoc(ref: Ref) {
  await wait();
  table(ref.collection).delete(ref.id);
}
export function writeBatch() {
  const jobs: Array<() => Promise<void>> = [];
  return {
    set: (ref: Ref, data: Data) => void jobs.push(() => setDoc(ref, data)),
    delete: (ref: Ref) => void jobs.push(() => deleteDoc(ref)),
    commit: async () => {
      for (const job of jobs) await job();
    },
  };
}
