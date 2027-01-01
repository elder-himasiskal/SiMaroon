(function () {
  let currentUser = null;
  let currentProfile = null;
  let aktivitasList = [];
  let presensiSaya = [];
  let tugasList = [];
  let pengumpulanSaya = [];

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

  async function loadAllData() {
    const [aktRes, presRes, tgsRes, kumpRes] = await Promise.all([
      window.sb.from("aktivitas").select("*").order("tanggal", { ascending: false }),
      window.sb.from("presensi").select("*").eq("user_id", currentUser.id),
      window.sb.from("tugas").select("*").order("created_at", { ascending: false }),
      window.sb.from("pengumpulan_tugas").select("*").eq("user_id", currentUser.id)
    ]);

    aktivitasList = aktRes.data || [];
    presensiSaya = presRes.data || [];
    tugasList = tgsRes.data || [];
    pengumpulanSaya = kumpRes.data || [];
  }

  function renderAktivitas() {
    const wrap = document.getElementById("pesertaAktivitasList");
    if (!wrap) return;
    if (!aktivitasList.length) {
      wrap.innerHTML = `<p class="muted">Belum ada aktivitas yang ditambahkan admin.</p>`;
      return;
    }

    const doneIds = new Set(presensiSaya.map((p) => p.aktivitas_id).filter(Boolean));
    wrap.innerHTML = aktivitasList.map((a) => {
      const sudah = doneIds.has(a.id);
      const buka = a.status === "buka";
      return `
        <div class="item-card">
          <span class="badge-status ${buka ? "badge-buka" : "badge-tutup"}">${buka ? "DIBUKA" : "DITUTUP"}</span>
          <h4>${a.judul}</h4>
          <p class="muted" style="font-size:0.85rem;">${a.tanggal}${a.waktu ? ` • ${a.waktu}` : ""}</p>
          <p style="font-size:0.9rem;">${a.deskripsi || "-"}</p>
          <button class="btn-sm ${buka && !sudah ? "btn-primary" : "btn-secondary"}"
            data-open-akt="${a.id}" ${!buka || sudah ? "disabled" : ""}>
            ${sudah ? "Sudah Presensi" : (buka ? "Isi Presensi" : "Ditutup")}
          </button>
        </div>
      `;
    }).join("");

    wrap.querySelectorAll("[data-open-akt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = aktivitasList.find((x) => x.id === btn.dataset.openAkt);
        if (!item) return;
        document.getElementById("presensiAktivitasId").value = item.id;
        document.getElementById("presensiAktivitasJudul").textContent = `Presensi: ${item.judul}`;
        document.getElementById("presensiAktivitasMeta").textContent = `${item.tanggal}${item.waktu ? ` • ${item.waktu}` : ""}`;
        document.getElementById("formPresensiCard").classList.remove("hidden");
      });
    });
  }

  function renderTugas() {
    const wrap = document.getElementById("pesertaTugasList");
    if (!wrap) return;
    if (!tugasList.length) {
      wrap.innerHTML = `<p class="muted">Belum ada tugas yang ditambahkan admin.</p>`;
      return;
    }

    const byTugas = new Map(pengumpulanSaya.map((k) => [k.tugas_id, k]));
    wrap.innerHTML = tugasList.map((t) => {
      const sub = byTugas.get(t.id);
      const status = sub?.status || "belum";
      const cls = status === "disetujui" ? "badge-disetujui"
        : status === "ditolak" ? "badge-ditolak"
        : status === "menunggu" ? "badge-menunggu" : "badge-tutup";
      const label = status === "belum" ? "Belum Kumpul" : status.toUpperCase();

      return `
        <div class="item-card">
          <span class="badge-status ${cls}">${label}</span>
          <h4>${t.judul}</h4>
          <p class="muted" style="font-size:0.85rem;">Deadline: ${t.deadline ? new Date(t.deadline).toLocaleString("id-ID") : "-"}</p>
          <p style="font-size:0.9rem;">${t.instruksi || t.deskripsi || "-"}</p>
          ${sub?.catatan_admin ? `<p class="muted" style="font-size:0.85rem;">Catatan admin: ${sub.catatan_admin}</p>` : ""}
          <button class="btn-sm btn-primary" data-open-tugas="${t.id}" ${t.status !== "buka" ? "disabled" : ""}>
            ${t.status !== "buka" ? "Ditutup" : (sub ? "Perbarui Pengumpulan" : "Kumpulkan Tugas")}
          </button>
        </div>
      `;
    }).join("");

    wrap.querySelectorAll("[data-open-tugas]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = tugasList.find((x) => x.id === btn.dataset.openTugas);
        if (!item) return;
        const existing = pengumpulanSaya.find((k) => k.tugas_id === item.id);
        document.getElementById("tugasIdInput").value = item.id;
        document.getElementById("tugasJudulForm").textContent = item.judul;
        document.getElementById("tugasMetaForm").textContent = `Format: ${item.tipe_pengumpulan}`;
        document.getElementById("tugasLink").value = existing?.link_bukti || "";
        document.getElementById("tugasCatatan").value = existing?.catatan_peserta || "";
        document.getElementById("groupLinkTugas").classList.toggle("hidden", item.tipe_pengumpulan === "teks");
        document.getElementById("formTugasCard").classList.remove("hidden");
      });
    });
  }

  function renderNilai() {
    const tbody = document.getElementById("pesertaNilaiBody");
    if (!tbody) return;
    if (!tugasList.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="muted">Belum ada data nilai.</td></tr>`;
      return;
    }
    const byTugas = new Map(pengumpulanSaya.map((k) => [k.tugas_id, k]));
    tbody.innerHTML = tugasList.map((t) => {
      const sub = byTugas.get(t.id);
      return `
        <tr>
          <td>${t.judul}</td>
          <td>${sub ? sub.status : "belum"}</td>
          <td>${sub?.nilai ?? "-"}</td>
          <td>${sub?.catatan_admin || "-"}</td>
        </tr>
      `;
    }).join("");
  }

  async function mountDashboard(sessionData) {
    const { user, profile } = sessionData;
    if (profile.role === "admin") {
      window.location.href = "./admin.html";
      return;
    }

    currentUser = user;
    currentProfile = profile;

    document.getElementById("authSection")?.classList.add("hidden");
    document.getElementById("dashboardSection")?.classList.remove("hidden");
    document.getElementById("welcomeTitle").textContent = `Halo, ${profile.nama}!`;
    document.getElementById("welcomeSub").textContent = `Kelompok ${profile.kelompok || "-"} • NRP ${profile.nrp || "-"}`;

    window.SiMaroonAuth.renderChip();
    bindTabs();
    await loadAllData();
    renderAktivitas();
    renderTugas();
    renderNilai();

    document.getElementById("tutupFormPresensiBtn")?.addEventListener("click", () => {
      document.getElementById("formPresensiCard").classList.add("hidden");
    });
    document.getElementById("tutupFormTugasBtn")?.addEventListener("click", () => {
      document.getElementById("formTugasCard").classList.add("hidden");
    });

    document.getElementById("presensiForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const alertEl = document.getElementById("presensiAlert");
      const btn = document.getElementById("submitPresensiBtn");
      btn.disabled = true;

      const aktivitasId = document.getElementById("presensiAktivitasId").value;
      const akt = aktivitasList.find((x) => x.id === aktivitasId);
      const status = document.getElementById("presensiStatus").value;
      const bukti = document.getElementById("presensiBukti").value.trim();
      const catatan = document.getElementById("presensiCatatan").value.trim();

      const { error } = await window.sb.from("presensi").insert({
        user_id: currentUser.id,
        aktivitas_id: aktivitasId,
        nama_kegiatan: akt?.judul || "",
        tanggal: akt?.tanggal || new Date().toISOString().slice(0, 10),
        status,
        bukti_url: bukti || null,
        catatan: catatan || null
      });

      btn.disabled = false;
      if (error) {
        window.SiMaroonTheme.showAlert(alertEl, `Gagal kirim presensi: ${error.message}`, "error");
        return;
      }

      if (window.SIMAROON_CONFIG?.GAS_WEB_APP_URL) {
        fetch(window.SIMAROON_CONFIG.GAS_WEB_APP_URL, {
          method: "POST",
          mode: "no-cors",
          body: JSON.stringify({
            type: "presensi",
            nrp: currentProfile.nrp,
            nama: currentProfile.nama,
            kelompok: currentProfile.kelompok,
            kegiatan: akt?.judul,
            tanggal: akt?.tanggal,
            status,
            bukti,
            catatan
          })
        }).catch(() => {});
      }

      window.SiMaroonTheme.showAlert(alertEl, "Presensi berhasil dikirim.", "success");
      e.target.reset();
      document.getElementById("formPresensiCard").classList.add("hidden");
      await loadAllData();
      renderAktivitas();
    });

    document.getElementById("tugasForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const alertEl = document.getElementById("tugasAlert");
      const btn = document.getElementById("submitTugasBtn");
      btn.disabled = true;

      const tugasId = document.getElementById("tugasIdInput").value;
      const linkBukti = document.getElementById("tugasLink").value.trim();
      const catatan = document.getElementById("tugasCatatan").value.trim();

      const { error } = await window.sb.from("pengumpulan_tugas").upsert({
        tugas_id: tugasId,
        user_id: currentUser.id,
        link_bukti: linkBukti || null,
        catatan_peserta: catatan || null,
        status: "menunggu",
        updated_at: new Date().toISOString()
      }, { onConflict: "tugas_id,user_id" });

      btn.disabled = false;
      if (error) {
        window.SiMaroonTheme.showAlert(alertEl, `Gagal kirim tugas: ${error.message}`, "error");
        return;
      }

      window.SiMaroonTheme.showAlert(alertEl, "Tugas berhasil dikumpulkan.", "success");
      document.getElementById("formTugasCard").classList.add("hidden");
      await loadAllData();
      renderTugas();
      renderNilai();
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    window.SiMaroonAuth.bindTopbar();
    window.SiMaroonAuth.initLoginPage(mountDashboard);

    const sessionData = await window.SiMaroonAuth.getSessionAndProfile();
    if (sessionData) mountDashboard(sessionData);
  });
})();