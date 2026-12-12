import { remove } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-database.js";

function getFirebaseCtx() {
  return window.AXIOMA_FIREBASE || null;
}

export function toUserKey(username) {
  return String(username || "")
    .trim()
    .toLowerCase()
    .replace(/^@+/, "")
    .replace(/[.#$[\]]/g, "_");
}

export async function syncUserToFirebase(userObj) {
  const fb = getFirebaseCtx();
  if (!fb || !userObj || !userObj.username) return false;

  const key = toUserKey(userObj.username);
  if (!key) return false;

  await fb.set(fb.ref(fb.db, "axioma/users/" + key), {
    ...userObj,
    username: String(userObj.username).trim(),
    role: String(userObj.role || "MEMBER").toUpperCase(),
    axc: typeof userObj.axc === "number" ? userObj.axc : 100,
    updatedAt: Date.now()
  });
  return true;
}

export async function removeUserFromFirebase(username) {
  const fb = getFirebaseCtx();
  if (!fb || !username) return false;

  const key = toUserKey(username);
  if (!key) return false;

  await remove(fb.ref(fb.db, "axioma/users/" + key));
  return true;
}

export function subscribeUsersFromFirebase(onChange) {
  const fb = getFirebaseCtx();
  if (!fb) return () => {};

  const usersRef = fb.ref(fb.db, "axioma/users");
  return fb.onValue(usersRef, (snapshot) => {
    const val = snapshot.val() || {};
    const list = Object.values(val).filter((item) => item && item.username);
    if (typeof onChange === "function") {
      onChange(list);
    }
  });
}

window.AXIOMA_AUTH_SYNC = {
  toUserKey,
  syncUserToFirebase,
  removeUserFromFirebase,
  subscribeUsersFromFirebase
};
