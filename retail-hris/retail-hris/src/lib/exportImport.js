import * as XLSX from "xlsx";

export function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportExcel(data, filename, sheetName = "Data") {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  downloadBlob(out, `${filename}.xlsx`, "application/octet-stream");
}

export function exportJson(data, filename) {
  downloadBlob(JSON.stringify(data, null, 2), `${filename}.json`, "application/json");
}

// Membaca file .xlsx/.csv/.json terpilih dan mengembalikan array of object
// lewat callback(rows). onError dipanggil jika parsing gagal.
export function readImportFile(file, onSuccess, onError) {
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
      onSuccess(rows);
    } catch (err) {
      onError(err);
    }
  };
  if (file.name.endsWith(".json")) reader.readAsText(file);
  else reader.readAsArrayBuffer(file);
}
