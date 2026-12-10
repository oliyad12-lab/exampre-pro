// Replace these two values with your real Supabase Project URL and Anon/Publishable Key
const SUPABASE_URL = "https://lffwnrqucpirwdlyeerp.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_t6kC0QgJzgRBOdTuVhnvyw_k5KJ1hUg";
if (!window.supabase) {
  console.error("Supabase SDK failed to load. Check the CDN script tag.");
}

window.sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Shared utility helpers
window.ExamAuth = {
  async getSession() {
    const { data, error } = await window.sb.auth.getSession();
    if (error) return null;
    return data.session;
  },

  async getCurrentProfile() {
    const session = await this.getSession();
    if (!session) return null;

    const { data, error } = await window.sb
      .from("profiles")
      .select("*")
      .eq("id", session.user.id)
      .single();

    if (error) return null;
    return data;
  },

  async requireStudent() {
    const session = await this.getSession();
    if (!session) {
      window.location.href = "./login.html";
      return null;
    }
    return await this.getCurrentProfile();
  },

  async requireAdmin() {
    const profile = await this.requireStudent();
    if (!profile) return null;
    if (profile.role !== "admin") {
      alert("Access denied: Admin account required.");
      window.location.href = "./dashboard.html";
      return null;
    }
    return profile;
  },

  async logout() {
    await window.sb.auth.signOut();
    window.location.href = "./login.html";
  },

  formatDuration(totalSeconds) {
    const s = Math.max(0, Number(totalSeconds) || 0);
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}m ${String(secs).padStart(2, "0")}s`;
  },

  formatDate(isoString) {
    return new Date(isoString).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }
};