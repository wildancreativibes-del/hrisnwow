import React, { useRef, useState } from "react";
import { FileSpreadsheet, FileJson, Upload } from "lucide-react";
import { C } from "../lib/constants.js";
import { exportExcel, exportJson, readImportFile } from "../lib/exportImport.js";

export default function ExportImportBar({ data, onImport, filename, sheetName = "Data" }) {
  const fileRef = useRef(null);
  const [msg, setMsg] = useState("");

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readImportFile(
      file,
      (rows) => {
        onImport(rows);
        setMsg(`Berhasil impor ${rows.length} baris.`);
        setTimeout(() => setMsg(""), 4000);
      },
      (err) => {
        setMsg("Gagal membaca file: " + err.message);
        setTimeout(() => setMsg(""), 4000);
      }
    );
    e.target.value = "";
  };

  return (
    <div className="flex flex-wrap items-center gap-2 mb-1">
      <button
        onClick={() => exportExcel(data, filename, sheetName)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium"
        style={{ border: `1px solid ${C.border}`, color: C.inkSoft }}
      >
        <FileSpreadsheet size={13} /> Export Excel
      </button>
      <button
        onClick={() => exportJson(data, filename)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium"
        style={{ border: `1px solid ${C.border}`, color: C.inkSoft }}
      >
        <FileJson size={13} /> Export JSON
      </button>
      <button
        onClick={() => fileRef.current?.click()}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white"
        style={{ background: C.blue }}
      >
        <Upload size={13} /> Import data (.xlsx / .csv / .json)
      </button>
      <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv,.json" className="hidden" onChange={handleFile} />
      {msg && (
        <span className="text-xs" style={{ color: msg.startsWith("Gagal") ? C.red : C.teal }}>
          {msg}
        </span>
      )}
    </div>
  );
}
