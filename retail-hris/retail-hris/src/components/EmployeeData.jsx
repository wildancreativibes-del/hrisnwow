import React, { useState } from "react";
import { Plus } from "lucide-react";
import { C, STATUS_LIST, BRANCHES, DIVISIONS, uid, today, inputCls, inputStyle } from "../lib/constants.js";
import { Card, Field, Badge } from "./ui.jsx";
import ExportImportBar from "./ExportImportBar.jsx";

export default function EmployeeData({ employees, setEmployees }) {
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
  const remove = (id) => {
    setEmployees(employees.filter((e) => e.id !== id));
    if (editingId === id) { setForm(blank); setEditingId(null); }
  };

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
