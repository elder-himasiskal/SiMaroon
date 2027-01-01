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
          const yakin = confirm(`Hapus aktivitas "${item.judul}"? Data presensi terkait mungkin ikut terpengaruh.`);
          if (!yakin) return;

          const { error } = await window.sb.from("aktivitas").delete().eq("id", item.id);
          if (error) return showMsg(error.message, "error");

          const prevFilter = filter?.value;
          await loadAll();
          renderAktivitas();
          renderPresensiCharts();
          if (prevFilter === item.id && filter) {
            filter.value = "semua";
            renderPresensi("semua");
          } else {
            renderPresensi(filter?.value || "semua");
          }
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