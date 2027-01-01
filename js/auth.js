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
    const loginForm = document.getElementById("loginForm");
    const authAlert = document.getElementById("authAlert");

    loginForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      window.SiMaroonTheme.hideAlert(authAlert);
      const btn = document.getElementById("loginSubmitBtn");
      btn.disabled = true;
      btn.textContent = "Memproses...";

      const rawInput = document.getElementById("loginNrp").value.trim();
      // Jika input tidak mengandung '@', otomatis anggap NRP -> @simaroon.local
      const email = rawInput.includes("@") ? rawInput : `${rawInput}@simaroon.local`;
      const password = document.getElementById("loginPassword").value;

      const { error } = await window.sb.auth.signInWithPassword({ email, password });
      btn.disabled = false;
      btn.textContent = "Masuk ke Dashboard";

      if (error) {
        window.SiMaroonTheme.showAlert(authAlert, `Login gagal: NRP/Email atau password salah.`, "error");
        return;
      }

      const sessionData = await this.getSessionAndProfile();
      onAuthenticated(sessionData);
    });
  }
};