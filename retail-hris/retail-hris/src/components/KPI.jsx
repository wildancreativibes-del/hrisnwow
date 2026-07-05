import React, { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { C, uid, inputCls, inputStyle } from "../lib/constants.js";
import { Card, Field } from "./ui.jsx";
import ExportImportBar from "./ExportImportBar.jsx";

export default function KPI({ kpi, setKpi, employees }) {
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
    const pct = Math.min(a / t, 1.2);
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
