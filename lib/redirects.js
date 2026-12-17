// Validation shared by the redirect API routes.
export function cleanRedirect(b, { partial = false } = {}) {
  const out = {};
  if (!partial || "source" in b) {
    let s = String(b.source || "").trim();
    try { if (/^https?:\/\//i.test(s)) s = new URL(s).pathname; } catch {}
    s = ("/" + s.replace(/^\/+/, "")).replace(/(.)\/+$/, "$1");
    if (!/^\/[a-zA-Z0-9\-._~/%*]*$/.test(s)) throw new Error("“From” must be a path like /old-page (use /old/* for a whole folder)");
    if (s === "/" ) throw new Error("You can't redirect the home page");
    if (/^\/(admin|api|_next)(\/|$)/.test(s)) throw new Error("Admin and API paths can't be redirected");
    if (s.includes("*") && !s.endsWith("/*")) throw new Error("A wildcard is only allowed at the end, like /old-blog/*");
    out.source = s.slice(0, 300);
  }
  if (!partial || "destination" in b) {
    const d = String(b.destination || "").trim();
    if (!d) throw new Error("Enter where it should go");
    if (!/^\/\S*$/.test(d) && !/^https?:\/\/\S+$/i.test(d)) throw new Error("“To” must be a path like /new-page or a full https:// URL");
    out.destination = d.slice(0, 500);
  }
  if ("code" in b) {
    const c = Number(b.code);
    if (![301, 302, 307, 308].includes(c)) throw new Error("Type must be 301, 302, 307 or 308");
    out.code = c;
  }
  if ("enabled" in b) out.enabled = Boolean(b.enabled);
  if ("note" in b) out.note = String(b.note || "").slice(0, 300);
  if (out.source && out.destination && out.source.replace(/\/\*$/, "") === out.destination.replace(/\/\*$/, "")) {
    throw new Error("“From” and “To” are the same — that would loop");
  }
  return out;
}
export const friendlyDb = (e) => (e?.code === "23505" ? "A redirect from that path already exists" : e?.message || "Something went wrong");
