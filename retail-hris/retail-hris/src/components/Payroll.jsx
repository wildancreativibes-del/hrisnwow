import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { C, BRANCHES, DIVISIONS, uid, rupiah, inputCls, inputStyle } from "../lib/constants.js";
import { Card } from "./ui.jsx";
import ExportImportBar from "./ExportImportBar.jsx";

export default function Payroll({ payroll, setPayroll, employees }) {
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
