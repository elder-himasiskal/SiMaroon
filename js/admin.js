(function () {
  const TOTAL_KELOMPOK = 20;
  let profilesList = [];
  let aktivitasList = [];
  let presensiList = [];
  let tugasList = [];
  let pengumpulanList = [];
  let activeAccount = null;

  function showMsg(text, type = "success") {
    window.SiMaroonTheme.showAlert(document.getElementById("adminAlert"), text, type);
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

  function extractKelompokNumber(kelompokText) {
    const match = String(kelompokText || "").match(/\d+/);
    if (!match) return null;
    const num = Number(match[0]);
    return num >= 1 && num <= TOTAL_KELOMPOK ? num : null;
  }

  function buildPieSvg(doneCount, totalCount, doneLabel, pendingLabel) {
    const safeTotal = Math.max(totalCount, 0);
    const ratio = safeTotal > 0 ? Math.min(Math.max(doneCount / safeTotal, 0), 1) : 0;
    const pctDone = Math.round(ratio * 100);
    const pctPending = 100 - pctDone;

    const r = 42;
    const circumference = 2 * Math.PI * r;
    const doneDash = ratio * circumference;

    return `
      <div class="pie-box">
        <svg width="116" height="116" viewBox="0 0 116 116" aria-label="Diagram Lingkaran">
          <circle cx="58" cy="58" r="${r}" fill="none" stroke="#334155" stroke-width="18"></circle>
          <circle
            cx="58" cy="58" r="${r}" fill="none" stroke="#10b981" stroke-width="18"
            stroke-dasharray="${doneDash.toFixed(2)} ${circumference.toFixed(2)}"
            transform="rotate(-90 58 58)"
          ></circle>
          <text x="58" y="63" text-anchor="middle" fill="#f8fafc" font-size="18" font-weight="700">${pctDone}%</text>
        </svg>
        <div class="pie-legend">
          <span><i class="legend-dot" style="background:#10b981;"></i>${doneLabel}: ${doneCount} (${pctDone}%)</span>
          <span><i class="legend-dot" style="background:#334155;"></i>${pendingLabel}: ${Math.max(safeTotal - doneCount, 0)} (${pctPending}%)</span>
        </div>
      </div>
    `;
  }

  function buildGroupBarsHtml(countsByGroup) {
    const maxVal = Math.max(...countsByGroup, 1);
    const cols = countsByGroup.map((count, idx) => {
      const heightPct = Math.round((count / maxVal) * 100);
      return `
        <div class="bar-col" title="Kelompok ${idx + 1}: ${count}">
          <div class="bar-val">${count}</div>
          <div class="bar-fill" style="height:${count === 0 ? 4 : Math.max(heightPct, 10)}%;"></div>
          <div class="bar-lbl">K${idx + 1}</div>
        </div>
      `;
    }).join("");

    return `
      <div class="bar-box">
        <div style="font-size:0.85rem; font-weight:600; margin-bottom:6px;">Sebaran per Kelompok (1–20)</div>
        <div class="bar-grid-20">${cols}</div>
      </div>
    `;
  }

  function renderPresensiCharts() {
    const wrap = document.getElementById("presensiChartsContainer");
    if (!wrap) return;
    if (!aktivitasList.length) {
      wrap.innerHTML = `<p class="muted">Belum ada aktivitas untuk ditampilkan grafiknya.</p>`;
      return;
    }

    const peserta = profilesList.filter((p) => p.role !== "admin");
    const profMap = new Map(profilesList.map((p) => [p.id, p]));
    const totalPeserta = peserta.length;

    wrap.innerHTML = aktivitasList.map((akt) => {
      const records = presensiList.filter((r) => r.aktivitas_id === akt.id);
      const uniqueUsers = new Set(records.map((r) => r.user_id));
      const doneCount = uniqueUsers.size;
      const denom = Math.max(totalPeserta, doneCount);

      const groupCounts = Array(TOTAL_KELOMPOK).fill(0);
      uniqueUsers.forEach((uid) => {
        const grpNum = extractKelompokNumber(profMap.get(uid)?.kelompok);
        if (grpNum) groupCounts[grpNum - 1] += 1;
      });

      return `
        <div class="chart-block">
          <div class="chart-block-head">
            <div>
              <strong>${akt.judul}</strong>
              <span class="muted" style="margin-left:8px; font-size:0.85rem;">${akt.tanggal}${akt.waktu ? ` • ${akt.waktu}` : ""}</span>
            </div>
            <span class="badge-status ${akt.status === "buka" ? "badge-buka" : "badge-tutup"}">${akt.status.toUpperCase()}</span>
          </div>
          <div class="chart-pair">
            ${buildPieSvg(doneCount, denom, "Sudah Presensi", "Belum")}
            ${buildGroupBarsHtml(groupCounts)}
          </div>
        </div>
      `;
    }).join("");
  }

  function renderTugasCharts() {
    const wrap = document.getElementById("tugasChartsContainer");
    if (!wrap) return;
    if (!tugasList.length) {
      wrap.innerHTML = `<p class="muted">Belum ada tugas untuk ditampilkan grafiknya.</p>`;
      return;
    }

    const peserta = profilesList.filter((p) => p.role !== "admin");
    const profMap = new Map(profilesList.map((p) => [p.id, p]));
    const totalPeserta = peserta.length;

    wrap.innerHTML = tugasList.map((tgs) => {
      const subs = pengumpulanList.filter((s) => s.tugas_id === tgs.id);
      const uniqueUsers = new Set(subs.map((s) => s.user_id));
      const doneCount = uniqueUsers.size;
      const denom = Math.max(totalPeserta, doneCount);

      const groupCounts = Array(TOTAL_KELOMPOK).fill(0);
      uniqueUsers.forEach((uid) => {
        const grpNum = extractKelompokNumber(profMap.get(uid)?.kelompok);
        if (grpNum) groupCounts[grpNum - 1] += 1;
      });

      return `
        <div class="chart-block">
          <div class="chart-block-head">
            <div>
              <strong>${tgs.judul}</strong>
              <span class="muted" style="margin-left:8px; font-size:0.85rem;">
                Deadline: ${tgs.deadline ? new Date(tgs.deadline).toLocaleString("id-ID") : "-"}
              </span>
            </div>
            <span class="badge-status ${tgs.status === "buka" ? "badge-buka" : "badge-tutup"}">${tgs.status.toUpperCase()}</span>
          </div>
          <div class="chart-pair">
            ${buildPieSvg(doneCount, denom, "Sudah Dikerjakan", "Belum")}
            ${buildGroupBarsHtml(groupCounts)}
          </div>
        </div>
      `;
    }).join("");
  }

  async function loadAll() {
    const [profRes, aktRes, presRes, tgsRes, kumpRes] = await Promise.all([
      window.sb.from("profiles").select("*").order("nrp", { ascending: true }),
      window.sb.from("aktivitas").select("*").order("tanggal", { ascending: false }),
      window.sb.from("presensi").select("*").order("created_at", { ascending: false }),
      window.sb.from("tugas").select("*").order("created_at", { ascending: false }),
      window.sb.from("pengumpulan_tugas").select("*").order("updated_at", { ascending: false })
    ]);

    profilesList = profRes.data || [];
    aktivitasList = aktRes.data || [];
    presensiList = presRes.data || [];
    tugasList = tgsRes.data || [];
    pengumpulanList = kumpRes.data || [];
  }

  function renderAkun() {
    const tbody = document.getElementById("adminAkunBody");
    if (!tbody) return;
    const peserta = profilesList.filter((p) => p.role !== "admin");
    if (!peserta.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="muted">Belum ada akun peserta.</td></tr>`;
      return;
    }

    tbody.innerHTML = peserta.map((p) => `
      <tr>
        <td>${p.nrp || "-"}</td>
        <td>${p.nama || "-"}</td>
        <td>${p.kelompok || "-"}</td>
        <td>${p.email || `${p.nrp}@simaroon.local`}</td>
        <td>
          <button class="btn-sm btn-secondary" data-setting-id="${p.id}">Setting Account</button>
        </td>
      </tr>
    `).join("");

    tbody.querySelectorAll("[data-setting-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const akun = peserta.find((x) => x.id === btn.dataset.settingId);
        if (!akun) return;
        activeAccount = akun;
        document.getElementById("editAccountId").value = akun.id;
        document.getElementById("editAccountNrp").value = akun.nrp || "";
        document.getElementById("editAccountNama").value = akun.nama || "";
        document.getElementById("editAccountKelompok").value = akun.kelompok || "";
        document.getElementById("settingAccountTitle").textContent = `Setting Account — ${akun.nama || akun.nrp}`;
        document.getElementById("settingAccountCard").classList.remove("hidden");
      });
    });
  }

  function renderAktivitas() {
    const tbody = document.getElementById("adminAktivitasBody");
    const filter = document.getElementById("filterAktivitasPresensi");
    if (tbody) {
      tbody.innerHTML = aktivitasList.length ? aktivitasList.map((a) => `
        <tr>
          <td>${a.judul}</td>
          <td>${a.tanggal}</td>
          <td>${a.waktu || "-"}</td>
          <td><span class="badge-status ${a.status === "buka" ? "badge-buka" : "badge-tutup"}">${a.status.toUpperCase()}</span></td>
          <td>
            <button class="btn-sm btn-secondary" data-toggle-akt="${a.id}">${a.status === "buka" ? "Tutup" : "Buka"}</button>
            <button class="btn-sm btn-no" data-delete-akt="${a.id}">Hapus</button>
          </td>
        </tr>
      `).join("") : `<tr><td colspan="5" class="muted">Belum ada aktivitas.</td></tr>`;

      tbody.querySelectorAll("[data-toggle-akt]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const item = aktivitasList.find((x) => x.id === btn.dataset.toggleAkt);
          if (!item) return;
          const next = item.status === "buka" ? "tutup" : "buka";
          const { error } = await window.sb.from("aktivitas").update({ status: next }).eq("id", item.id);
          if (error) return showMsg(error.message, "error");
          await loadAll();
          renderAktivitas();
          renderPresensiCharts();
          showMsg(`Status "${item.judul}" diubah ke ${next.toUpperCase()}.`);
        });
      });

      tbody.querySelectorAll("[data-delete-akt]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const item = aktivitasList.find((x) => x.id === btn.dataset.deleteAkt);
          if (!item) return;

          const yakin = confirm(
            `Hapus aktivitas "${item.judul}" (${item.tanggal})? Data presensi yang terhubung ke aktivitas ini juga akan ikut dihapus.`
          );
          if (!yakin) return;

          btn.disabled = true;

          const { error: presErr } = await window.sb
            .from("presensi")
            .delete()
            .eq("aktivitas_id", item.id);

          if (presErr) {
            btn.disabled = false;
            return showMsg(`Gagal hapus presensi terkait: ${presErr.message}`, "error");
          }

          const { error: aktErr } = await window.sb
            .from("aktivitas")
            .delete()
            .eq("id", item.id);

          if (aktErr) {
            btn.disabled = false;
            return showMsg(`Gagal hapus aktivitas: ${aktErr.message}`, "error");
          }

          const prevFilter = filter?.value || "semua";
          await loadAll();
          renderAktivitas();
          renderPresensiCharts();

          const nextFilter = prevFilter === item.id ? "semua" : prevFilter;
          if (filter) filter.value = nextFilter;
          renderPresensi(nextFilter);

          showMsg(`Aktivitas "${item.judul}" berhasil dihapus.`);
        });
      });
    }

    if (filter) {
      const prev = filter.value || "semua";
      filter.innerHTML = `<option value="semua">Semua Aktivitas</option>` +
        aktivitasList.map((a) => `<option value="${a.id}">${a.judul}</option>`).join("");
      filter.value = aktivitasList.some((a) => a.id === prev) ? prev : "semua";
    }
  }

  function renderPresensi(filterId = "semua") {
    const tbody = document.getElementById("adminPresensiBody");
    if (!tbody) return;
    const profMap = new Map(profilesList.map((p) => [p.id, p]));
    const aktMap = new Map(aktivitasList.map((a) => [a.id, a]));
    const rows = filterId === "semua" ? presensiList : presensiList.filter((r) => r.aktivitas_id === filterId);

    tbody.innerHTML = rows.length ? rows.map((r) => {
      const p = profMap.get(r.user_id) || {};
      const a = aktMap.get(r.aktivitas_id) || {};
      return `
        <tr>
          <td>${p.nrp || "-"}</td>
          <td>${p.nama || "-"}</td>
          <td>${p.kelompok || "-"}</td>
          <td>${a.judul || r.kegiatan || "-"}</td>
          <td>${r.status || "-"}</td>
          <td>${r.link_bukti ? `<a href="${r.link_bukti}" target="_blank">Lihat</a>` : "-"}</td>
        </tr>
      `;
    }).join("") : `<tr><td colspan="6" class="muted">Belum ada data presensi.</td></tr>`;
  }

  function renderTugas() {
    const tbody = document.getElementById("adminTugasBody");
    if (!tbody) return;
    tbody.innerHTML = tugasList.length ? tugasList.map((t) => `
      <tr>
        <td>${t.judul}</td>
        <td>${t.deadline ? new Date(t.deadline).toLocaleString("id-ID") : "-"}</td>
        <td>${t.tipe_pengumpulan}</td>
        <td><span class="badge-status ${t.status === "buka" ? "badge-buka" : "badge-tutup"}">${t.status.toUpperCase()}</span></td>
        <td><button class="btn-sm btn-secondary" data-toggle-tgs="${t.id}">${t.status === "buka" ? "Tutup" : "Buka"}</button></td>
      </tr>
    `).join("") : `<tr><td colspan="5" class="muted">Belum ada tugas.</td></tr>`;

    tbody.querySelectorAll("[data-toggle-tgs]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const item = tugasList.find((x) => x.id === btn.dataset.toggleTgs);
        if (!item) return;
        const next = item.status === "buka" ? "tutup" : "buka";
        const { error } = await window.sb.from("tugas").update({ status: next }).eq("id", item.id);
        if (error) return showMsg(error.message, "error");
        await loadAll();
        renderTugas();
        renderTugasCharts();
      });
    });
  }

  function renderPengumpulan() {
    const tbody = document.getElementById("adminPengumpulanBody");
    if (!tbody) return;
    const profMap = new Map(profilesList.map((p) => [p.id, p]));
    const tgsMap = new Map(tugasList.map((t) => [t.id, t]));

    tbody.innerHTML = pengumpulanList.length ? pengumpulanList.map((s) => {
      const p = profMap.get(s.user_id) || {};
      const t = tgsMap.get(s.tugas_id) || {};
      return `
        <tr>
          <td>${p.nrp || "-"} — ${p.nama || "-"}</td>
          <td>${t.judul || "-"}</td>
          <td>${s.link_bukti ? `<a href="${s.link_bukti}" target="_blank">Buka Bukti</a>` : (s.catatan_peserta || "-")}</td>
          <td><span class="badge-status badge-${s.status}">${s.status.toUpperCase()}</span></td>
          <td>
            <button class="btn-sm btn-ok" data-approve="${s.id}">Setujui</button>
            <button class="btn-sm btn-no" data-reject="${s.id}">Tolak</button>
          </td>
        </tr>
      `;
    }).join("") : `<tr><td colspan="5" class="muted">Belum ada pengumpulan tugas.</td></tr>`;

    const updateStatus = async (id, status) => {
      const catatan = prompt(status === "disetujui" ? "Catatan persetujuan (opsional):" : "Alasan penolakan / revisi:") || null;
      const { error } = await window.sb.from("pengumpulan_tugas")
        .update({ status, catatan_admin: catatan, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) return showMsg(error.message, "error");
      await loadAll();
      renderPengumpulan();
      renderTugasCharts();
      renderRapor();
      showMsg(`Pengumpulan diperbarui menjadi ${status.toUpperCase()}.`);
    };

    tbody.querySelectorAll("[data-approve]").forEach((btn) => {
      btn.addEventListener("click", () => updateStatus(btn.dataset.approve, "disetujui"));
    });
    tbody.querySelectorAll("[data-reject]").forEach((btn) => {
      btn.addEventListener("click", () => updateStatus(btn.dataset.reject, "ditolak"));
    });
  }

  function renderRapor() {
    const tbody = document.getElementById("adminRaporBody");
    if (!tbody) return;
    const peserta = profilesList.filter((p) => p.role !== "admin");
    tbody.innerHTML = peserta.length ? peserta.map((p) => {
      const approved = pengumpulanList.filter((k) => k.user_id === p.id && k.status === "disetujui").length;
      return `
        <tr>
          <td>${p.nrp || "-"}</td>
          <td>${p.nama || "-"}</td>
          <td>${p.kelompok || "-"}</td>
          <td>${approved} / ${tugasList.length}</td>
          <td>-</td>
        </tr>
      `;
    }).join("") : `<tr><td colspan="5" class="muted">Belum ada peserta.</td></tr>`;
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
    await loadAll();
    renderAkun();
    renderAktivitas();
    renderPresensiCharts();
    renderPresensi();
    renderTugas();
    renderTugasCharts();
    renderPengumpulan();
    renderRapor();

    document.getElementById("filterAktivitasPresensi")?.addEventListener("change", (e) => {
      renderPresensi(e.target.value);
    });

    document.getElementById("tutupSettingAccountBtn")?.addEventListener("click", () => {
      document.getElementById("settingAccountCard").classList.add("hidden");
      activeAccount = null;
    });

    document.getElementById("formSettingAccount")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = document.getElementById("editAccountId").value;
      const nrp = document.getElementById("editAccountNrp").value.trim();
      const nama = document.getElementById("editAccountNama").value.trim();
      const kelompok = document.getElementById("editAccountKelompok").value.trim() || "-";

      const { error } = await window.sb.from("profiles")
        .update({ nrp, nama, kelompok, email: `${nrp}@simaroon.local` })
        .eq("id", id);
      if (error) return showMsg(error.message, "error");

      await loadAll();
      renderAkun();
      renderPresensiCharts();
      renderTugasCharts();
      renderRapor();
      showMsg(`Akun ${nrp} berhasil diperbarui.`);
    });

    document.getElementById("resetPasswordDefaultBtn")?.addEventListener("click", async () => {
      if (!activeAccount) return;
      const fnUrl = window.SIMAROON_CONFIG?.RESET_PASSWORD_FN_URL;
      if (!fnUrl) {
        return showMsg("RESET_PASSWORD_FN_URL belum diatur. Deploy Edge Function dulu untuk reset password Auth.", "error");
      }
      const res = await fetch(fnUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: activeAccount.id, nrp: activeAccount.nrp })
      });
      if (res.ok) showMsg(`Password ${activeAccount.nrp} direset ke default.`);
      else showMsg(`Gagal reset password ${activeAccount.nrp}.`, "error");
    });

    document.getElementById("formTambahAktivitas")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const { error } = await window.sb.from("aktivitas").insert({
        judul: document.getElementById("aktJudul").value.trim(),
        tanggal: document.getElementById("aktTanggal").value,
        waktu: document.getElementById("aktWaktu").value.