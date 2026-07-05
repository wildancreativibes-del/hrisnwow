import { uid } from "./constants.js";

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export const SEED_EMPLOYEES = [
  { id: uid(), name: "Rani Kusuma", branch: "Jakarta", division: "Sales", position: "Sales Associate", status: "Active", statusDate: daysAgo(400), notes: "" },
  { id: uid(), name: "Budi Santoso", branch: "Jakarta", division: "Warehouse", position: "Staff Gudang", status: "Active", statusDate: daysAgo(200), notes: "" },
  { id: uid(), name: "Sri Wahyuni", branch: "Bandung", division: "Finance", position: "Kasir", status: "Onboarding", statusDate: daysAgo(4), notes: "Training kasir" },
  { id: uid(), name: "Agus Prabowo", branch: "Bandung", division: "Sales", position: "Sales Associate", status: "Interview", statusDate: daysAgo(2), notes: "Interview tahap 2" },
  { id: uid(), name: "Dewi Lestari", branch: "Surabaya", division: "Marketing", position: "Staff Promosi", status: "Active", statusDate: daysAgo(300), notes: "" },
  { id: uid(), name: "Yusuf Hidayat", branch: "Surabaya", division: "IT", position: "IT Support", status: "Cut Off", statusDate: daysAgo(15), notes: "Kontrak berakhir, evaluasi perpanjangan" },
  { id: uid(), name: "Nur Aini", branch: "Medan", division: "HR", position: "HR Staff", status: "Active", statusDate: daysAgo(500), notes: "" },
  { id: uid(), name: "Fajar Ramadhan", branch: "Medan", division: "Warehouse", position: "Staff Gudang", status: "Resign", statusDate: daysAgo(10), notes: "Resign - pindah kota" },
  { id: uid(), name: "Putri Anggraini", branch: "Jakarta", division: "Marketing", position: "Staff Promosi", status: "Interview", statusDate: daysAgo(1), notes: "" },
  { id: uid(), name: "Hendra Wijaya", branch: "Jakarta", division: "Sales", position: "Supervisor Toko", status: "Active", statusDate: daysAgo(600), notes: "" },
  { id: uid(), name: "Siti Fauziah", branch: "Bandung", division: "Finance", position: "Kasir", status: "Active", statusDate: daysAgo(250), notes: "" },
  { id: uid(), name: "Andi Saputra", branch: "Surabaya", division: "Sales", position: "Sales Associate", status: "Onboarding", statusDate: daysAgo(6), notes: "" },
];

export const SEED_PAYROLL = [
  { id: uid(), name: "Rani Kusuma", branch: "Jakarta", division: "Sales", gajiPokok: 4500000, overtimeJam: 6, rateLembur: 35000, pph: 2.5, bpjs: 4 },
  { id: uid(), name: "Budi Santoso", branch: "Jakarta", division: "Warehouse", gajiPokok: 4200000, overtimeJam: 10, rateLembur: 30000, pph: 2, bpjs: 4 },
  { id: uid(), name: "Nur Aini", branch: "Medan", division: "HR", gajiPokok: 5200000, overtimeJam: 0, rateLembur: 30000, pph: 3, bpjs: 4 },
];

export const SEED_KPI = [
  { id: uid(), employee: "Rani Kusuma", criteria: "Target Penjualan Bulanan", bobot: 40, target: 100, aktual: 92 },
  { id: uid(), employee: "Rani Kusuma", criteria: "Kedisiplinan & Kehadiran", bobot: 20, target: 100, aktual: 100 },
  { id: uid(), employee: "Rani Kusuma", criteria: "Kepuasan Pelanggan", bobot: 40, target: 100, aktual: 85 },
];
