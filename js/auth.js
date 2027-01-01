window.SiMaroonAuth = {
  user: null,
  profile: null,

  async getSessionAndProfile() {
    const { data: { session } } = await window.sb.auth.getSession();
    if (!session || !session.user) {
      this.user = null;
      this.profile = null;
      return null;
    }

    this.user = session.user;
    const { data: profile } = await window.sb
      .from("profiles")
      .select("*")
      .eq("id", this.user.id)
      .single();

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
    const adminLink = document.getElementById("adminPageLink");

    if (!this.profile || !chip) return;
    chip.classList.remove("hidden");
    if (badge) badge.textContent = this.profile.role;
    if (nameEl) nameEl.textContent = this.profile.nama;
    if (adminLink) {
      if (this.profile.role === "admin") adminLink.classList.remove("hidden");
      else adminLink.classList.add("hidden");
    }
  },

  initLoginPage(onAuthenticated) {
    const tabLogin = document.getElementById("tabLogin");
    const tabRegister = document.getElementById("tabRegister");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const authAlert = document.getElementById("authAlert");
    const regKelompok = document.getElementById("regKelompok");
    const namaSuggestions = document.getElementById("namaSuggestions");

    if (regKelompok) {
      regKelompok.innerHTML = `<option value="">-- Pilih Kelompok --</option>`;
      Object.keys(KELOMPOK_DATA).forEach((k) => {
        const opt = document.createElement("option");
        opt.value = k;
        opt.textContent = k;
        regKelompok.appendChild(opt);
      });
      regKelompok.addEventListener("change", () => {
        const names = KELOMPOK_DATA[regKelompok.value] || [];
        namaSuggestions.innerHTML = "";
        names.forEach((n) => {
          const opt = document.createElement("option");
          opt.value = n;
          namaSuggestions.appendChild(opt);
        });
      });
    }

    tabLogin?.addEventListener("click", () => {
      tabLogin.classList.add("active");
      tabRegister.classList.remove("active");
      loginForm.classList.remove("hidden");
      registerForm.classList.add("hidden");
      window.SiMaroonTheme.hideAlert(authAlert);
    });

    tabRegister?.addEventListener("click", () => {
      tabRegister.classList.add("active");
      tabLogin.classList.remove("active");
      registerForm.classList.remove("hidden");
      loginForm.classList.add("hidden");
      window.SiMaroonTheme.hideAlert(authAlert);
    });

    registerForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      window.SiMaroonTheme.hideAlert(authAlert);
      const btn = document.getElementById("registerSubmitBtn");
      btn.disabled = true;
      btn.textContent = "Memproses...";

      const email = document.getElementById("regEmail").value.trim();
      const password = document.getElementById("regPassword").value;
      const nama = document.getElementById("regNama").value.trim();
      const nrp = document.getElementById("regNrp").value.trim();
      const kelompok = document.getElementById("regKelompok").value;

      const { data, error } = await window.sb.auth.signUp({ email, password });
      if (error) {
        window.SiMaroonTheme.showAlert(authAlert, `Gagal daftar: ${error.message}`, "error");
        btn.disabled = false;
        btn.textContent = "Buat Akun Peserta";
        return;
      }

      if (data.user) {
        const { error: profErr } = await window.sb.from("profiles").insert({
          id: data.user.id,
          email,
          nama,
          nrp,
          kelompok,
          role: "peserta"
        });
        if (profErr) {
          window.SiMaroonTheme.showAlert(authAlert, `Akun terbuat, gagal simpan profil: ${profErr.message}`, "error");
          btn.disabled = false;
          btn.textContent = "Buat Akun Peserta";
          return;
        }
      }

      btn.disabled = false;
      btn.textContent = "Buat Akun Peserta";
      window.SiMaroonTheme.showAlert(authAlert, "Akun berhasil dibuat! Silakan masuk.", "success");
      if (data.session) {
        const sessionData = await this.getSessionAndProfile();
        onAuthenticated(sessionData);
      }
    });

    loginForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      window.SiMaroonTheme.hideAlert(authAlert);
      const btn = document.getElementById("loginSubmitBtn");
      btn.disabled = true;
      btn.textContent = "Memproses...";

      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;

      const { error } = await window.sb.auth.signInWithPassword({ email, password });
      btn.disabled = false;
      btn.textContent = "Masuk ke Dashboard";

      if (error) {
        window.SiMaroonTheme.showAlert(authAlert, `Login gagal: ${error.message}`, "error");
        return;
      }

      const sessionData = await this.getSessionAndProfile();
      onAuthenticated(sessionData);
    });
  }
};