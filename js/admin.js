(function () {
  // Data sementara untuk preview tampilan (nanti disambungkan ke Supabase)
  const mockPeserta = [
    { nrp: "5019261001", nama: "Contoh Peserta 1", kelompok: "Kelompok 1", email: "5019261001@simaroon.local" },
    { nrp: "5019261002", nama: "Contoh Peserta 2", kelompok: "Kelompok 2", email: "5019261002@simaroon.local" }
  ];

  const mockAktivitas = [
    { id: "akt-1", judul: "Forum Komunal 1", tanggal: "2027-01-05", waktu: "08:00 - 11:00", status: "buka" },
    { id: "akt-2", judul: "FGD Kelompok", tanggal: "2027-01-12", waktu: "13:00 - 15:30", status: "tutup" }
  ];

  const mockPresensi = [
    { nrp: "5019261001", nama: "Contoh Peserta 1", kelompok: "Kelompok 1", aktivitasId: "akt-1", aktivitas: "Forum Komunal 1", status: "Hadir", bukti: "#" },
    { nrp: "5019261002", nama: "Contoh Peserta 2", kelompok: "Kelompok 2", aktivitasId: "akt-1", aktivitas: "Forum Komunal 1", status: "Belum Presensi", bukti: "" }
  ];

  const mockTugas = [
    { id: "tgs-1", judul: "Essay Refleksi Diri", deadline: "2027-01-08 23:59", tipe: "file_atau_link", status: "buka" },
    { id: "tgs-2", judul: "Poster Kelompok", deadline: "2027-01-15 23:59", tipe: "link", status: "buka" }
  ];

  const mockPengumpulan = [
    { id: "sub-1", nrp: "5019261001", nama: "Contoh Peserta 1", tugas: "Essay Refleksi Diri", bukti: "https://drive.google.com", status: "menunggu" }
  ];

  function showMsg(text, type = "success") {
    const el = document.getElementById("adminAlert");
    window.SiMaroonTheme.showAlert(el, text, type);
  }

  function bindTabs() {
    const btns = document.querySelectorAll(".tab-btn");
    const panels = document.querySelectorAll(".tab-panel");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        btns.forEach((b) => b.classList.remove("active"));
        panels.forEach((p) => p.classList.add("hidden"));
        btn.classList.add("active");
        document.getElementById(btn.dataset.tab)?.classList.remove("hidden");
      });
    });
  }

  function renderAkun() {
    const tbody = document.getElementById("adminAkunBody");
    if (!tbody) return;
    tbody.innerHTML = mockPeserta.map((p) => `
      <tr>
        <td>${p.nrp}</td>
        <td>${p.nama}</td>
        <td>${p.kelompok}</td>
        <td>${p.email}</td>
        <td>
          <button class="btn-sm btn-secondary" data-reset-nrp="${p.nrp}">Reset Password Default</button>
        </td>
      </tr>
    `).join("");

    tbody.querySelectorAll("[data-reset-nrp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        showMsg(`Preview: Permintaan reset password default untuk NRP ${btn.dataset.resetNrp} (nanti dihubungkan ke Edge Function).`);
      });
    });
  }

  function renderAktivitas() {
    const tbody = document.getElementById("adminAktivitasBody");
    const filter = document.getElementById("filterAktivitasPresensi");
    if (tbody) {
      tbody.innerHTML = mockAktivitas.map((a) => `
        <tr>
          <td>${a.judul}</td>
          <td>${a.tanggal}</td>
          <td>${a.waktu || "-"}</td>
          <td><span class="badge-status ${a.status === "buka" ? "badge-buka" : "badge-tutup"}">${a.status.toUpperCase()}</span></td>
          <td>
            <button class="btn-sm btn-secondary" data-toggle-akt="${a.id}">
              ${a.status === "buka" ? "Tutup" : "Buka"}
            </button>
          </td>
        </tr>
      `).join("");

      tbody.querySelectorAll("[data-toggle-akt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = mockAktivitas.find((x) => x.id === btn.dataset.toggleAkt);
          if (!item) return;
          item.status = item.status === "buka" ? "tutup" : "buka";
          renderAktivitas();
          showMsg(`Status "${item.judul}" diubah menjadi ${item.status.toUpperCase()} (preview lokal).`);
        });
      });
    }

    if (filter) {
      filter.innerHTML = `<option value="semua">Semua Aktivitas</option>` +
        mockAktivitas.map((a) => `<option value="${a.id}">${a.judul}</option>`).join("");
    }
  }

  function renderPresensi(filterId = "semua") {
    const tbody = document.getElementById("adminPresensiBody");
    if (!tbody) return;
    const rows = filterId === "semua" ? mockPresensi : mockPresensi.filter((r) => r.aktivitasId === filterId);
    tbody.innerHTML = rows.map((r) => `
      <tr>
        <td>${r.nrp}</td>
        <td>${r.nama}</td>
        <td>${r.kelompok}</td>
        <td>${r.aktivitas}</td>
        <td>${r.status}</td>
        <td>${r.bukti ? `<a href="${r.bukti}" target="_blank">Lihat</a>` : "-"}</td>
      </tr>
    `).join("");
  }

  function renderTugas() {
    const tbody = document.getElementById("adminTugasBody");
    if (!tbody) return;
    tbody.innerHTML = mockTugas.map((t) => `
      <tr>
        <td>${t.judul}</td>
        <td>${t.deadline}</td>
        <td>${t.tipe}</td>
        <td><span class="badge-status ${t.status === "buka" ? "badge-buka" : "badge-tutup"}">${t.status.toUpperCase()}</span></td>
      </tr>
    `).join("");
  }

  function renderPengumpulan() {
    const tbody = document.getElementById("adminPengumpulanBody");
    if (!tbody) return;
    tbody.innerHTML = mockPengumpulan.map((s) => `
      <tr>
        <td>${s.nrp} — ${s.nama}</td>
        <td>${s.tugas}</td>
        <td><a href="${s.bukti}" target="_blank">Buka Bukti</a></td>
        <td><span class="badge-status badge-${s.status}">${s.status.toUpperCase()}</span></td>
        <td>
          <button class="btn-sm btn-ok" data-approve="${s.id}">Setujui</button>
          <button class="btn-sm btn-no" data-reject="${s.id}">Tolak</button>
        </td>
      </tr>
    `).join("");

    tbody.querySelectorAll("[data-approve]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = mockPengumpulan.find((x) => x.id === btn.dataset.approve);
        if (item) item.status = "disetujui";
        renderPengumpulan();
        showMsg(`Pengumpulan ${item?.nama} disetujui (preview lokal).`);
      });
    });

    tbody.querySelectorAll("[data-reject]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = mockPengumpulan.find((x) => x.id === btn.dataset.reject);
        if (item) item.status = "ditolak";
        renderPengumpulan();
        showMsg(`Pengumpulan ${item?.nama} ditolak (preview lokal).`, "error");
      });
    });
  }

  function renderRapor() {
    const tbody = document.getElementById("adminRaporBody");
    if (!tbody) return;
    tbody.innerHTML = mockPeserta.map((p) => `
      <tr>
        <td>${p.nrp}</td>
        <td>${p.nama}</td>
        <td>${p.kelompok}</td>
        <td>-</td>
        <td>-</td>
        <td>Belum dihitung</td>
      </tr>
    `).join("");
  }

  document.addEventListener("DOMContentLoaded", async () => {
    window.SiMaroonAuth.bindTopbar();
    const sessionData = await window.SiMaroonAuth.getSessionAndProfile();

    if (!sessionData || sessionData.profile.role !== "admin") {
      window.location.href = "./index.html";
      return;
    }

    window.SiMaroonAuth.renderChip();
    bindTabs();
    renderAkun();
    renderAktivitas();
    renderPresensi();
    renderTugas();
    renderPengumpulan();
    renderRapor();

    document.getElementById("filterAktivitasPresensi")?.addEventListener("change", (e) => {
      renderPresensi(e.target.value);
    });

    document.getElementById("formTambahAktivitas")?.addEventListener("submit", (e) => {
      e.preventDefault();
      mockAktivitas.unshift({
        id: `akt-${Date.now()}`,
        judul: document.getElementById("aktJudul").value.trim(),
        tanggal: document.getElementById("aktTanggal").value,
        waktu: document.getElementById("aktWaktu").value.trim(),
        status: document.getElementById("aktStatus").value
      });
      e.target.reset();
      renderAktivitas();
      showMsg("Aktivitas baru ditambahkan ke daftar preview.");
    });

    document.getElementById("formTambahTugas")?.addEventListener("submit", (e) => {
      e.preventDefault();
      mockTugas.unshift({
        id: `tgs-${Date.now()}`,
        judul: document.getElementById("tgsJudul").value.trim(),
        deadline: document.getElementById("tgsDeadline").value.replace("T", " "),
        tipe: document.getElementById("tgsTipe").value,
        status: "buka"
      });
      e.target.reset();
      renderTugas();
      showMsg("Tugas baru ditambahkan ke daftar preview.");
    });
  });
})();