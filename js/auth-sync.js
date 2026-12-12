function getFirebaseCtx() {
  return window.AXIOMA_FIREBASE || null;
}

export async function syncUserToFirebase(userObj) {
  const fb = getFirebaseCtx();
  if (!fb || !userObj || !userObj.username) return false;
  const safeKey = String(userObj.username).trim().toLowerCase().replace(/[.#$[\]]/g, "_");
  await fb.set(fb.ref(fb.db, "axioma/users/" + safeKey), {
    ...userObj,
    username: userObj.username.trim(),
    role: userObj.role || "MEMBER",
    axc: typeof userObj.axc === "number" ? userObj.axc : 100,
    updatedAt: Date.now()
  });
  return true;
}

export function subscribeUsersFromFirebase(onChange) {
  const fb = getFirebaseCtx();
  if (!fb) return () => {};
  const usersRef = fb.ref(fb.db, "axioma/users");
  return fb.onValue(usersRef, (snapshot) => {
    const val = snapshot.val() || {};
    const list = Object.values(val);
    if (typeof onChange === "function") onChange(list);
  });
}

window.AXIOMA_AUTH_SYNC = {
  syncUserToFirebase,
  subscribeUsersFromFirebase
};
