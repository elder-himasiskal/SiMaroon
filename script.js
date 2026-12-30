// ==================== KONFIGURASI GOOGLE SHEETS ====================
// Tempel URL Web App Google Apps Script kamu di bawah ini agar data otomatis
// masuk ke spreadsheet tujuan (1yUkPvpt4unOvEWETpItVY_vgW7WcKjersUkXD0ZNxN8).
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwpG0GXz0izoFq_4btlnwglTa3sg9ddndP8eJVI6m_Amfl8sDJUClZOi6s6IlvrKf4UEA/exec";

// ==================== DATA 20 KELOMPOK (SHEET: Kelompok Siskal25) ====================
const KELOMPOK_DATA = {
  "Tri Warako Utama": [
    "Adham Mouzaky",
    "Muhammad Amrulloh Al Mughni",
    "Aisyah Indah Purnama Sari",
    "Akmal Luvinizam Maulidan",
    "Hafizh Al Baihaqi",
    "I Ketut Darwin Pradnyana Putra",
    "Muhammad Athallah Abimanyu",
    "Muhammad Athallah Syafena",
    "Navisya Meyzaluna",
    "Violin Diva Azzahra Silvi",
  ],
  "Van Oord": [
    "Ahmad miftah farid",
    "Fazryl Tangguh Ardyansa",
    "Garyuu Raziq Muhammad",
    "MIFTAKHUL JANNAH",
    "Muhammad Ilham Fajri",
    "Neisha Avrilya Rashida",
    "Zaki Alifian Purnama",
    "Sylvester Matthias Brahmana",
    "Viona Azza Zahira Nuha",
    "Rival Hamdan Wildani",
  ],
  "PAL Indonesia": [
    "Arroyyan Lintang Kusywanaya Suwardi Tomo",
  ],
  "Orela": [],
  "Adiluhung": [],
  "Pax Ocean": [
    "Bintang Wahyu Dwi Saputra",
    "Bryan Matthew Alexander Pelawi",
    "Catherine Lucresha Dametia",
    "Fadhillah Putra Nurrokhman",
    "Fawwaz Nur Wahid Rafi",
    "Maulana Aji Firmansyah",
    "Muhammad Naufal Faiq Zafran",
    "Putu Natran Indra Nugraha",
    "Tangguh Christian Immanuel Efendi Siahaan",
    "Mohammad Ghazy Naufal",
  ],
  "Dumas": [
    "Danendra Ardiansyah",
    "Farrel Farhan Alghazaly",
    "Farrelino Arya Yudha Aditama",
    "Intan Miftahul Jannah",
    "Laras Kyla Dana",
    "Marchello Rafhadiva Sadmoko",
    "ahmad farrel candra kurniawan",
    "Rafi Al Fargani Malik",
    "Samuel Britana Tarigan",
    "zaki rafif athari",
  ],
  "Samudera": [
    "ALEXANDRA EDGINA PUTRI SOESANTO",
  ],
  "Batamec": [],
  "Palindo": [],
  "Vallianz": [
    "Abdullah Syiham Hanif",
    "Ahmad Abiyyu Rizqinaldo",
    "Aslan Djayawikarta",
    "Danial Afizful Rafli",
    "Fathir Aidi Alfauza",
    "Minanda Hidayatie Aulia Azka",
    "Muhammad Daffa Abdillah",
    "Muhammad Husein",
    "Raihan Ifti Artanti",
    "Resa Mudra Santana S.P",
  ],
  "McDermott": [
    "Adrian Firandi Purba",
    "Farid Aziz Mukramin",
    "Haura Nurafifah Ayu Az Zahirah",
    "Hilal Kananru Prathama",
    "Khalif Daffa Alkhairy",
    "M. Fikrie Ardiansyah",
    "Muhammad Iqbal Amirullah",
    "Naufal Satrya Fernanda Setiawan",
    "Nayla Syakirah Aeningtyas",
    "Rahmat Fauzi Aziz",
  ],
  "Kim Seah": [
    "Adistya Ilham Maulana",
  ],
  "Tesco": [],
  "Marcopolo": [],
  "Steadfast": [
    "Darren Regawa Elcristiandi",
    "Emirhaq Nabil Rihad",
    "Fahreza Zachary Erwanto",
    "Fandi Nu'man Musaffa",
    "Frederico Pratama Aditya Putra",
    "Hanif Attamimi",
    "Moh. Sultan Raffly Nasabet",
    "Muhammad Fakhrii Zain Daffaa",
    "Fahmi Reza Ardiansyah",
    "valisthian",
  ],
  "Citra": [
    "Ahnaf Fawazul Sadidan",
    "Fahri Fahrezi Alzami",
    "Franklin Hizkia Halawa",
    "Galant Marcello Gibrani",
    "Ghathfan Abid Prasetyo",
    "M. Faiz Fairus",
    "Muhammad Ayyub Abdillah",
    "Muhammad Rian Fawwaz",
    "Raisa Raya Ayesha",
    "Sechar dwi Helmiansyah",
  ],
  "Waruna": [
    "Aqil Kautsar Sodikin",
  ],
  "Damen": [],
  "Patria": [],
};

// ==================== KONFIGURASI PENYIMPANAN LOKAL ====================
const STORAGE_KEYS = {
  presensi: "simaroon_presensi_data_v2",
  profile: "simaroon_profile_data",
  theme: "simaroon_theme",
};

const DEFAULT_PROFILE = {
  name: "M. Akmal Nugraha",
  id: "Peserta Aktif",
};

let presensiList = loadJSON(STORAGE_KEYS.presensi, []);
let userProfile = loadJSON(STORAGE_KEYS.profile, DEFAULT_PROFILE);

// ==================== HELPER ====================
function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getTodayDate() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function getCurrentTime() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

// ==================== JAM LIVE ====================
function updateLiveClock() {
  const now = new Date();
  const options = {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  };
  const dateStr = now.toLocaleDateString("id-ID", options);
  const timeStr = now.toLocaleTimeString("id-ID", { hour12: false });
  document.getElementById("liveClock").textContent = `${dateStr} • ${timeStr} WIB`;
}
setInterval(updateLiveClock, 1000);
updateLiveClock();

// ==================== NAVIGASI HALAMAN & SIDEBAR ====================
function navigateTo(pageId) {
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === pageId);
  });
  const targetPage = document.getElementById(`page-${pageId}`);
  if (targetPage) targetPage.classList.add("active");
  closeSidebar();
}

document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => navigateTo(btn.dataset.page));
});

document.querySelectorAll("[data-goto]").forEach((btn) => {
  btn.addEventListener("click", () => navigateTo(btn.dataset.goto));
});

const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");

function openSidebar() {
  sidebar.classList.add("open");
  sidebarOverlay.classList.add("show");
}

function closeSidebar() {
  sidebar.classList.remove("open");
  sidebarOverlay.classList.remove("show");
}

document.getElementById("btnOpenSidebar").addEventListener("click", openSidebar);
document.getElementById("btnCloseSidebar").addEventListener("click", closeSidebar);
sidebarOverlay.addEventListener("click", closeSidebar);

// ==================== TEMA DARK / LIGHT ====================
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.getElementById("themeIcon").textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem(STORAGE_KEYS.theme, theme);
}

applyTheme(localStorage.getItem(STORAGE_KEYS.theme) || "light");

document.getElementById("btnThemeToggle").addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

// ==================== PROFIL ====================
function renderProfile() {
  document.getElementById("heroName").textContent = userProfile.name;
  document.getElementById("sidebarName").textContent = userProfile.name;
  document.getElementById("sidebarId").textContent = userProfile.id;
  document.getElementById("sidebarAvatar").textContent = getInitials(userProfile.name);
  document.getElementById("profileName").value = userProfile.name;
  document.getElementById("profileId").value = userProfile.id;
}

document.getElementById("profileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  userProfile = {
    name: document.getElementById("profileName").value.trim() || DEFAULT_PROFILE.name,
    id: document.getElementById("profileId").value.trim() || DEFAULT_PROFILE.id,
  };
  saveJSON(STORAGE_KEYS.profile, userProfile);
  renderProfile();
  showToast("Profil berhasil diperbarui!");
});

// ==================== DROPDOWN KELOMPOK & NAMA DINAMIS ====================
const inputKelompok = document.getElementById("inputKelompok");
const inputNama = document.getElementById("inputNama");

function populateKelompokDropdown() {
  Object.keys(KELOMPOK_DATA).forEach((kelompok) => {
    const opt = document.createElement("option");
    opt.value = kelompok;
    opt.textContent = kelompok;
    inputKelompok.appendChild(opt);
  });
}

inputKelompok.addEventListener("change", () => {
  const selected = inputKelompok.value;
  const members = KELOMPOK_DATA[selected] || [];
  inputNama.innerHTML = "";

  if (members.length === 0) {
    inputNama.disabled = true;
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "-- Data nama belum dimuat (lengkapi di KELOMPOK_DATA) --";
    inputNama.appendChild(opt);
    return;
  }

  inputNama.disabled = false;
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.disabled = true;
  placeholder.selected = true;
  placeholder.textContent = "-- Pilih Nama Peserta --";
  inputNama.appendChild(placeholder);

  members.forEach((nama) => {
    const opt = document.createElement("option");
    opt.value = nama;
    opt.textContent = nama;
    inputNama.appendChild(opt);
  });
});

// ==================== UPLOAD KONDISIONAL (HADIR = FOTO, IZIN/SAKIT = PDF) ====================
const uploadFotoGroup = document.getElementById("uploadFotoGroup");
const uploadSuratGroup = document.getElementById("uploadSuratGroup");
const inputFoto = document.getElementById("inputFoto");
const inputSurat = document.getElementById("inputSurat");
const fotoPreviewName = document.getElementById("fotoPreviewName");
const suratPreviewName = document.getElementById("suratPreviewName");

document.querySelectorAll('input[name="statusKehadiran"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    const status = radio.value;
    if (status === "Hadir") {
      uploadFotoGroup.style.display = "flex";
      inputFoto.required = true;
      uploadSuratGroup.style.display = "none";
      inputSurat.required = false;
      inputSurat.value = "";
      suratPreviewName.textContent = "";
    } else {
      uploadFotoGroup.style.display = "none";
      inputFoto.required = false;
      inputFoto.value = "";
      fotoPreviewName.textContent = "";
      uploadSuratGroup.style.display = "flex";
      inputSurat.required = true;
    }
  });
});

inputFoto.addEventListener("change", () => {
  fotoPreviewName.textContent = inputFoto.files[0] ? `Terpilih: ${inputFoto.files[0].name}` : "";
});

inputSurat.addEventListener("change", () => {
  suratPreviewName.textContent = inputSurat.files[0] ? `Terpilih: ${inputSurat.files[0].name}` : "";
});

// ==================== SUBMIT FORM PRESENSI ====================
const form = document.getElementById("presensiForm");
const inputTanggal = document.getElementById("inputTanggal");
const btnSubmit = document.getElementById("btnSubmitPresensi");
const syncBadge = document.getElementById("syncStatusBadge");

function setDefaultDate() {
  inputTanggal.value = getTodayDate();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const kegiatan = document.getElementById("inputKegiatan").value;
  const tanggal = inputTanggal.value;
  const kelompok = inputKelompok.value;
  const nama = inputNama.value;
  const statusRadio = document.querySelector('input[name="statusKehadiran"]:checked');
  const status = statusRadio ? statusRadio.value : "";
  const catatan = document.getElementById("inputCatatan").value.trim();

  let file = null;
  if (status === "Hadir") {
    file = inputFoto.files[0];
  } else {
    file = inputSurat.files[0];
  }

  const fileName = file ? file.name : "-";
  let fileBase64 = "";
  let fileMime = "";

  btnSubmit.disabled = true;
  btnSubmit.textContent = "⏳ Mengirim...";

  try {
    if (file) {
      fileBase64 = await fileToBase64(file);
      fileMime = file.type;
    }

    const entry = {
      id: String(Date.now()),
      timestamp: `${tanggal} ${getCurrentTime()}`,
      kegiatan,
      tanggal,
      kelompok,
      nama,
      status,
      bukti: fileName,
      catatan,
    };

    // Kirim ke Google Sheets jika URL Apps Script sudah diisi
    if (GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL.startsWith("https://")) {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...entry,
          fileBase64,
          fileMime,
          fileName,
        }),
      });
      syncBadge.textContent = "✅ Terkirim ke Google Sheets";
      showToast("Presensi terkirim ke Google Sheets! ✅");
    } else {
      syncBadge.textContent = "💾 Tersimpan Lokal (Pasang URL Script)";
      showToast("Presensi tersimpan lokal! Isi URL Apps Script untuk auto-sync ke Sheets.");
    }

    presensiList.push(entry);
    saveJSON(STORAGE_KEYS.presensi, presensiList);

    // Reset form
    form.reset();
    setDefaultDate();
    inputNama.innerHTML = '<option value="" disabled selected>-- Pilih Kelompok Terlebih Dahulu --</option>';
    inputNama.disabled = true;
    uploadFotoGroup.style.display = "none";
    uploadSuratGroup.style.display = "none";
    fotoPreviewName.textContent = "";
    suratPreviewName.textContent = "";

    renderAll();
  } catch (err) {
    console.error(err);
    showToast("Gagal mengirim presensi. Coba lagi.");
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.textContent = "📤 Kirim Presensi";
  }
});

// ==================== RENDER STATISTIK, BERANDA & TABEL ====================
function renderAll() {
  const total = presensiList.length;
  const hadir = presensiList.filter((i) => i.status === "Hadir").length;
  const izinSakit = presensiList.filter((i) => i.status === "Izin" || i.status === "Sakit").length;
  const persen = total > 0 ? Math.round((hadir / total) * 100) : 0;

  document.getElementById("statHadir").textContent = hadir;
  document.getElementById("statIzinSakit").textContent = izinSakit;
  document.getElementById("statTotal").textContent = total;
  document.getElementById("statPersen").textContent = `${persen}%`;

  const today = getTodayDate();
  const todayEntry = [...presensiList].reverse().find((i) => i.tanggal === today);
  const statusText = document.getElementById("todayStatusText");
  const statusTime = document.getElementById("todayStatusTime");

  if (todayEntry) {
    statusText.textContent = todayEntry.status;
    statusTime.textContent = `${todayEntry.kegiatan} • ${todayEntry.tanggal}`;
  } else {
    statusText.textContent = "Belum Presensi";
    statusTime.textContent = "Silakan isi form presensi";
  }

  const recentContainer = document.getElementById("recentPresensiList");
  const recent = [...presensiList].reverse().slice(0, 3);

  if (recent.length === 0) {
    recentContainer.innerHTML = `<div class="empty-state">Belum ada riwayat presensi.</div>`;
  } else {
    recentContainer.innerHTML = recent
      .map(
        (item) => `
      <div class="recent-item">
        <div>
          <strong>${escapeHTML(item.nama)} — ${escapeHTML(item.kegiatan)}</strong>
          <span>${item.tanggal} • ${escapeHTML(item.kelompok)}</span>
        </div>
        <span class="status-badge status-${item.status}">${item.status}</span>
      </div>`
      )
      .join("");
  }

  renderTable();
}

function renderTable() {
  const query = document.getElementById("searchInput").value.toLowerCase();
  const filterStatus = document.getElementById("filterStatus").value;

  const filtered = [...presensiList]
    .reverse()
    .filter((item) => {
      const matchStatus = filterStatus === "Semua" || item.status === filterStatus;
      const matchQuery =
        (item.nama || "").toLowerCase().includes(query) ||
        (item.kelompok || "").toLowerCase().includes(query) ||
        (item.kegiatan || "").toLowerCase().includes(query) ||
        (item.catatan || "").toLowerCase().includes(query);
      return matchStatus && matchQuery;
    });

  const tbody = document.getElementById("presensiTableBody");
  const emptyState = document.getElementById("emptyTableState");

  if (filtered.length === 0) {
    tbody.innerHTML = "";
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";
  tbody.innerHTML = filtered
    .map(
      (item) => `
    <tr>
      <td>${escapeHTML(item.tanggal)}</td>
      <td>${escapeHTML(item.kegiatan)}</td>
      <td>${escapeHTML(item.kelompok)}</td>
      <td><strong>${escapeHTML(item.nama)}</strong></td>
      <td><span class="status-badge status-${item.status}">${item.status}</span></td>
      <td>${escapeHTML(item.bukti || "-")}</td>
      <td>${escapeHTML(item.catatan || "-")}</td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="deletePresensi('${item.id}')">Hapus</button>
      </td>
    </tr>`
    )
    .join("");
}

document.getElementById("searchInput").addEventListener("input", renderTable);
document.getElementById("filterStatus").addEventListener("change", renderTable);

window.deletePresensi = function (id) {
  if (!confirm("Yakin ingin menghapus data ini dari riwayat lokal?")) return;
  presensiList = presensiList.filter((i) => i.id !== id);
  saveJSON(STORAGE_KEYS.presensi, presensiList);
  renderAll();
  showToast("Data dihapus dari riwayat lokal.");
};

// Export CSV
document.getElementById("btnExportCSV").addEventListener("click", () => {
  if (presensiList.length === 0) {
    showToast("Belum ada data untuk diekspor.");
    return;
  }

  const headers = ["Tanggal", "Kegiatan", "Kelompok", "Nama", "Status", "Bukti", "Catatan"];
  const rows = presensiList.map((i) => [
    i.tanggal,
    `"${(i.kegiatan || "").replace(/"/g, '""')}"`,
    `"${(i.kelompok || "").replace(/"/g, '""')}"`,
    `"${(i.nama || "").replace(/"/g, '""')}"`,
    i.status,
    `"${(i.bukti || "").replace(/"/g, '""')}"`,
    `"${(i.catatan || "").replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `presensi_simaroon_${getTodayDate()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("File CSV berhasil diunduh!");
});

// Reset semua data lokal
document.getElementById("btnResetAllData").addEventListener("click", () => {
  if (!confirm("Semua data presensi lokal akan dihapus permanen. Lanjutkan?")) return;
  presensiList = [];
  saveJSON(STORAGE_KEYS.presensi, presensiList);
  renderAll();
  showToast("Semua data lokal telah direset.");
});

// ==================== INISIALISASI ====================
setDefaultDate();
populateKelompokDropdown();
renderProfile();
renderAll();