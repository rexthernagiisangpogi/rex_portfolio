/** Sign-in for the web demo: sample accounts, kept in this page. No real account is involved. */
import { getDoc, doc } from "./firestore";
import { STUDENT, TEACHER } from "./seed";

type DemoUser = {
  uid: string;
  email: string;
  displayName: string | null;
  getIdToken: () => Promise<string>;
};

const user = (uid: string, email: string, displayName: string | null): DemoUser => ({
  uid,
  email,
  displayName,
  getIdToken: async () => "demo",
});
const accounts = new Map<string, DemoUser>([
  [TEACHER.email, user(TEACHER.id, TEACHER.email, TEACHER.name)],
  [STUDENT.email, user(STUDENT.id, STUDENT.email, STUDENT.name)],
]);

const as = new URLSearchParams(location.search).get("as");
const auth = {
  currentUser: (as === "teacher"
    ? accounts.get(TEACHER.email)
    : as === "student"
      ? accounts.get(STUDENT.email)
      : null) as DemoUser | null,
};
const listeners = new Set<(u: DemoUser | null) => void>();
const change = (next: DemoUser | null) => {
  auth.currentUser = next;
  listeners.forEach((l) => l(next));
};
const fail = (code: string) => Object.assign(new Error(code), { code });

export const getAuth = () => auth;
export function onAuthStateChanged(_: unknown, listener: (u: DemoUser | null) => void) {
  listeners.add(listener);
  setTimeout(() => listener(auth.currentUser), 0);
  return () => listeners.delete(listener);
}
export async function signInWithEmailAndPassword(_: unknown, email: string, _password: string) {
  // Any email works here: one with "teacher" in it opens the teacher's side.
  const key = email.toLowerCase();
  const found =
    accounts.get(key) ?? accounts.get(key.includes("teacher") ? TEACHER.email : STUDENT.email)!;
  change(found);
  return { user: found };
}
export async function createUserWithEmailAndPassword(_: unknown, email: string) {
  const key = email.toLowerCase();
  if (accounts.has(key)) throw fail("auth/email-already-in-use");
  const created = user(`u-${Date.now()}`, key, null);
  accounts.set(key, created);
  auth.currentUser = created;
  // The app saves the new profile right after this; tell it about the sign-in once that's there.
  const announce = async (tries = 0) => {
    const saved = (await getDoc(doc({}, "users", created.uid))).exists();
    if (saved || tries > 20) listeners.forEach((l) => l(auth.currentUser));
    else setTimeout(() => announce(tries + 1), 80);
  };
  void announce();
  return { user: created };
}
export async function updateProfile(u: DemoUser, { displayName }: { displayName: string }) {
  u.displayName = displayName;
}
export const sendPasswordResetEmail = async () => {};
export const signOut = async () => change(null);
