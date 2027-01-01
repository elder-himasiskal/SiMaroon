const SIMAROON_CONFIG = {
  SUPABASE_URL: "https://eirvyafnmpiofsxtfjwk.supabase.co",
  SUPABASE_KEY: "sb_publishable_O-kjcHM0h0yZrp3BJ-x1ZQ_HGWRniaV",
  GOOGLE_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbwpG0GXzOizoFq_4btlnwglTa3sg9ddndP8eJVI6m_Amf18sDJUClZOi6s6IlvrKf4UEA/exec"
};

window.sb = window.supabase.createClient(
  SIMAROON_CONFIG.SUPABASE_URL,
  SIMAROON_CONFIG.SUPABASE_KEY
);

window.SiMaroonTheme = {
  init() {
    const saved = localStorage.getItem("simaroon_theme") || "dark";
    document.documentElement.setAttribute("data-theme", saved);
    const btn = document.getElementById("themeToggle");
    if (btn) {
      btn.textContent = saved === "dark" ? "🌙" : "☀️";
      btn.addEventListener("click", () => {
        const curr = document.documentElement.getAttribute("data-theme");
        const next = curr === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("simaroon_theme", next);
        btn.textContent = next === "dark" ? "🌙" : "☀️";
      });
    }
  },
  showAlert(el, msg, type = "success") {
    if (!el) return;
    el.textContent = msg;
    el.className = `alert ${type}`;
    el.classList.remove("hidden");
  },
  hideAlert(el) {
    if (el) el.classList.add("hidden");
  }
};