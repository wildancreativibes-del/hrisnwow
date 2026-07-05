import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";
import {
  LayoutDashboard, Users, Wallet, ClipboardList, Plus, Trash2,
  Building2, ChevronDown, X, Save, RotateCcw, Cloud, Info,
  Download, Upload, FileSpreadsheet, FileJson
} from "lucide-react";
import * as XLSX from "xlsx";

// ---------------------------------------------------------------------------
// Design tokens
// ---------------------------------------------------------------------------
const C = {
  ink: "#14213D",
  inkSoft: "#2C3B5C",
  bg: "#F3F5F3",
  card: "#FFFFFF",
  border: "#E2E6E2",
  textMuted: "#66707A",
  accent: "#E3A008",   // interview - amber (marigold)
  blue: "#2E6FBD",     // onboarding
  teal: "#0E7C6B",     // active
  purple: "#6E5199",   // cut off
  red: "#C1443D",      // resign
};

const STATUS_LIST = ["Interview", "Onboarding", "Active", "Cut Off", "Resign"];
const STATUS_COLOR = {
  Interview: C.accent,
  Onboarding: C.blue,
  Active: C.teal,
  "Cut Off": C.purple,
  Resign: C.red,
};
const BRANCHES = ["Jakarta", "Bandung", "Surabaya", "Medan"];
const DIVISIONS = ["Sales", "Warehouse", "Finance", "HR", "Marketing", "IT"];

const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().slice(0, 10);
const rupiah = (n) =>
  "Rp " + (Math.round(n || 0)).toLocaleString("id-ID");

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// Seed data (demo) — replaced by stored data once loaded
// ---------------------------------------------------------------------------
const SEED_EMPLOYEES = [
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

const SEED_PAYROLL = [
  { id: uid(), name: "Rani Kusuma", branch: "Jakarta", division: "Sales", gajiPokok: 4500000, overtimeJam: 6, rateLembur: 35000, pph: 2.5, bpjs: 4 },
  { id: uid(), name: "Budi Santoso", branch: "Jakarta", division: "Warehouse", gajiPokok: 4200000, overtimeJam: 10, rateLembur: 30000, pph: 2, bpjs: 4 },
  { id: uid(), name: "Nur Aini", branch: "Medan", division: "HR", gajiPokok: 5200000, overtimeJam: 0, rateLembur: 30000, pph: 3, bpjs: 4 },
];

const SEED_KPI = [
  { id: uid(), employee: "Rani Kusuma", criteria: "Target Penjualan Bulanan", bobot: 40, target: 100, aktual: 92 },
  { id: uid(), employee: "Rani Kusuma", criteria: "Kedisiplinan & Kehadiran", bobot: 20, target: 100, aktual: 100 },
  { id: uid(), employee: "Rani Kusuma", criteria: "Kepuasan Pelanggan", bobot: 40, target: 100, aktual: 85 },
];

// ---------------------------------------------------------------------------
// Persistence helpers
// ---------------------------------------------------------------------------
async function loadKey(key, fallback) {
  try {
    const res = await window.storage.get(key, false);
    if (res && res.value) return JSON.parse(res.value);
  } catch (e) {
    /* key not found yet */
  }
  return fallback;
}
async function saveKey(key, value) {
  try {
    await window.storage.set(key, JSON.stringify(value), false);
  } catch (e) {
    console.error("storage save failed", key, e);
  }
}

// ---------------------------------------------------------------------------
// Shared UI bits
// ---------------------------------------------------------------------------
function Badge({ status }) {
  const color = STATUS_COLOR[status] || C.textMuted;
  return (
    <span
      style={{
        color,
        background: color + "1A",
        border: `1px solid ${color}55`,
      }}
      className="px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap"
    >
      {status}
    </span>
  );
}

function Card({ children, className = "", style = {} }) {
  return (
    <div
      className={`rounded-xl shadow-sm ${className}`}
      style={{ background: C.card, border: `1px solid ${C.border}`, ...style }}
    >
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium" style={{ color: C.inkSoft }}>{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  "px-2.5 py-1.5 rounded-lg text-sm outline-none focus:ring-2 transition";
const inputStyle = { border: `1px solid ${C.border}`, background: "#fff" };

// ---------------------------------------------------------------------------
// Export / Import bar (Excel + JSON)
// ---------------------------------------------------------------------------
function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function ExportImportBar({ data, onImport, filename, sheetName = "Data" }) {
  const fileRef = useRef(null);
  const [msg, setMsg] = useState("");

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    downloadBlob(out, `${filename}.xlsx`, "application/octet-stream");
  };

  const exportJson = () => {
    downloadBlob(JSON.stringify(data, null, 2), `${filename}.json`, "application/json");
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        let rows = [];
        if (file.name.endsWith(".json")) {
          rows = JSON.parse(evt.target.result);
        } else {
          const wb = XLSX.read(evt.target.result, { type: "array" });
          const ws = wb.Sheets[wb.SheetNames[0]];
          rows = XLSX.utils.sheet_to_json(ws);
        }
        if (!Array.isArray(rows)) throw new Error("Format data tidak valid");
        onImport(rows);
        setMsg(`Berhasil impor ${rows.length} baris.`);
      } catch (err) {
        setMsg("Gagal membaca file: " + err.message);
      }
      setTimeout(() => setMsg(""), 4000);
      e.target.value = "";
    };
    if (file.name.endsWith(".json")) reader.readAsText(file);
    else reader.readAsArrayBuffer(file);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 mb-1">
      <button onClick={exportExcel} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium" style={{ border: `1px solid ${C.border}`, color: C.inkSoft }}>
        <FileSpreadsheet size={13} /> Export Excel
      </button>
      <button onClick={exportJson} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium" style={{ border: `1px solid ${C.border}`, color: C.inkSoft }}>
        <FileJson size={13} /> Export JSON
      </button>
      <button onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ background: C.blue }}>
        <Upload size={13} /> Import data (.xlsx / .csv / .json)
      </button>
      <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv,.json" className="hidden" onChange={handleFile} />
      {msg && <span className="text-xs" style={{ color: msg.startsWith("Gagal") ? C.red : C.teal }}>{msg}</span>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dashboard tab
// ---------------------------------------------------------------------------
function Dashboard({ employees }) {
  const [branch, setBranch] = useState("Semua");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const filtered = useMemo(() => {
    return employees.filter((e) => {
      if (branch !== "Semua" && e.branch !== branch) return false;
      if (start && e.statusDate < start) return false;
      if (end && e.statusDate > end) return false;
      return true;
    });
  }, [employees, branch, start, end]);

  const counts = useMemo(() => {
    const c = {};
    STATUS_LIST.forEach((s) => (c[s] = 0));
    filtered.forEach((e) => (c[e.status] = (c[e.status] || 0) + 1));
    return c;
  }, [filtered]);

  const total = filtered.length || 1;

  const byBranchData = useMemo(() => {
    return BRANCHES.map((b) => {
      const row = { branch: b };
      STATUS_LIST.forEach((s) => {
        row[s] = filtered.filter((e) => e.branch === b && e.status === s).length;
      });
      return row;
    });
  }, [filtered]);

  const pieData = STATUS_LIST.map((s) => ({ name: s, value: counts[s] }));

  return (
    <div className="flex flex-col gap-5">
      {/* Filters */}
      <Card className="p-4 flex flex-wrap items-end gap-4">
        <Field label="Cabang">
          <select
            className={inputCls}
            style={inputStyle}
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
          >
            <option>Semua</option>
            {BRANCHES.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </Field>
        <Field label="Dari tanggal">
          <input type="date" className={inputCls} style={inputStyle} value={start} onChange={(e) => setStart(e.target.value)} />
        </Field>
        <Field label="Sampai tanggal">
          <input type="date" className={inputCls} style={inputStyle} value={end} onChange={(e) => setEnd(e.target.value)} />
        </Field>
        <button
          onClick={() => { setBranch("Semua"); setStart(""); setEnd(""); }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium"
          style={{ color: C.inkSoft, border: `1px solid ${C.border}` }}
        >
          <RotateCcw size={14} /> Reset filter
        </button>
        <span className="text-xs ml-auto" style={{ color: C.textMuted }}>
          Menampilkan {filtered.length} dari {employees.length} data karyawan
        </span>
      </Card>

      {/* Status cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {STATUS_LIST.map((s) => (
          <Card key={s} className="p-4">
            <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: STATUS_COLOR[s] }}>{s}</div>
            <div className="text-3xl font-bold mt-1" style={{ color: C.ink, fontFamily: "'IBM Plex Mono', monospace" }}>
              {counts[s]}
            </div>
            <div className="text-xs mt-0.5" style={{ color: C.textMuted }}>
              {((counts[s] / total) * 100).toFixed(0)}% dari total
            </div>
          </Card>
        ))}
      </div>

      {/* Pipeline signature visual */}
      <Card className="p-5">
        <div className="text-sm font-semibold mb-3" style={{ color: C.inkSoft }}>Alur status karyawan (proporsional)</div>
        <div className="flex w-full h-9 rounded-lg overflow-hidden" style={{ border: `1px solid ${C.border}` }}>
          {STATUS_LIST.map((s) => {
            const pct = (counts[s] / total) * 100;
            if (pct <= 0) return null;
            return (
              <div
                key={s}
                style={{ width: `${pct}%`, background: STATUS_COLOR[s] }}
                className="flex items-center justify-center text-[11px] font-semibold text-white transition-all"
                title={`${s}: ${counts[s]}`}
              >
                {pct > 8 ? counts[s] : ""}
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-4 mt-3">
          {STATUS_LIST.map((s) => (
            <div key={s} className="flex items-center gap-1.5 text-xs" style={{ color: C.textMuted }}>
              <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: STATUS_COLOR[s] }} />
              {s}
            </div>
          ))}
        </div>
      </Card>

      {/* Charts */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="p-4 md:col-span-2">
          <div className="text-sm font-semibold mb-2" style={{ color: C.inkSoft }}>Jumlah karyawan per cabang & status</div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byBranchData}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                <XAxis dataKey="branch" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {STATUS_LIST.map((s) => (
                  <Bar key={s} dataKey={s} stackId="a" fill={STATUS_COLOR[s]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-sm font-semibold mb-2" style={{ color: C.inkSoft }}>Komposisi status</div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>
                  {pieData.map((d) => (
                    <Cell key={d.name} fill={STATUS_COLOR[d.name]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Detail table */}
      <Card className="p-4">
        <div className="text-sm font-semibold mb-3" style={{ color: C.inkSoft }}>Detail data karyawan</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left" style={{ color: C.textMuted }}>
                <th className="py-1.5 pr-3">Nama</th>
                <th className="py-1.5 pr-3">Cabang</th>
                <th className="py-1.5 pr-3">Divisi</th>
                <th className="py-1.5 pr-3">Posisi</th>
                <th className="py-1.5 pr-3">Status</th>
                <th className="py-1.5 pr-3">Tanggal</th>
                <th className="py-1.5">Catatan</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td className="py-2 pr-3 font-medium" style={{ color: C.ink }}>{e.name}</td>
                  <td className="py-2 pr-3">{e.branch}</td>
                  <td className="py-2 pr-3">{e.division}</td>
                  <td className="py-2 pr-3">{e.position}</td>
                  <td className="py-2 pr-3"><Badge status={e.status} /></td>
                  <td className="py-2 pr-3" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{e.statusDate}</td>
                  <td className="py-2" style={{ color: C.textMuted }}>{e.notes || "—"}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="py-6 text-center" style={{ color: C.textMuted }}>Tidak ada data pada filter ini.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Employee data tab (master data + status lifecycle)
// ---------------------------------------------------------------------------
function EmployeeData({ employees, setEmployees }) {
  const blank = { name: "", branch: BRANCHES[0], division: DIVISIONS[0], position: "", status: "Interview", statusDate: today(), notes: "" };
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);

  const submit = () => {
    if (!form.name.trim()) return;
    if (editingId) {
      setEmployees(employees.map((e) => (e.id === editingId ? { ...form, id: editingId } : e)));
      setEditingId(null);
    } else {
      setEmployees([{ ...form, id: uid() }, ...employees]);
    }
    setForm(blank);
  };

  const edit = (e) => { setForm(e); setEditingId(e.id); };
  const remove = (id) => { setEmployees(employees.filter((e) => e.id !== id)); if (editingId === id) { setForm(blank); setEditingId(null); } };

  const handleImport = (rows) => {
    const clean = rows.map((r) => ({
      id: uid(),
      name: r.name || r.Nama || "",
      branch: r.branch || r.Cabang || BRANCHES[0],
      division: r.division || r.Divisi || DIVISIONS[0],
      position: r.position || r.Posisi || "",
      status: STATUS_LIST.includes(r.status || r.Status) ? (r.status || r.Status) : "Interview",
      statusDate: r.statusDate || r.Tanggal || today(),
      notes: r.notes || r.Catatan || "",
    })).filter((r) => r.name.trim());
    setEmployees([...clean, ...employees]);
  };

  return (
    <div className="flex flex-col gap-5">
      <ExportImportBar data={employees} onImport={handleImport} filename="data-karyawan" sheetName="Karyawan" />
      <Card className="p-4">
        <div className="text-sm font-semibold mb-3" style={{ color: C.inkSoft }}>
          {editingId ? "Ubah data karyawan" : "Tambah data karyawan"}
        </div>
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-3">
          <Field label="Nama"><input className={inputCls} style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Cabang">
            <select className={inputCls} style={inputStyle} value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>
              {BRANCHES.map((b) => <option key={b}>{b}</option>)}
            </select>
          </Field>
          <Field label="Divisi/Bagian">
            <select className={inputCls} style={inputStyle} value={form.division} onChange={(e) => setForm({ ...form, division: e.target.value })}>
              {DIVISIONS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </Field>
          <Field label="Posisi"><input className={inputCls} style={inputStyle} value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} /></Field>
          <Field label="Status">
            <select className={inputCls} style={inputStyle} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {STATUS_LIST.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Tanggal status"><input type="date" className={inputCls} style={inputStyle} value={form.statusDate} onChange={(e) => setForm({ ...form, statusDate: e.target.value })} /></Field>
          <Field label="Catatan"><input className={inputCls} style={inputStyle} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={submit} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-white" style={{ background: C.ink }}>
            <Plus size={15} /> {editingId ? "Simpan perubahan" : "Tambah karyawan"}
          </button>
          {editingId && (
            <button onClick={() => { setForm(blank); setEditingId(null); }} className="px-3 py-1.5 rounded-lg text-sm font-medium" style={{ border: `1px solid ${C.border}`, color: C.inkSoft }}>
              Batal
            </button>
          )}
        </div>
      </Card>

      <Card className="p-4">
        <div className="text-sm font-semibold mb-3" style={{ color: C.inkSoft }}>Seluruh data karyawan ({employees.length})</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left" style={{ color: C.textMuted }}>
                <th className="py-1.5 pr-3">Nama</th><th className="py-1.5 pr-3">Cabang</th><th className="py-1.5 pr-3">Divisi</th>
                <th className="py-1.5 pr-3">Posisi</th><th className="py-1.5 pr-3">Status</th><th className="py-1.5 pr-3">Tanggal</th><th className="py-1.5"></th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.id} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td className="py-2 pr-3 font-medium" style={{ color: C.ink }}>{e.name}</td>
                  <td className="py-2 pr-3">{e.branch}</td>
                  <td className="py-2 pr-3">{e.division}</td>
                  <td className="py-2 pr-3">{e.position}</td>
                  <td className="py-2 pr-3"><Badge status={e.status} /></td>
                  <td className="py-2 pr-3" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{e.statusDate}</td>
                  <td className="py-2">
                    <div className="flex gap-2">
                      <button onClick={() => edit(e)} className="text-xs font-medium" style={{ color: C.blue }}>Ubah</button>
                      <button onClick={() => remove(e.id)} className="text-xs font-medium" style={{ color: C.red }}>Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Payroll tab
// ---------------------------------------------------------------------------
function Payroll({ payroll, setPayroll, employees }) {
  const addRow = () => {
    setPayroll([
      { id: uid(), name: "", branch: BRANCHES[0], division: DIVISIONS[0], gajiPokok: 0, overtimeJam: 0, rateLembur: 0, pph: 0, bpjs: 0 },
      ...payroll,
    ]);
  };
  const update = (id, patch) => setPayroll(payroll.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const remove = (id) => setPayroll(payroll.filter((r) => r.id !== id));

  const calc = (r) => {
    const overtimePay = (Number(r.overtimeJam) || 0) * (Number(r.rateLembur) || 0);
    const gross = (Number(r.gajiPokok) || 0) + overtimePay;
    const pphAmount = gross * ((Number(r.pph) || 0) / 100);
    const bpjsAmount = gross * ((Number(r.bpjs) || 0) / 100);
    const net = gross - pphAmount - bpjsAmount;
    return { overtimePay, gross, pphAmount, bpjsAmount, net };
  };

  const totals = payroll.reduce((acc, r) => {
    const c = calc(r);
    acc.gross += c.gross; acc.pph += c.pphAmount; acc.bpjs += c.bpjsAmount; acc.net += c.net;
    return acc;
  }, { gross: 0, pph: 0, bpjs: 0, net: 0 });

  const handleImport = (rows) => {
    const clean = rows.map((r) => ({
      id: uid(),
      name: r.name || r.Nama || "",
      branch: r.branch || r.Cabang || BRANCHES[0],
      division: r.division || r.Divisi || DIVISIONS[0],
      gajiPokok: Number(r.gajiPokok ?? r["Gaji pokok"] ?? 0),
      overtimeJam: Number(r.overtimeJam ?? r["Jam lembur"] ?? 0),
      rateLembur: Number(r.rateLembur ?? r["Rate lembur/jam"] ?? 0),
      pph: Number(r.pph ?? r["PPh (%)"] ?? 0),
      bpjs: Number(r.bpjs ?? r["BPJS (%)"] ?? 0),
    })).filter((r) => r.name.trim());
    setPayroll([...clean, ...payroll]);
  };

  return (
    <div className="flex flex-col gap-4">
      <ExportImportBar data={payroll} onImport={handleImport} filename="data-payroll" sheetName="Payroll" />
      <div className="flex items-center justify-between">
        <div className="text-sm" style={{ color: C.textMuted }}>
          Isi data master (nama, cabang, divisi, gaji pokok, lembur, % PPh, % BPJS) — perhitungan gaji bersih otomatis.
        </div>
        <button onClick={addRow} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-white" style={{ background: C.ink }}>
          <Plus size={15} /> Tambah baris
        </button>
      </div>

      <Card className="p-3 overflow-x-auto">
        <table className="w-full text-sm min-w-[1100px]">
          <thead>
            <tr className="text-left" style={{ color: C.textMuted }}>
              <th className="py-1.5 px-2">Nama</th>
              <th className="py-1.5 px-2">Cabang</th>
              <th className="py-1.5 px-2">Divisi</th>
              <th className="py-1.5 px-2">Gaji pokok</th>
              <th className="py-1.5 px-2">Jam lembur</th>
              <th className="py-1.5 px-2">Rate lembur/jam</th>
              <th className="py-1.5 px-2">PPh (%)</th>
              <th className="py-1.5 px-2">BPJS (%)</th>
              <th className="py-1.5 px-2">Gaji kotor</th>
              <th className="py-1.5 px-2">Potongan</th>
              <th className="py-1.5 px-2">Gaji bersih</th>
              <th className="py-1.5 px-2"></th>
            </tr>
          </thead>
          <tbody>
            {payroll.map((r) => {
              const c = calc(r);
              return (
                <tr key={r.id} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td className="py-1.5 px-2">
                    <input list="emp-list" className={inputCls} style={{ ...inputStyle, width: 140 }} value={r.name} onChange={(e) => update(r.id, { name: e.target.value })} />
                  </td>
                  <td className="py-1.5 px-2">
                    <select className={inputCls} style={inputStyle} value={r.branch} onChange={(e) => update(r.id, { branch: e.target.value })}>
                      {BRANCHES.map((b) => <option key={b}>{b}</option>)}
                    </select>
                  </td>
                  <td className="py-1.5 px-2">
                    <select className={inputCls} style={inputStyle} value={r.division} onChange={(e) => update(r.id, { division: e.target.value })}>
                      {DIVISIONS.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </td>
                  <td className="py-1.5 px-2"><input type="number" className={inputCls} style={{ ...inputStyle, width: 110 }} value={r.gajiPokok} onChange={(e) => update(r.id, { gajiPokok: e.target.value })} /></td>
                  <td className="py-1.5 px-2"><input type="number" className={inputCls} style={{ ...inputStyle, width: 80 }} value={r.overtimeJam} onChange={(e) => update(r.id, { overtimeJam: e.target.value })} /></td>
                  <td className="py-1.5 px-2"><input type="number" className={inputCls} style={{ ...inputStyle, width: 90 }} value={r.rateLembur} onChange={(e) => update(r.id, { rateLembur: e.target.value })} /></td>
                  <td className="py-1.5 px-2"><input type="number" className={inputCls} style={{ ...inputStyle, width: 70 }} value={r.pph} onChange={(e) => update(r.id, { pph: e.target.value })} /></td>
                  <td className="py-1.5 px-2"><input type="number" className={inputCls} style={{ ...inputStyle, width: 70 }} value={r.bpjs} onChange={(e) => update(r.id, { bpjs: e.target.value })} /></td>
                  <td className="py-1.5 px-2 font-medium" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{rupiah(c.gross)}</td>
                  <td className="py-1.5 px-2" style={{ color: C.red, fontFamily: "'IBM Plex Mono', monospace" }}>-{rupiah(c.pphAmount + c.bpjsAmount)}</td>
                  <td className="py-1.5 px-2 font-semibold" style={{ color: C.teal, fontFamily: "'IBM Plex Mono', monospace" }}>{rupiah(c.net)}</td>
                  <td className="py-1.5 px-2"><button onClick={() => remove(r.id)}><Trash2 size={15} color={C.red} /></button></td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr style={{ borderTop: `2px solid ${C.border}` }} className="font-semibold">
              <td className="py-2 px-2" colSpan={8}>Total</td>
              <td className="py-2 px-2" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{rupiah(totals.gross)}</td>
              <td className="py-2 px-2" style={{ color: C.red, fontFamily: "'IBM Plex Mono', monospace" }}>-{rupiah(totals.pph + totals.bpjs)}</td>
              <td className="py-2 px-2" style={{ color: C.teal, fontFamily: "'IBM Plex Mono', monospace" }}>{rupiah(totals.net)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
        <datalist id="emp-list">
          {employees.map((e) => <option key={e.id} value={e.name} />)}
        </datalist>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// KPI tab
// ---------------------------------------------------------------------------
function KPI({ kpi, setKpi, employees }) {
  const names = useMemo(() => {
    const s = new Set(employees.map((e) => e.name));
    kpi.forEach((k) => s.add(k.employee));
    return [...s].filter(Boolean);
  }, [employees, kpi]);

  const [selected, setSelected] = useState(names[0] || "");
  useEffect(() => { if (!selected && names[0]) setSelected(names[0]); }, [names, selected]);

  const rows = kpi.filter((k) => k.employee === selected);

  const addRow = () => {
    if (!selected) return;
    setKpi([{ id: uid(), employee: selected, criteria: "", bobot: 10, target: 100, aktual: 0 }, ...kpi]);
  };
  const update = (id, patch) => setKpi(kpi.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const remove = (id) => setKpi(kpi.filter((r) => r.id !== id));

  const score = (r) => {
    const t = Number(r.target) || 1;
    const a = Number(r.aktual) || 0;
    const pct = Math.min(a / t, 1.2); // izinkan sedikit di atas target
    return pct * (Number(r.bobot) || 0);
  };
  const totalBobot = rows.reduce((s, r) => s + (Number(r.bobot) || 0), 0);
  const totalScore = rows.reduce((s, r) => s + score(r), 0);

  const handleImport = (importRows) => {
    const clean = importRows.map((r) => ({
      id: uid(),
      employee: r.employee || r.Karyawan || selected || "",
      criteria: r.criteria || r.Kriteria || "",
      bobot: Number(r.bobot ?? r["Bobot (%)"] ?? 0),
      target: Number(r.target ?? r.Target ?? 100),
      aktual: Number(r.aktual ?? r.Aktual ?? 0),
    })).filter((r) => r.employee.trim() && r.criteria.trim());
    setKpi([...clean, ...kpi]);
  };

  return (
    <div className="flex flex-col gap-4">
      <ExportImportBar data={kpi} onImport={handleImport} filename="data-kpi" sheetName="KPI" />
      <Card className="p-4 flex flex-wrap items-end gap-4">
        <Field label="Pilih karyawan">
          <select className={inputCls} style={inputStyle} value={selected} onChange={(e) => setSelected(e.target.value)}>
            {names.length === 0 && <option value="">Belum ada karyawan</option>}
            {names.map((n) => <option key={n}>{n}</option>)}
          </select>
        </Field>
        <button onClick={addRow} disabled={!selected} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-white disabled:opacity-40" style={{ background: C.ink }}>
          <Plus size={15} /> Tambah poin KPI
        </button>
        <div className="ml-auto text-right">
          <div className="text-xs" style={{ color: C.textMuted }}>Total skor KPI (bobot {totalBobot}%)</div>
          <div className="text-2xl font-bold" style={{ color: totalScore >= totalBobot * 0.8 ? C.teal : C.red, fontFamily: "'IBM Plex Mono', monospace" }}>
            {totalScore.toFixed(1)}
          </div>
        </div>
      </Card>

      <Card className="p-3 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left" style={{ color: C.textMuted }}>
              <th className="py-1.5 px-2">Kriteria KPI</th>
              <th className="py-1.5 px-2">Bobot (%)</th>
              <th className="py-1.5 px-2">Target</th>
              <th className="py-1.5 px-2">Aktual</th>
              <th className="py-1.5 px-2">Skor</th>
              <th className="py-1.5 px-2"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} style={{ borderTop: `1px solid ${C.border}` }}>
                <td className="py-1.5 px-2"><input className={inputCls} style={{ ...inputStyle, width: 260 }} value={r.criteria} onChange={(e) => update(r.id, { criteria: e.target.value })} placeholder="mis. Target penjualan bulanan" /></td>
                <td className="py-1.5 px-2"><input type="number" className={inputCls} style={{ ...inputStyle, width: 80 }} value={r.bobot} onChange={(e) => update(r.id, { bobot: e.target.value })} /></td>
                <td className="py-1.5 px-2"><input type="number" className={inputCls} style={{ ...inputStyle, width: 90 }} value={r.target} onChange={(e) => update(r.id, { target: e.target.value })} /></td>
                <td className="py-1.5 px-2"><input type="number" className={inputCls} style={{ ...inputStyle, width: 90 }} value={r.aktual} onChange={(e) => update(r.id, { aktual: e.target.value })} /></td>
                <td className="py-1.5 px-2 font-semibold" style={{ color: C.teal, fontFamily: "'IBM Plex Mono', monospace" }}>{score(r).toFixed(1)}</td>
                <td className="py-1.5 px-2"><button onClick={() => remove(r.id)}><Trash2 size={15} color={C.red} /></button></td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={6} className="py-6 text-center" style={{ color: C.textMuted }}>Belum ada poin KPI untuk karyawan ini.</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Storage info banner
// ---------------------------------------------------------------------------
function StorageBanner() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="flex items-start gap-2 px-4 py-2.5 rounded-lg text-xs mb-4" style={{ background: "#EAF2EF", color: C.inkSoft, border: `1px solid ${C.teal}33` }}>
      <Cloud size={15} style={{ marginTop: 1, flexShrink: 0 }} />
      <span>
        Data disimpan otomatis di penyimpanan bawaan aplikasi ini (bukan Google Drive — lihat penjelasan di chat).
      </span>
      <button onClick={() => setOpen(false)} className="ml-auto"><X size={13} /></button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Root app
// ---------------------------------------------------------------------------
export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [employees, setEmployees] = useState(SEED_EMPLOYEES);
  const [payroll, setPayroll] = useState(SEED_PAYROLL);
  const [kpi, setKpi] = useState(SEED_KPI);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const [e, p, k] = await Promise.all([
        loadKey("hris-employees", SEED_EMPLOYEES),
        loadKey("hris-payroll", SEED_PAYROLL),
        loadKey("hris-kpi", SEED_KPI),
      ]);
      setEmployees(e); setPayroll(p); setKpi(k);
      setLoaded(true);
    })();
  }, []);

  useEffect(() => { if (loaded) saveKey("hris-employees", employees); }, [employees, loaded]);
  useEffect(() => { if (loaded) saveKey("hris-payroll", payroll); }, [payroll, loaded]);
  useEffect(() => { if (loaded) saveKey("hris-kpi", kpi); }, [kpi, loaded]);

  const NAV = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "employees", label: "Data Karyawan", icon: Users },
    { id: "payroll", label: "Payroll", icon: Wallet },
    { id: "kpi", label: "KPI", icon: ClipboardList },
  ];

  return (
    <div style={{ background: C.bg, minHeight: "100%", fontFamily: "'Inter', sans-serif", color: C.ink }} className="flex">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap');
        .brand { font-family: 'Space Grotesk', sans-serif; }
        select, input { font-family: 'Inter', sans-serif; }
        ::-webkit-scrollbar { height: 8px; width: 8px; }
        ::-webkit-scrollbar-thumb { background: #cfd5cf; border-radius: 4px; }
      `}</style>

      {/* Sidebar */}
      <div className="w-56 shrink-0 flex flex-col gap-1 p-4" style={{ background: C.ink, minHeight: "100vh" }}>
        <div className="brand text-white text-lg font-bold flex items-center gap-2 mb-6 px-1">
          <Building2 size={20} style={{ color: C.accent }} />
          Retail HRIS
        </div>
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = tab === n.id;
          return (
            <button
              key={n.id}
              onClick={() => setTab(n.id)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-left transition"
              style={{
                background: active ? C.accent : "transparent",
                color: active ? C.ink : "#C9D1DE",
              }}
            >
              <Icon size={16} /> {n.label}
            </button>
          );
        })}
        <div className="mt-auto text-[11px] px-1 pt-6" style={{ color: "#8592AC" }}>
          Data tersimpan otomatis per sesi pengguna.
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 p-6 overflow-x-hidden">
        <div className="brand text-2xl font-bold mb-1" style={{ color: C.ink }}>
          {NAV.find((n) => n.id === tab)?.label}
        </div>
        <div className="text-sm mb-4" style={{ color: C.textMuted }}>
          {tab === "dashboard" && "Ringkasan status karyawan di seluruh cabang."}
          {tab === "employees" && "Kelola data master karyawan dan status lifecycle-nya."}
          {tab === "payroll" && "Perhitungan gaji otomatis berdasarkan data master."}
          {tab === "kpi" && "Input dan pantau skor KPI per karyawan."}
        </div>
        <StorageBanner />

        {tab === "dashboard" && <Dashboard employees={employees} />}
        {tab === "employees" && <EmployeeData employees={employees} setEmployees={setEmployees} />}
        {tab === "payroll" && <Payroll payroll={payroll} setPayroll={setPayroll} employees={employees} />}
        {tab === "kpi" && <KPI kpi={kpi} setKpi={setKpi} employees={employees} />}
      </div>
    </div>
  );
}
