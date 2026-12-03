// A signed-in visitor sees "to the app" instead of "sign in" on the header
// button. Same storage key as AuthContext; the app itself validates the token.
export function markSession(root: Document = document): void {
  let signedIn = false;
  try {
    signedIn = !!localStorage.getItem("user_token");
  } catch {
    // storage blocked: keep the signed-out label
  }
  if (!signedIn) return;
  root.querySelectorAll<HTMLElement>("[data-when]").forEach((el) => {
    el.hidden = el.dataset.when !== "in";
  });
}
