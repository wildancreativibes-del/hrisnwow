// ---------------------------------------------------------------------------
// Lapisan penyimpanan data.
//
// Versi saat ini memakai localStorage browser supaya proyek bisa langsung
// dijalankan tanpa server/database. Untuk penggunaan produksi sungguhan,
// ganti isi 3 fungsi di bawah ini agar memanggil REST API / database Anda
// (mis. fetch ke backend Node/Express + PostgreSQL, atau Supabase, dsb).
// Bentuk data yang dikirim/diterima (array of object) tidak perlu berubah,
// jadi komponen React lain tidak perlu disentuh saat migrasi.
// ---------------------------------------------------------------------------

export async function loadKey(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error("Gagal memuat data:", key, e);
  }
  return fallback;
}

export async function saveKey(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("Gagal menyimpan data:", key, e);
  }
}

// Contoh kerangka untuk migrasi ke backend sungguhan:
//
// export async function loadKey(key, fallback) {
//   const res = await fetch(`/api/${key}`);
//   if (!res.ok) return fallback;
//   return res.json();
// }
//
// export async function saveKey(key, value) {
//   await fetch(`/api/${key}`, {
//     method: "PUT",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(value),
//   });
// }
