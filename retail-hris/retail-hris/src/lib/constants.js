export const C = {
  ink: "#14213D",
  inkSoft: "#2C3B5C",
  bg: "#F3F5F3",
  card: "#FFFFFF",
  border: "#E2E6E2",
  textMuted: "#66707A",
  accent: "#E3A008",
  blue: "#2E6FBD",
  teal: "#0E7C6B",
  purple: "#6E5199",
  red: "#C1443D",
};

export const STATUS_LIST = ["Interview", "Onboarding", "Active", "Cut Off", "Resign"];

export const STATUS_COLOR = {
  Interview: C.accent,
  Onboarding: C.blue,
  Active: C.teal,
  "Cut Off": C.purple,
  Resign: C.red,
};

// TODO: sesuaikan dengan cabang & divisi perusahaan yang sebenarnya,
// atau ubah ini menjadi data yang diambil dari API/database.
export const BRANCHES = ["Jakarta", "Bandung", "Surabaya", "Medan"];
export const DIVISIONS = ["Sales", "Warehouse", "Finance", "HR", "Marketing", "IT"];

export const uid = () => Math.random().toString(36).slice(2, 10);
export const today = () => new Date().toISOString().slice(0, 10);
export const rupiah = (n) => "Rp " + Math.round(n || 0).toLocaleString("id-ID");

export const inputCls =
  "px-2.5 py-1.5 rounded-lg text-sm outline-none focus:ring-2 transition";
export const inputStyle = { border: `1px solid ${C.border}`, background: "#fff" };
