window.SiMaroonAuth = {
  user: null,
  profile: null,

  async getSessionAndProfile() {
    const { data: { session }, error: sessionError } = await window.sb.auth.getSession();
    if (sessionError) {
      throw new Error(`Gagal cek sesi: ${sessionError.message}`);
    }
    if (!session || !session.user) {
      this.user = null;
      this.profile = null;
      return null;
    }

    this.user = session.user;
    const { data: profile, error: profileError } = await window.sb
      .from("profiles")
      .select("*")
      .eq("id", this.user.id)
      .maybeSingle();

    if (profileError) {
      throw new Error(`Gagal ambil profil: ${profileError.message}`);
    }

    this.profile = profile || {
      email: this.user.email,
      nama: this.user.email,
      nrp: "-",
      kelompok: "-",
      role: "peserta"
    };

    return { user: this.user, profile: this.profile };
  },

  bindTopbar() {
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        await window.sb.auth.signOut();
        window.location.href = "./index.html";
      });
    }
  },

  renderChip() {
    const chip = document.getElementById("userChip");
    const badge = document.getElementById("userRoleBadge");
    const nameEl = document.getElementById("userNameTop");

    if (!this.profile || !chip) return;
    chip.classList.remove("hidden");
    if (badge) badge.textContent = this.profile.role.toUpperCase();
    if (nameEl) nameEl.textContent = this.profile.nama;
  },

  initLoginPage(onPesertaAuthenticated) {
    const loginForm = document.getElementById("loginForm");
    const authAlert = document.getElementById("authAlert");

    loginForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      window.SiMaroonTheme.hideAlert(authAlert);

      const btn = document.getElementById("loginSubmitBtn");
      const rawInput = document.getElementById("loginNrp")?.value.trim() || "";
      const password = document.getElementById("loginPassword")?.value || "";

      if (!rawInput || !password) {
        window.SiMaroonTheme.showAlert(authAlert, "NRP/Email dan password wajib diisi.", "error");
        return;
      }

      if (btn) {
        btn.disabled = true;
        btn.textContent = "Memproses...";
      }

      const email = rawInput.includes("@") ? rawInput : `${rawInput}@simaroon.local`;

      try {
        const { error } = await window.sb.auth.signInWithPassword({ email, password });
        if (error) {
          window.SiMaroonTheme.showAlert(authAlert, "Login gagal: NRP/Email atau password salah.", "error");
          return;
        }

        const sessionData = await this.getSessionAndProfile();
        if (!sessionData) {
          window.SiMaroonTheme.showAlert(authAlert, "Sesi login tidak ditemukan. Coba muat ulang halaman.", "error");
          return;
        }

        // Redirect otomatis: Admin langsung ke admin.html
        if (sessionData.profile.role === "admin") {
          window.location.href = "./admin.html";
          return;
        }

        onPesertaAuthenticated(sessionData);
      } catch (err) {
        console.error("Login error:", err);
        window.SiMaroonTheme.showAlert(
          authAlert,
          err?.message || "Terjadi kendala saat login. Cek Console (F12).",
          "error"
        );
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = "Masuk ke Dashboard";
        }
      }
    });
  }
};