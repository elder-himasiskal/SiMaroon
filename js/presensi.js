function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

window.SiMaroonPresensi = {
  init(profile, user) {
    const tanggalInput = document.getElementById("tanggal");
    const statusSelect = document.getElementById("status");
    const buktiFile = document.getElementById("buktiFile");
    const buktiLabel = document.getElementById("buktiLabel");
    const buktiHint = document.getElementById("buktiHint");
    const form = document.getElementById("presensiForm");
    const alertEl = document.getElementById("presensiAlert");
    const submitBtn = document.getElementById("submitPresensiBtn");
    const refreshBtn = document.getElementById("refreshRiwayatBtn");

    document.getElementById("kelompok").value = profile.kelompok || "";
    document.getElementById("nama").value = profile.nama || "";
    tanggalInput.value = new Date().toISOString().split("T")[0];

    statusSelect.addEventListener("change", () => {
      if (statusSelect.value === "Hadir") {
        buktiLabel.textContent = "Upload Bukti Foto (JPG/PNG)";
        buktiFile.accept = "image/*";
        buktiHint.textContent = "Wajib foto kehadiran jika Hadir.";
      } else {
        buktiLabel.textContent = "Upload Surat Bukti (PDF)";
        buktiFile.accept = "application/pdf";
        buktiHint.textContent = "Wajib file PDF jika Sakit atau Izin.";
      }
      buktiFile.value = "";
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      window.SiMaroonTheme.hideAlert(alertEl);

      const file = buktiFile.files[0];
      if (!file) {
        window.SiMaroonTheme.showAlert(alertEl, "Silakan unggah file bukti terlebih dahulu.", "error");
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Mengirim ke Sheets & Supabase...";

      const payload = {
        kegiatan: document.getElementById("kegiatan").value.trim(),
        tanggal: tanggalInput.value,
        kelompok: document.getElementById("kelompok").value,
        nama: document.getElementById("nama").value,
        status: statusSelect.value,
        catatan: document.getElementById("catatan").value.trim()
      };

      let linkBukti = "";
      try {
        const base64 = await fileToBase64(file);
        const gasRes = await fetch(SIMAROON_CONFIG.GOOGLE_SCRIPT_URL, {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            fileName: file.name,
            mimeType: file.type,
            fileData: base64
          })
        });
        const gasJson = await gasRes.json().catch(() => ({}));
        if (gasJson && gasJson.fileUrl) linkBukti = gasJson.fileUrl;
      } catch (err) {
        console.warn("Mirror Sheets warning:", err);
      }

      const { error: sbErr } = await window.sb.from("presensi").insert({
        user_id: user.id,
        kegiatan: payload.kegiatan,
        tanggal: payload.tanggal,
        kelompok: payload.kelompok,
        nama: payload.nama,
        status: payload.status,
        link_bukti: linkBukti || null,
        catatan: payload.catatan || null
      });

      submitBtn.disabled = false;
      submitBtn.textContent = "Kirim Presensi";

      if (sbErr) {
        window.SiMaroonTheme.showAlert(alertEl, `Gagal simpan ke Supabase: ${sbErr.message}`, "error");
        return;
      }

      window.SiMaroonTheme.showAlert(alertEl, "Presensi tersimpan ke Supabase & di-mirror ke Google Sheets!", "success");
      form.reset();
      document.getElementById("kelompok").value = profile.kelompok || "";
      document.getElementById("nama").value = profile.nama || "";
      tanggalInput.value = new Date().toISOString().split("T")[0];
      await this.loadRiwayat(user.id);
    });

    refreshBtn?.addEventListener("click", () => this.loadRiwayat(user.id));
    this.loadRiwayat(user.id);
  },

  async loadRiwayat(userId) {
    const tbody = document.getElementById("riwayatTableBody");
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="5" class="center muted">Memuat data...</td></tr>`;

    const { data, error } = await window.sb
      .from("presensi")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      tbody.innerHTML = `<tr><td colspan="5" class="center muted">Gagal memuat: ${error.message}</td></tr>`;
      return;
    }

    if (!data || data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="center muted">Belum ada riwayat presensi.</td></tr>`;
      return;
    }

    tbody.innerHTML = data
      .map(
        (r) => `
        <tr>
          <td>${r.tanggal}</td>
          <td>${r.kegiatan}</td>
          <td>${r.status}</td>
          <td>${r.link_bukti ? `<a href="${r.link_bukti}" target="_blank">Lihat Bukti</a>` : "-"}</td>
          <td>${r.catatan || "-"}</td>
        </tr>`
      )
      .join("");
  }
};