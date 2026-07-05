import React, { useEffect, useState } from "react";
import { LayoutDashboard, Users, Wallet, ClipboardList, Building2 } from "lucide-react";
import { C } from "./lib/constants.js";
import { loadKey, saveKey } from "./lib/storage.js";
import { SEED_EMPLOYEES, SEED_PAYROLL, SEED_KPI } from "./lib/seedData.js";
import Dashboard from "./components/Dashboard.jsx";
import EmployeeData from "./components/EmployeeData.jsx";
import Payroll from "./components/Payroll.jsx";
import KPI from "./components/KPI.jsx";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "employees", label: "Data Karyawan", icon: Users },
  { id: "payroll", label: "Payroll", icon: Wallet },
  { id: "kpi", label: "KPI", icon: ClipboardList },
];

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

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.ink }} className="flex">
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
              style={{ background: active ? C.accent : "transparent", color: active ? C.ink : "#C9D1DE" }}
            >
              <Icon size={16} /> {n.label}
            </button>
          );
        })}
        <div className="mt-auto text-[11px] px-1 pt-6" style={{ color: "#8592AC" }}>
          Data tersimpan otomatis di browser ini (localStorage).
        </div>
      </div>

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

        {tab === "dashboard" && <Dashboard employees={employees} />}
        {tab === "employees" && <EmployeeData employees={employees} setEmployees={setEmployees} />}
        {tab === "payroll" && <Payroll payroll={payroll} setPayroll={setPayroll} employees={employees} />}
        {tab === "kpi" && <KPI kpi={kpi} setKpi={setKpi} employees={employees} />}
      </div>
    </div>
  );
}
