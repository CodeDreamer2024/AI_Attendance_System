const pad = (n) => String(n).padStart(2, "0");

// Local date as YYYY-MM-DD (avoids the UTC off-by-one of toISOString)
export const localDate = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const dateOnly = (v) => String(v).slice(0, 10);

export const lastNDates = (n) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return localDate(d);
  });

export const prettyDate = (iso) =>
  new Date(`${dateOnly(iso)}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });

export const shortDay = (iso) =>
  new Date(`${dateOnly(iso)}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short",
  });

export const initials = (name = "") =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

const COLORS = ["#4f46e5", "#0891b2", "#16a34a", "#d97706", "#db2777", "#7c3aed", "#0d9488", "#dc2626"];
export const avatarColor = (name = "") => {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
};

// number of distinct students per date -> { "2026-10-28": 5, ... }
export const countByDate = (records) => {
  const map = {};
  records.forEach((r) => {
    const d = dateOnly(r.attendance_date);
    (map[d] ||= new Set()).add(r.student_id);
  });
  return Object.fromEntries(Object.entries(map).map(([d, s]) => [d, s.size]));
};