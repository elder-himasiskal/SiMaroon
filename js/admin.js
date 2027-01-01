window.SiMaroonAdmin = {
  async init() {
    window.SiMaroonTheme.init();
    window.SiMaroonAuth.bindTopbar();

    const sessionData = await window.SiMaroonAuth.getSessionAndProfile();
    if (!sessionData) {
      window.location.href = "./index.html";
      return;
    }

    if (sessionData.profile.role !== "admin") {
      document.getElementById("adminDenied")?.classList.remove("hidden");
      return;
    }

    window.SiMaroonAuth.renderChip();
    document.getElementById("adminContent")?.classList.remove("hidden");

    const refreshBtn = document.getElementById("refreshAdminBtn");
    refreshBtn?.addEventListener("click", () => this.loadAllPresensi());
    await this.loadAllPresensi();
  },

  async loadAllPresensi() {
    const tbody = document.getElementById("adminTableBody");
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="7" class="center muted">Memuat data...</td></tr>`;

    const { data, error } = await window.sb
      .from("presensi")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      tbody.innerHTML = `<tr><td colspan="7" class="center muted">Gagal memuat: ${error.message}</td></tr>`;
      return;
    }

    if (!data || data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="center muted">Belum ada presensi masuk.</td></tr>`;
      return;
    }

    tbody.innerHTML = data
      .map(
        (r) => `
        <tr>
          <td>${r.tanggal}</td>
          <td>${r.kegiatan}</td>
          <td>${r.kelompok}</td>
          <td>${r.nama}</td>
          <td>${r.status}</td>
          <td>${r.link_bukti ? `<a href="${r.link_bukti}" target="_blank">Lihat Bukti</a>` : "-"}</td>
          <td>${r.catatan || "-"}</td>
        </tr>`
      )
      .join("");
  }
};

document.addEventListener("DOMContentLoaded", () => {
  if (document.body.dataset.page === "admin") {
    window.SiMaroonAdmin.init();
  }
});