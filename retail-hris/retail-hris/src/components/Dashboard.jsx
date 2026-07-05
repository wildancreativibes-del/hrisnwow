import React, { useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { RotateCcw } from "lucide-react";
import { C, STATUS_LIST, STATUS_COLOR, BRANCHES, inputCls, inputStyle } from "../lib/constants.js";
import { Card, Field, Badge } from "./ui.jsx";

export default function Dashboard({ employees }) {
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
      <Card className="p-4 flex flex-wrap items-end gap-4">
        <Field label="Cabang">
          <select className={inputCls} style={inputStyle} value={branch} onChange={(e) => setBranch(e.target.value)}>
            <option>Semua</option>
            {BRANCHES.map((b) => <option key={b}>{b}</option>)}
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
                  {pieData.map((d) => <Cell key={d.name} fill={STATUS_COLOR[d.name]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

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
