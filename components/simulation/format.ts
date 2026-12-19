/** Display helpers for the neutral mail UI. Fictional dates are shown relative to the training "week". */
export function formatMailTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" });
}

export function formatMailDateLong(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-US", { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export function initials(name: string): string {
  const parts = name.replace(/[^A-Za-z ]/g, " ").split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
}

const AVATAR_COLORS = ["#6b7a8f", "#7d6b8f", "#8f7d6b", "#5f8a7a", "#8a5f6e", "#6e7f5a", "#5a6e8a", "#8a7a5a"];
export function avatarColor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length] ?? "#6b7a8f";
}

/** Domain of an email address. */
export function addressDomain(address: string): string {
  return address.split("@")[1] ?? address;
}

/**
 * Split a URL host into (subdomain labels, registered domain) for teaching.
 * Fictional domains use the reserved ".example" TLD, so the registered domain is
 * the last two labels (e.g. "payroll-verify.example").
 */
export function splitHost(url: string): { protocol: string; sub: string; registered: string; path: string } {
  try {
    const u = new URL(url);
    const labels = u.hostname.split(".");
    const registered = labels.slice(-2).join(".");
    const sub = labels.slice(0, -2).join(".");
    return { protocol: `${u.protocol}//`, sub: sub ? `${sub}.` : "", registered, path: `${u.pathname}${u.search}` };
  } catch {
    return { protocol: "", sub: "", registered: url, path: "" };
  }
}
