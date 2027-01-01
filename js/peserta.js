(function () {
  // Data sementara untuk preview tampilan (nanti disambungkan ke Supabase)
  const mockAktivitas = [
    {
      id: "akt-1",
      judul: "Forum Komunal 1",
      tanggal: "2027-01-05",
      waktu: "08:00 - 11:00",
      status: "buka",
      deskripsi: "Pembukaan dan pemaparan materi awal Character Building 2026.",
      sudahPresensi: false
    },
    {
      id: "akt-2",
      judul: "FGD Kelompok",
      tanggal: "2027-01-12",
      waktu: "13:00 - 15:30",
      status: "tutup",
      deskripsi: "Diskusi studi kasus bersama pemandu kelompok.",
      sudahPresensi: true
    }
  ];

  const mockTugas = [
    {
      id: "tgs-1",
      judul: "Essay Refleksi Diri",
      deadline: "2027-01-08 23:59",
      tipe: "file_atau_link",
      statusTugas: "buka",
      statusKumpul: "menunggu",
      instruksi: "Tulis refleksi minimal 500 kata dalam format PDF."
    },
    {
      id: "tgs-2",
      judul: "Poster Kelompok",
      deadline: "2027-01-15 23:59",
      tipe: "link",
      statusTugas: "buka",
      statusKumpul: "belum",
      instruksi: "Kumpulkan link Google Drive poster resolusi tinggi."
    }
  ];

  const mockNilai = [
    { komponen: "Presensi Aktivitas", status: "Terpantau", nilai: "-", catatan: "Menunggu pembobotan" },
    { komponen: "Essay Refleksi Diri", status: "Menunggu Review", nilai: "-", catatan: "Belum dinilai" },
    { komponen: "Poster Kelompok", status: "Belum Mengumpulkan", nilai: "-", catatan: "-" }
  ];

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

  function renderAktivitas() {
    const wrap = document.getElementById("pesertaAktivitasList");
    if (!wrap) return;
    wrap.innerHTML = mockAktivitas.map((a) => `
      <div class="item-card">
        <span class="badge-status ${a.status === "buka" ? "badge-buka" : "badge-tutup"}">
          ${a.status === "buka" ? "DIBUKA" : "DITUTUP"}
        </span>
        <h4>${a.judul}</h4>
        <p class="muted" style="font-size:0.85rem;">${a.tanggal} • ${a.waktu}</p>
        <p style="font-size:0.9rem;">${a.deskripsi}</p>
        <button class="btn-sm ${a.status === "buka" ? "btn-primary" : "btn-secondary"}"
          data-open-akt="${a.id}" ${a.status !== "buka" ? "disabled" : ""}>
          ${a.sudahPresensi ? "Sudah Presensi" : (a.status === "buka" ? "Isi Presensi" : "Presensi Ditutup")}
        </button>
      </div>
    `).join("");

    wrap.querySelectorAll("[data-open-akt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = mockAktivitas.find((x) => x.id === btn.dataset.openAkt);
        if (!item) return;
        document.getElementById("presensiAktivitasId").value = item.id;
        document.getElementById("presensiAktivitasJudul").textContent = `Presensi: ${item.judul}`;
        document.getElementById("presensiAktivitasMeta").textContent = `${item.tanggal} • ${item.waktu}`;
        document.getElementById("formPresensiCard").classList.remove("hidden");
        document.getElementById("formPresensiCard").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function renderTugas() {
    const wrap = document.getElementById("pesertaTugasList");
    if (!wrap) return;
    wrap.innerHTML = mockTugas.map((t) => {
      let labelStatus = "Belum Kumpul";
      let cls = "badge-tutup";
      if (t.statusKumpul === "menunggu") { labelStatus = "Menunggu Review"; cls = "badge-menunggu"; }
      if (t.statusKumpul === "disetujui") { labelStatus = "Disetujui"; cls = "badge-disetujui"; }
      if (t.statusKumpul === "ditolak") { labelStatus = "Ditolak (Revisi)"; cls = "badge-ditolak"; }

      return `
        <div class="item-card">
          <span class="badge-status ${cls}">${labelStatus}</span>
          <h4>${t.judul}</h4>
          <p class="muted" style="font-size:0.85rem;">Deadline: ${t.deadline}</p>
          <p style="font-size:0.9rem;">${t.instruksi}</p>
          <button class="btn-sm btn-primary" data-open-tugas="${t.id}">
            ${t.statusKumpul === "belum" ? "Kumpulkan Tugas" : "Lihat / Ubah Pengumpulan"}
          </button>
        </div>
      `;
    }).join("");

    wrap.querySelectorAll("[data-open-tugas]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = mockTugas.find((x) => x.id === btn.dataset.openTugas);
        if (!item) return;
        document.getElementById("tugasIdInput").value = item.id;
        document.getElementById("tugasJudulForm").textContent = item.judul;
        document.getElementById("tugasMetaForm").textContent = `Deadline: ${item.deadline} • Format: ${item.tipe}`;
        document.getElementById("formTugasCard").classList.remove("hidden");
        document.getElementById("formTugasCard").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function renderNilai() {
    const tbody = document.getElementById("pesertaNilaiBody");
    if (!tbody) return;
    tbody.innerHTML = mockNilai.map((n) => `
      <tr>
        <td>${n.komponen}</td>
        <td>${n.status}</td>
        <td>${n.nilai}</td>
        <td>${n.catatan}</td>
      </tr>
    `).join("");
  }

  function mountDashboard(sessionData) {
    const { profile } = sessionData;
    if (profile.role === "admin") {
      window.location.href = "./admin.html";
      return;
    }

    document.getElementById("authSection")?.classList.add("hidden");
    document.getElementById("dashboardSection")?.classList.remove("hidden");
    document.getElementById("welcomeTitle").textContent = `Halo, ${profile.nama}!`;
    document.getElementById("welcomeSub").textContent = `Kelompok ${profile.kelompok} • NRP ${profile.nrp}`;

    window.SiMaroonAuth.renderChip();
    bindTabs();
    renderAktivitas();
    renderTugas();
    renderNilai();

    document.getElementById("tutupFormPresensiBtn")?.addEventListener("click", () => {
      document.getElementById("formPresensiCard").classList.add("hidden");
    });
    document.getElementById("tutupFormTugasBtn")?.addEventListener("click", () => {
      document.getElementById("formTugasCard").classList.add("hidden");
    });

    document.getElementById("presensiForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      window.SiMaroonTheme.showAlert(
        document.getElementById("presensiAlert"),
        "Preview: Presensi tersimpan sementara (belum terkirim ke Supabase).",
        "success"
      );
    });

    document.getElementById("tugasForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      window.SiMaroonTheme.showAlert(
        document.getElementById("tugasAlert"),
        "Preview: Pengumpulan tugas tersimpan sementara (belum terkirim ke Supabase).",
        "success"
      );
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    window.SiMaroonAuth.bindTopbar();
    window.SiMaroonAuth.initLoginPage(mountDashboard);

    const sessionData = await window.SiMaroonAuth.getSessionAndProfile();
    if (sessionData) mountDashboard(sessionData);
  });
})();