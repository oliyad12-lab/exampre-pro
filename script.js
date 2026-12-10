/* ==========================================================================
   ExamPrep Pro — Complete Exam Simulator Engine (Live Supabase Only)
   ========================================================================== */

const STORAGE_KEYS = {
  HISTORY: "examprep_pro_history_v1",
  MISTAKES: "examprep_pro_mistakes_v1",
  ACTIVE: "examprep_pro_active_v1",
  PREFS: "examprep_pro_prefs_v1"
};

const SUBJECT_META = {
  Biology:     { icon: "🧬", color: "#16a34a", desc: "Cell biology, genetics, ecology, physiology & evolution" },
  Mathematics: { icon: "📐", color: "#2563eb", desc: "Algebra, calculus, trigonometry, matrices & probability" },
  Physics:     { icon: "⚡", color: "#7c3aed", desc: "Mechanics, electricity, optics, waves & modern physics" },
  Chemistry:   { icon: "🧪", color: "#d97706", desc: "Atomic structure, stoichiometry, equilibrium & organics" }
};

const REFERENCE_DATA = {
  Physics: [
    ["Uniform Acceleration", "v = u + at  |  s = ut + ½at²  |  v² = u² + 2as"],
    ["Newton's Second Law", "F = ma  |  W = mg  (g ≈ 9.8 m/s²)"],
    ["Kinetic & Potential Energy", "KE = ½mv²  |  PE = mgh"],
    ["Ohm's Law & Power", "V = IR  |  P = IV = I²R = V²/R"],
    ["Parallel Resistors", "1/R_eq = 1/R₁ + 1/R₂ + ..."],
    ["Wave Speed", "v = fλ"],
    ["Mirror / Lens Equation", "1/f = 1/u + 1/v"],
    ["Universal Gravitation", "F = G(m₁m₂)/r²"],
    ["First Law of Thermodynamics", "ΔU = Q − W"],
    ["Photoelectric Effect", "KE_max = hf − φ"]
  ],
  Mathematics: [
    ["Quadratic Formula", "x = [−b ± √(b² − 4ac)] / 2a"],
    ["Arithmetic Sequence", "a_n = a₁ + (n − 1)d"],
    ["Slope of a Line", "m = (y₂ − y₁) / (x₂ − x₁)"],
    ["2×2 Determinant", "det = ad − bc"],
    ["Power Rule (Derivative)", "d/dx (xⁿ) = n·xⁿ⁻¹"],
    ["Power Rule (Integral)", "∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C"],
    ["Trig Values (30° / 60°)", "sin(30°) = cos(60°) = ½  |  sin(60°) = √3/2"],
    ["Logarithm Identity", "log_b(bˣ) = x  |  log(ab) = log a + log b"]
  ],
  Chemistry: [
    ["Moles & Molar Mass", "n = m / M  |  N = n · N_A (6.022 × 10²³)"],
    ["pH Formula", "pH = −log₁₀[H⁺]  |  pH + pOH = 14"],
    ["Ideal Gas Law", "PV = nRT  (R = 0.0821 L·atm/mol·K)"],
    ["Boyle's Law (Const. T)", "P₁V₁ = P₂V₂"],
    ["Alkanes / Alkenes / Alkynes", "C_nH_{2n+2}  |  C_nH_{2n}  |  C_nH_{2n−2}"],
    ["Electrochemistry Memory", "AN OX (Anode = Oxidation) | RED CAT (Cathode = Reduction)"]
  ],
  Biology: [
    ["Photosynthesis", "6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂"],
    ["Cellular Respiration", "C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP"],
    ["Monohybrid Heterozygote Cross", "Tt × Tt → Phenotypic 3:1 | Genotypic 1:2:1"],
    ["Central Dogma", "DNA → (Transcription) → mRNA → (Translation) → Protein"],
    ["Mitosis Sequence", "PMAT: Prophase → Metaphase → Anaphase → Telophase"]
  ]
};

/* ==================== APPLICATION STATE ==================== */
let questionBank = []; // Memory-only; never saved to website localStorage
let isSyncingBank = true;
let attemptHistory = [];
let mistakeBank = {};
let prefs = { theme: "light", font: "md", sound: true, studentName: "" };
let selectedMode = "strict";

let examState = null;
let timerInterval = null;
let qTimeInterval = null;
let audioCtx = null;
let currentNavFilter = "all";
let currentReviewFilter = "all";
let lastResultData = null;

// Calculator state
let calcExpr = "";
let calcLastAns = 0;
let calcDegMode = true;

/* ==================== SUPABASE QUESTION SYNC & ADMIN CONTROLS ==================== */
function normalizeSubject(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (s.startsWith("bio")) return "Biology";
  if (s.startsWith("math")) return "Mathematics";
  if (s.startsWith("phy")) return "Physics";
  if (s.startsWith("chem")) return "Chemistry";
  return raw ? String(raw).trim() : "Biology";
}

function rowToQuestion(row) {
  return {
    id: String(row.id),
    subject: normalizeSubject(row.subject),
    source: row.source || "New Curriculum",
    year: Number(row.year) || 2018,
    topic: row.topic || "General",
    difficulty: row.difficulty || "Medium",
    question: row.question || "",
    options: [
      row.option_a || "",
      row.option_b || "",
      row.option_c || "",
      row.option_d || ""
    ],
    answer: Number(row.answer_index) || 0,
    explanation: row.explanation || "",
    reference: row.reference || ""
  };
}

function questionToRow(q) {
  const letters = ["A", "B", "C", "D"];
  const rawAns = q.answer ?? q.answer_index ?? q.answer_letter ?? 0;
  let idx = 0;
  if (typeof rawAns === "string" && letters.includes(rawAns.trim().toUpperCase())) {
    idx = letters.indexOf(rawAns.trim().toUpperCase());
  } else if (Number.isFinite(Number(rawAns))) {
    idx = Number(rawAns);
  }

  const opts = Array.isArray(q.options)
    ? q.options
    : [q.option_a || "", q.option_b || "", q.option_c || "", q.option_d || ""];
  const subj = normalizeSubject(q.subject);
  const subjPrefix = subj.toLowerCase().slice(0, 4);

  return {
    id: String(q.id || `${subjPrefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`),
    subject: subj,
    source: q.source || "New Curriculum",
    year: Number(q.year) || 2018,
    topic: q.topic || "General",
    difficulty: q.difficulty || "Medium",
    question: q.question || "",
    option_a: opts[0] || "",
    option_b: opts[1] || "",
    option_c: opts[2] || "",
    option_d: opts[3] || "",
    answer_index: idx,
    answer_letter: letters[idx] || "A",
    answer_text: opts[idx] || "",
    explanation: q.explanation || "",
    reference: q.reference || ""
  };
}

async function syncQuestionsFromSupabase(showNotify = false) {
  if (!window.sb) {
    isSyncingBank = false;
    renderDashboard();
    return;
  }
  isSyncingBank = true;
  renderDashboard();

  try {
    let allRows = [];
    let from = 0;
    const batchSize = 1000;

    while (true) {
      const { data, error } = await window.sb
        .from("question")
        .select("*")
        .order("id", { ascending: true })
        .range(from, from + batchSize - 1);

      if (error) {
        console.error("Supabase question fetch error:", error.message);
        isSyncingBank = false;
        renderDashboard();
        showToast(`⚠️ Database error: ${error.message}`);
        return;
      }
      if (!data || data.length === 0) break;

      allRows = allRows.concat(data.map(rowToQuestion));
      if (data.length < batchSize) break;
      from += batchSize;
    }

    questionBank = allRows;
    isSyncingBank = false;
    renderDashboard();

    const bankModal = document.getElementById("bankModal");
    if (bankModal && !bankModal.classList.contains("hidden")) {
      renderBankCounts();
    }
    if (showNotify) {
      showToast(`✅ Loaded ${questionBank.length} Admin questions from database!`);
    }
  } catch (err) {
    console.error("Failed to sync questions:", err);
    isSyncingBank = false;
    renderDashboard();
  }
}

async function saveQuestionsToSupabase(questionsArray) {
  if (!window.sb) throw new Error("Supabase not connected");
  const uniqueMap = new Map();
  questionsArray.map(questionToRow).forEach(r => uniqueMap.set(r.id, r));
  const cleanRows = Array.from(uniqueMap.values());

  const { error } = await window.sb
    .from("question")
    .upsert(cleanRows, { onConflict: "id" });
  if (error) throw error;
  return cleanRows.map(rowToQuestion);
}

async function deleteSubjectFromSupabase(subject) {
  if (!window.sb) throw new Error("Supabase not connected");
  const { error } = await window.sb
    .from("question")
    .delete()
    .eq("subject", subject);
  if (error) throw error;
}

async function deleteAllQuestionsFromSupabase() {
  if (!window.sb) throw new Error("Supabase not connected");
  const { error } = await window.sb
    .from("question")
    .delete()
    .neq("id", "");
  if (error) throw error;
}

/* ==================== INITIALIZATION ==================== */
document.addEventListener("DOMContentLoaded", async () => {
  // Never store question bank in browser localStorage
  localStorage.removeItem("examprep_pro_bank_v1");
  localStorage.removeItem("examprep_pro_bank_v2");

  loadStorage();
  applyPrefs();
  bindEvents();
  renderDashboard();
  renderReferenceSheet("Physics");
  await syncQuestionsFromSupabase(false);
});

function loadStorage() {
  try {
    attemptHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY)) || [];
  } catch { attemptHistory = []; }

  try {
    mistakeBank = JSON.parse(localStorage.getItem(STORAGE_KEYS.MISTAKES)) || {};
  } catch { mistakeBank = {}; }

  try {
    const savedPrefs = JSON.parse(localStorage.getItem(STORAGE_KEYS.PREFS));
    if (savedPrefs) prefs = { ...prefs, ...savedPrefs };
  } catch {}
}

function saveStorage(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

function applyPrefs() {
  document.documentElement.setAttribute("data-theme", prefs.theme);
  document.documentElement.setAttribute("data-font", prefs.font);
  document.getElementById("themeToggleBtn").textContent = prefs.theme === "dark" ? "☀️" : "🌙";
  document.getElementById("soundToggleBtn").textContent = prefs.sound ? "🔊" : "🔇";

  const nameInput = document.getElementById("studentNameInput");
  if (!nameInput.value) {
    nameInput.value = (window.CURRENT_STUDENT && window.CURRENT_STUDENT.full_name) || prefs.studentName || "";
  }

  document.querySelectorAll(".font-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.size === prefs.font);
  });
}

/* ==================== AUDIO ALERTS (WEB AUDIO API) ==================== */
function playBeep(freq = 880, duration = 0.16, count = 1) {
  if (!prefs.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < count; i++) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      const start = audioCtx.currentTime + i * (duration + 0.08);
      osc.start(start);
      osc.stop(start + duration);
    }
  } catch {}
}

/* ==================== EVENT BINDINGS ==================== */
function bindEvents() {
  document.getElementById("brandHome").addEventListener("click", () => {
    if (examState && !examState.submitted) {
      if (!confirm("Return to dashboard? Your exam progress is auto-saved and can be resumed later.")) return;
      stopTimers();
      saveActiveSession();
    }
    showView("dashboardView");
    renderDashboard();
  });

  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    prefs.theme = prefs.theme === "dark" ? "light" : "dark";
    saveStorage(STORAGE_KEYS.PREFS, prefs);
    applyPrefs();
  });

  document.getElementById("soundToggleBtn").addEventListener("click", () => {
    prefs.sound = !prefs.sound;
    saveStorage(STORAGE_KEYS.PREFS, prefs);
    applyPrefs();
    showToast(prefs.sound ? "Timer sound alerts ON" : "Timer sound alerts MUTED");
  });

  document.querySelectorAll(".font-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      prefs.font = btn.dataset.size;
      saveStorage(STORAGE_KEYS.PREFS, prefs);
      applyPrefs();
    });
  });

  document.getElementById("studentNameInput").addEventListener("input", e => {
    prefs.studentName = e.target.value.trim();
    saveStorage(STORAGE_KEYS.PREFS, prefs);
  });

  document.querySelectorAll(".mode-card").forEach(card => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".mode-card").forEach(c => c.classList.remove("active"));
      card.classList.add("active");
      selectedMode = card.dataset.mode;
    });
  });

  document.getElementById("cfgTimer").addEventListener("change", e => {
    document.getElementById("customTimerWrap").classList.toggle("hidden", e.target.value !== "custom");
  });

  document.getElementById("subjectGrid").addEventListener("click", e => {
    const btn = e.target.closest("[data-start-subject]");
    if (btn && !btn.disabled) startExam(btn.dataset.startSubject);
  });

  document.getElementById("startMockBtn").addEventListener("click", () => startExam("Full Mock"));
  document.getElementById("startMistakeBtn").addEventListener("click", () => startExam("Mistake Bank"));

  document.getElementById("resumeExamBtn").addEventListener("click", resumeSavedExam);
  document.getElementById("discardExamBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE);
    renderDashboard();
    showToast("Saved exam discarded.");
  });

  document.getElementById("clearHistoryBtn").addEventListener("click", () => {
    if (!attemptHistory.length) return;
    if (!confirm("Clear local attempt history on this device?")) return;
    attemptHistory = [];
    saveStorage(STORAGE_KEYS.HISTORY, attemptHistory);
    renderDashboard();
    showToast("Local attempt history cleared.");
  });

  document.getElementById("prevBtn").addEventListener("click", () => goToQuestion(examState.currentIndex - 1));
  document.getElementById("nextBtn").addEventListener("click", () => goToQuestion(examState.currentIndex + 1));
  document.getElementById("flagBtn").addEventListener("click", toggleFlag);
  document.getElementById("clearChoiceBtn").addEventListener("click", clearCurrentChoice);
  document.getElementById("submitExamBtn").addEventListener("click", () => finishExam(false));

  document.getElementById("pauseBtn").addEventListener("click", pauseExam);
  document.getElementById("resumeFromPauseBtn").addEventListener("click", resumeFromPause);

  document.getElementById("mobileNavBtn").addEventListener("click", () => {
    document.getElementById("navSidebar").classList.add("open");
  });
  document.getElementById("closeMobileNavBtn").addEventListener("click", () => {
    document.getElementById("navSidebar").classList.remove("open");
  });

  document.querySelectorAll(".nav-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentNavFilter = btn.dataset.filter;
      renderNavGrid();
    });
  });

  document.getElementById("calcBtn").addEventListener("click", () => toggleModal("calcModal", true));
  document.getElementById("scratchpadBtn").addEventListener("click", () => {
    document.getElementById("scratchpadDrawer").classList.toggle("hidden");
  });
  document.getElementById("closeScratchpadBtn").addEventListener("click", () => {
    document.getElementById("scratchpadDrawer").classList.add("hidden");
  });
  document.getElementById("scratchpadText").addEventListener("input", e => {
    if (examState) {
      examState.scratchpad = e.target.value;
      saveActiveSession();
    }
  });
  document.getElementById("clearScratchpadBtn").addEventListener("click", () => {
    document.getElementById("scratchpadText").value = "";
    if (examState) { examState.scratchpad = ""; saveActiveSession(); }
  });

  document.getElementById("refSheetBtn").addEventListener("click", () => {
    if (examState && examState.mode === "strict") {
      showToast("🔒 Reference Sheet is locked during Strict Exam mode.");
      return;
    }
    toggleModal("refModal", true);
  });

  document.querySelectorAll("[data-reftab]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-reftab]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderReferenceSheet(btn.dataset.reftab);
    });
  });

  document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => toggleModal(btn.dataset.close, false));
  });
  document.querySelectorAll(".modal-backdrop").forEach(bg => {
    bg.addEventListener("click", e => {
      if (e.target === bg && bg.id !== "pauseOverlay") toggleModal(bg.id, false);
    });
  });

  document.getElementById("calcDegRadBtn").addEventListener("click", e => {
    calcDegMode = !calcDegMode;
    e.target.textContent = calcDegMode ? "DEG" : "RAD";
  });
  document.getElementById("calcKeys").addEventListener("click", e => {
    const k = e.target.dataset.k;
    if (k) handleCalcKey(k);
  });

  // Bank Manager (Admin Only)
  const openBankBtn = document.getElementById("openBankManagerBtn");
  if (openBankBtn) {
    openBankBtn.addEventListener("click", () => {
      renderBankCounts();
      toggleModal("bankModal", true);
    });
  }
  const addForm = document.getElementById("addQuestionForm");
  if (addForm) addForm.addEventListener("submit", handleAddQuestion);
  const exportBtn = document.getElementById("exportBankBtn");
  if (exportBtn) exportBtn.addEventListener("click", exportQuestionBank);
  const importInput = document.getElementById("importBankInput");
  if (importInput) importInput.addEventListener("change", importQuestionBank);
  const resetBtn = document.getElementById("resetBankBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", async () => {
      await syncQuestionsFromSupabase(true);
    });
  }

  const clearAllBtn = document.getElementById("clearAllBankBtn");
  if (clearAllBtn) {
    clearAllBtn.addEventListener("click", async () => {
      if (!questionBank.length) return;
      if (!confirm("Remove ALL subjects and questions from the website database? You can upload one subject at a time afterward.")) return;
      try {
        await deleteAllQuestionsFromSupabase();
        await syncQuestionsFromSupabase(false);
        renderBankCounts();
        showToast("🗑️ Cleared all subjects from database. Upload your next subject when ready.");
      } catch (err) {
        console.error("Clear all error:", err);
        showToast(`❌ Could not clear: ${err.message}`);
      }
    });
  }

  const subjectDeleteRow = document.getElementById("subjectDeleteRow");
  if (subjectDeleteRow) {
    subjectDeleteRow.addEventListener("click", async e => {
      const btn = e.target.closest("[data-delete-subject]");
      if (!btn) return;
      const subj = btn.dataset.deleteSubject;
      if (!confirm(`Remove all ${subj} questions from the website database?`)) return;
      try {
        await deleteSubjectFromSupabase(subj);
        await syncQuestionsFromSupabase(false);
        renderBankCounts();
        showToast(`🗑️ Removed ${subj} from database.`);
      } catch (err) {
        console.error("Delete subject error:", err);
        showToast(`❌ Could not remove ${subj}: ${err.message}`);
      }
    });
  }

  document.getElementById("copySummaryBtn").addEventListener("click", copyFormattedSummary);
  document.getElementById("printResultBtn").addEventListener("click", () => window.print());
  document.getElementById("backToDashBtn").addEventListener("click", () => {
    showView("dashboardView");
    renderDashboard();
  });
  document.getElementById("retakeWrongBtn").addEventListener("click", retakeMissedQuestions);

  document.getElementById("reviewFilters").addEventListener("click", e => {
    const f = e.target.dataset.rfilter;
    if (!f) return;
    document.querySelectorAll("#reviewFilters .filter-chip").forEach(c => c.classList.remove("active"));
    e.target.classList.add("active");
    currentReviewFilter = f;
    renderReviewList();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && examState && !examState.submitted && !examState.paused && examState.mode === "strict") {
      examState.tabSwitches++;
      document.getElementById("tabSwitchCount").textContent = examState.tabSwitches;
      document.getElementById("focusWarning").classList.remove("hidden");
      saveActiveSession();
    }
  });

  document.addEventListener("keydown", e => {
    if (!examState || examState.submitted || examState.paused) return;
    if (document.getElementById("examView").classList.contains("hidden")) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;

    const key = e.key.toLowerCase();
    if (["1", "2", "3", "4"].includes(key)) selectOption(Number(key) - 1);
    else if (["a", "b", "c", "d"].includes(key)) selectOption("abcd".indexOf(key));
    else if (e.key === "ArrowRight") goToQuestion(examState.currentIndex + 1);
    else if (e.key === "ArrowLeft") goToQuestion(examState.currentIndex - 1);
    else if (key === "f") toggleFlag();
    else if (key === "c") toggleModal("calcModal", document.getElementById("calcModal").classList.contains("hidden"));
    else if (key === "n") document.getElementById("scratchpadDrawer").classList.toggle("hidden");
  });
}

/* ==================== DASHBOARD RENDERING ==================== */
function renderDashboard() {
  const savedActive = getSavedActiveSession();
  const resumeBanner = document.getElementById("resumeBanner");
  if (savedActive && !savedActive.submitted) {
    const answered = Object.keys(savedActive.answers).length;
    const timeText = savedActive.totalSeconds > 0 ? `${formatTime(savedActive.remainingSeconds)} left` : "Untimed";
    document.getElementById("resumeDetails").textContent =
      `${savedActive.title} (${capitalize(savedActive.mode)}) • ${answered}/${savedActive.questions.length} answered • ${timeText}`;
    resumeBanner.classList.remove("hidden");
  } else {
    resumeBanner.classList.add("hidden");
  }

  const activeMistakeIds = Object.keys(mistakeBank).filter(id => questionBank.some(q => q.id === id));
  const activeSubjectsCount = Object.keys(SUBJECT_META).filter(s =>
    questionBank.some(q => q.subject === s)
  ).length;

  document.getElementById("mistakeCountBadge").textContent = activeMistakeIds.length;
  document.getElementById("startMistakeBtn").disabled = activeMistakeIds.length === 0;
  document.getElementById("startMockBtn").disabled = activeSubjectsCount < 2;

  document.getElementById("totalBankSummary").textContent = isSyncingBank
    ? "Loading Admin questions..."
    : `${questionBank.length} Admin Questions Ready`;

  const grid = document.getElementById("subjectGrid");
  grid.innerHTML = Object.entries(SUBJECT_META).map(([subj, meta]) => {
    const qs = questionBank.filter(q => q.subject === subj);
    const topics = new Set(qs.map(q => q.topic)).size;
    const attempts = attemptHistory.filter(h => h.subject === subj);
    const best = attempts.length ? Math.max(...attempts.map(a => a.percent)) + "%" : "—";
    const avg = attempts.length
      ? Math.round(attempts.reduce((s, a) => s + a.percent, 0) / attempts.length) + "%"
      : "—";
    const examCount = Math.min(50, qs.length);

    return `
      <div class="subject-card" style="--accent:${meta.color}">
        <div>
          <div class="subj-top">
            <span class="subj-icon">${meta.icon}</span>
            <span class="pill">${qs.length} Qs • ${topics} Topics</span>
          </div>
          <div class="subj-title">${subj}</div>
          <p class="muted">${meta.desc}</p>
        </div>
        <div class="subj-stats">
          <div><span>Personal Best</span><strong>${best}</strong></div>
          <div><span>Avg Accuracy</span><strong>${avg}</strong></div>
        </div>
        <button class="btn btn-primary" data-start-subject="${subj}" ${qs.length === 0 ? "disabled" : ""}>
          ${qs.length === 0 ? "No Questions Uploaded Yet" : `Start ${subj} (${examCount} Qs)`}
        </button>
      </div>
    `;
  }).join("");

  const hc = document.getElementById("historyContainer");
  if (!attemptHistory.length) {
    hc.innerHTML = `<p class="muted">No exams completed yet. Pick a subject above to start practicing!</p>`;
    return;
  }

  hc.innerHTML = `
    <div class="history-table-wrap">
      <table class="history-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Subject</th>
            <th>Mode</th>
            <th>Score</th>
            <th>Accuracy</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          ${attemptHistory.slice(0, 15).map(h => `
            <tr>
              <td>${escapeHtml(h.date)}</td>
              <td><strong>${escapeHtml(h.subject)}</strong></td>
              <td><span class="pill">${escapeHtml(capitalize(h.mode))}</span></td>
              <td>${h.correct}/${h.total}</td>
              <td><strong class="${h.percent >= 70 ? 'text-success' : h.percent >= 50 ? '' : 'text-danger'}">${h.percent}%</strong></td>
              <td>${formatTime(h.timeTaken)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* ==================== START & PREPARE EXAM ==================== */
function startExam(source, customQuestions = null) {
  const diffFilter = document.getElementById("cfgDifficulty").value;
  const yearFilter = document.getElementById("cfgYear").value;
  const shuffleQ = document.getElementById("cfgShuffleQ").checked;
  const shuffleOpt = document.getElementById("cfgShuffleOpt").checked;
  const MAX_EXAM_QUESTIONS = 50;

  let pool = [];
  if (customQuestions) {
    pool = cloneData(customQuestions);
  } else if (source === "Full Mock") {
    const activeSubjects = Object.keys(SUBJECT_META).filter(s =>
      questionBank.some(q => q.subject === s)
    );
    const perSubj = Math.max(1, Math.ceil(MAX_EXAM_QUESTIONS / Math.max(1, activeSubjects.length)));
    activeSubjects.forEach(s => {
      let subPool = filterPool(questionBank.filter(q => q.subject === s), diffFilter, yearFilter);
      if (shuffleQ) subPool = shuffleArray(subPool);
      pool.push(...subPool.slice(0, perSubj));
    });
    if (shuffleQ) pool = shuffleArray(pool);
    pool = pool.slice(0, MAX_EXAM_QUESTIONS);
  } else if (source === "Mistake Bank") {
    const ids = Object.keys(mistakeBank);
    pool = questionBank.filter(q => ids.includes(q.id));
    if (shuffleQ) pool = shuffleArray(pool);
    pool = pool.slice(0, MAX_EXAM_QUESTIONS);
  } else {
    pool = filterPool(questionBank.filter(q => q.subject === source), diffFilter, yearFilter);
    if (shuffleQ) pool = shuffleArray(pool);
    pool = pool.slice(0, MAX_EXAM_QUESTIONS);
  }

  if (!pool.length) {
    showToast("No Admin-uploaded questions match your current filters.");
    return;
  }

  const prepared = pool.map(q => {
    const copy = cloneData(q);
    if (shuffleOpt) {
      const indexed = copy.options.map((text, idx) => ({ text, isCorrect: idx === copy.answer }));
      const shuffled = shuffleArray(indexed);
      copy.options = shuffled.map(i => i.text);
      copy.answer = shuffled.findIndex(i => i.isCorrect);
    }
    return copy;
  });

  let mins = 0;
  if (selectedMode !== "flash") {
    const timerVal = document.getElementById("cfgTimer").value;
    mins = timerVal === "custom" ? Math.max(1, Number(document.getElementById("cfgCustomTimer").value) || 60) : Number(timerVal);
  }

  const activeName =
    (window.CURRENT_STUDENT && window.CURRENT_STUDENT.full_name) ||
    document.getElementById("studentNameInput").value.trim() ||
    prefs.studentName ||
    "Student";

  examState = {
    title: source,
    mode: selectedMode,
    studentName: activeName,
    questions: prepared,
    currentIndex: 0,
    answers: {},
    flagged: {},
    eliminated: {},
    timeSpent: {},
    totalSeconds: mins * 60,
    remainingSeconds: mins * 60,
    elapsedSeconds: 0,
    tabSwitches: 0,
    paused: false,
    submitted: false,
    warned5Min: false,
    warned2Min: false,
    scratchpad: ""
  };

  saveActiveSession();
  enterExamView();
}

function filterPool(list, diff, year) {
  return list.filter(q =>
    (diff === "all" || q.difficulty === diff) &&
    (year === "all" || String(q.year) === String(year))
  );
}

function resumeSavedExam() {
  const saved = getSavedActiveSession();
  if (!saved) return;
  examState = saved;
  examState.paused = false;
  enterExamView();
  showToast("Resumed your saved exam.");
}

function enterExamView() {
  showView("examView");
  document.getElementById("examSubjectBadge").textContent = examState.title;
  document.getElementById("examModeBadge").textContent =
    examState.mode === "strict" ? "🛡️ Strict Exam" : examState.mode === "practice" ? "💡 Guided Practice" : "⚡ Flash Review";

  const refBtn = document.getElementById("refSheetBtn");
  refBtn.textContent = examState.mode === "strict" ? "🔒 Formula" : "📐 Formula";

  document.getElementById("scratchpadText").value = examState.scratchpad || "";
  document.getElementById("focusWarning").classList.toggle("hidden", examState.tabSwitches === 0);
  document.getElementById("tabSwitchCount").textContent = examState.tabSwitches;

  updateTimerUI();
  renderQuestion();
  renderNavGrid();
  startTimers();
}

/* ==================== TIMERS ==================== */
function startTimers() {
  stopTimers();

  timerInterval = setInterval(() => {
    if (!examState || examState.paused || examState.submitted) return;
    examState.elapsedSeconds++;

    if (examState.totalSeconds > 0) {
      examState.remainingSeconds = Math.max(0, examState.remainingSeconds - 1);
      updateTimerUI();

      if (examState.remainingSeconds === 300 && !examState.warned5Min) {
        examState.warned5Min = true;
        playBeep(660, 0.18, 2);
        showToast("⏳ 5 minutes remaining!");
      }
      if (examState.remainingSeconds === 120 && !examState.warned2Min) {
        examState.warned2Min = true;
        playBeep(880, 0.2, 3);
        showToast("⚠️ 2 minutes remaining!");
      }
      if (examState.remainingSeconds === 0) {
        playBeep(520, 0.35, 3);
        finishExam(true);
        return;
      }
    } else {
      updateTimerUI();
    }

    if (examState.elapsedSeconds % 5 === 0) saveActiveSession();
  }, 1000);

  qTimeInterval = setInterval(() => {
    if (!examState || examState.paused || examState.submitted) return;
    const idx = examState.currentIndex;
    examState.timeSpent[idx] = (examState.timeSpent[idx] || 0) + 1;
    document.getElementById("qTimeSpent").textContent = `${examState.timeSpent[idx]}s`;
  }, 1000);
}

function stopTimers() {
  clearInterval(timerInterval);
  clearInterval(qTimeInterval);
}

function updateTimerUI() {
  const box = document.getElementById("timerBox");
  const display = document.getElementById("timerDisplay");
  box.classList.remove("warn-amber", "warn-red");

  if (examState.totalSeconds > 0) {
    display.textContent = formatTime(examState.remainingSeconds);
    if (examState.remainingSeconds <= 120) box.classList.add("warn-red");
    else if (examState.remainingSeconds <= 300) box.classList.add("warn-amber");
  } else {
    display.textContent = formatTime(examState.elapsedSeconds);
  }
}

function pauseExam() {
  if (!examState) return;
  examState.paused = true;
  saveActiveSession();
  toggleModal("pauseOverlay", true);
}

function resumeFromPause() {
  if (!examState) return;
  examState.paused = false;
  toggleModal("pauseOverlay", false);
}

/* ==================== RENDER QUESTION & INTERACTIONS ==================== */
function renderQuestion() {
  const idx = examState.currentIndex;
  const q = examState.questions[idx];
  const total = examState.questions.length;
  const userAns = examState.answers[idx];
  const eliminated = examState.eliminated[idx] || [];
  const isFlash = examState.mode === "flash";
  const isPracticeAnswered = examState.mode === "practice" && userAns !== undefined;

  document.getElementById("examProgressText").textContent = `Q ${idx + 1} / ${total}`;
  const progressNumerator = isFlash ? idx + 1 : Object.keys(examState.answers).length;
  document.getElementById("examProgressBar").style.width = `${Math.round((progressNumerator / total) * 100)}%`;

  document.getElementById("qTopicTag").textContent = `${q.subject} • ${q.topic}`;
  document.getElementById("qDifficultyTag").textContent = q.difficulty;
  document.getElementById("qYearTag").textContent = q.year;
  document.getElementById("qTimeSpent").textContent = `${examState.timeSpent[idx] || 0}s`;

  const flagBtn = document.getElementById("flagBtn");
  flagBtn.textContent = examState.flagged[idx] ? "🚩 Flagged" : "🚩 Flag";
  flagBtn.classList.toggle("btn-warning", !!examState.flagged[idx]);
  flagBtn.classList.toggle("btn-outline", !examState.flagged[idx]);

  document.getElementById("questionText").textContent = `${idx + 1}. ${q.question}`;

  const letters = ["A", "B", "C", "D"];
  const optionsEl = document.getElementById("optionsList");
  optionsEl.innerHTML = "";

  q.options.forEach((optText, optIdx) => {
    const item = document.createElement("div");
    item.className = "option-item";

    if (eliminated.includes(optIdx)) item.classList.add("eliminated");

    if (isFlash) {
      if (optIdx === q.answer) item.classList.add("correct");
    } else if (isPracticeAnswered) {
      if (optIdx === q.answer) item.classList.add("correct");
      else if (optIdx === userAns) item.classList.add("wrong");
    } else if (userAns === optIdx) {
      item.classList.add("selected");
    }

    item.innerHTML = `
      <div class="opt-main">
        <span class="opt-letter">${letters[optIdx]}</span>
        <span class="opt-text">${escapeHtml(optText)}</span>
      </div>
      <button type="button" class="elim-btn" title="Strike out option">✕</button>
    `;

    item.addEventListener("click", e => {
      if (e.target.classList.contains("elim-btn")) {
        e.stopPropagation();
        toggleEliminate(optIdx);
        return;
      }
      selectOption(optIdx);
    });

    item.addEventListener("contextmenu", e => {
      e.preventDefault();
      toggleEliminate(optIdx);
    });

    optionsEl.appendChild(item);
  });

  const fbBox = document.getElementById("instantFeedback");
  if (isFlash || isPracticeAnswered) {
    const isCorrect = isFlash || userAns === q.answer;
    fbBox.className = `feedback-box ${isFlash ? "" : isCorrect ? "fb-correct" : "fb-wrong"}`;
    fbBox.innerHTML = `
      <strong>${isFlash ? "📖 Solution" : isCorrect ? "✅ Correct!" : `❌ Incorrect — Correct answer: ${letters[q.answer]}`}</strong>
      <p style="margin-top:6px;">${escapeHtml(q.explanation)}</p>
      ${q.reference ? `<p class="muted" style="margin-top:4px;">📚 Ref: ${escapeHtml(q.reference)}</p>` : ""}
    `;
  } else {
    fbBox.className = "feedback-box hidden";
  }

  document.getElementById("prevBtn").disabled = idx === 0;
  document.getElementById("nextBtn").textContent = idx === total - 1 ? "Review & Finish ✓" : "Next →";
  renderNavGrid();
}

function selectOption(optIdx) {
  if (!examState || examState.submitted) return;
  const idx = examState.currentIndex;
  if (examState.mode === "flash") return;
  if (examState.mode === "practice" && examState.answers[idx] !== undefined) return;

  examState.answers[idx] = optIdx;
  saveActiveSession();
  renderQuestion();
}

function toggleEliminate(optIdx) {
  const idx = examState.currentIndex;
  const arr = examState.eliminated[idx] || [];
  const pos = arr.indexOf(optIdx);
  if (pos >= 0) arr.splice(pos, 1);
  else arr.push(optIdx);
  examState.eliminated[idx] = arr;
  saveActiveSession();
  renderQuestion();
}

function clearCurrentChoice() {
  const idx = examState.currentIndex;
  if (examState.mode === "practice" && examState.answers[idx] !== undefined) {
    showToast("Choices are locked after checking in Guided Practice.");
    return;
  }
  delete examState.answers[idx];
  saveActiveSession();
  renderQuestion();
}

function toggleFlag() {
  const idx = examState.currentIndex;
  if (examState.flagged[idx]) delete examState.flagged[idx];
  else examState.flagged[idx] = true;
  saveActiveSession();
  renderQuestion();
}

function goToQuestion(targetIdx) {
  if (!examState) return;
  if (targetIdx >= examState.questions.length) {
    finishExam(false);
    return;
  }
  if (targetIdx < 0) return;
  examState.currentIndex = targetIdx;
  saveActiveSession();
  renderQuestion();
  document.getElementById("navSidebar").classList.remove("open");
}

function renderNavGrid() {
  const grid = document.getElementById("navGrid");
  grid.innerHTML = "";

  examState.questions.forEach((_, idx) => {
    const answered = examState.answers[idx] !== undefined;
    const flagged = !!examState.flagged[idx];

    if (currentNavFilter === "unanswered" && answered) return;
    if (currentNavFilter === "flagged" && !flagged) return;

    const btn = document.createElement("button");
    btn.className = "nav-num";
    if (idx === examState.currentIndex) btn.classList.add("current");
    else if (answered) btn.classList.add("answered");
    if (flagged) btn.classList.add("flagged");
    btn.textContent = idx + 1;
    btn.addEventListener("click", () => goToQuestion(idx));
    grid.appendChild(btn);
  });
}

/* ==================== SUBMIT & SERVER-SIDE GRADING ==================== */
async function finishExam(autoSubmitted = false) {
  if (!examState || examState.submitted) return;

  const unanswered = examState.questions.length - Object.keys(examState.answers).length;
  if (!autoSubmitted && examState.mode !== "flash") {
    const msg = unanswered > 0
      ? `You still have ${unanswered} unanswered question(s). Submit exam now?`
      : "Submit your exam to save your official score and view your analytics report?";
    if (!confirm(msg)) return;
  }

  stopTimers();
  examState.submitted = true;
  localStorage.removeItem(STORAGE_KEYS.ACTIVE);
  document.getElementById("scratchpadDrawer").classList.add("hidden");

  const submitBtn = document.getElementById("submitExamBtn");
  const prevBtnText = submitBtn ? submitBtn.textContent : "Finish";
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";
  }

  let serverResult = null;
  const gradedMap = {};

  if (examState.mode !== "flash" && window.ExamBackend && typeof window.ExamBackend.submitToServer === "function") {
    try {
      const dbSubject = examState.title === "Full Mock" ? "Full Mock Exam" : examState.title;
      const answersPayload = examState.questions.map((q, idx) => {
        const ansIdx = examState.answers[idx];
        return {
          question_id: q.id,
          selected_answer: ansIdx !== undefined ? q.options[ansIdx] : null
        };
      });

      serverResult = await window.ExamBackend.submitToServer({
        subject: dbSubject,
        timeTakenSeconds: examState.elapsedSeconds,
        answers: answersPayload
      });

      if (serverResult && Array.isArray(serverResult.breakdown)) {
        serverResult.breakdown.forEach(item => {
          gradedMap[item.question_id] = item;
        });
      }
    } catch (err) {
      console.error("Supabase submission failed:", err);
    }
  }

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = prevBtnText;
  }

  let correct = 0, wrong = 0, skipped = 0;
  const topicStats = {};
  let fastCorrectTime = [], wrongTime = [];

  examState.questions.forEach((q, idx) => {
    const ans = examState.answers[idx];
    const spent = examState.timeSpent[idx] || 0;
    const tKey = `${q.subject}: ${q.topic}`;
    if (!topicStats[tKey]) topicStats[tKey] = { correct: 0, total: 0 };
    topicStats[tKey].total++;

    const serverItem = gradedMap[q.id];
    const isCorrect = serverItem ? !!serverItem.is_correct : (ans !== undefined && ans === q.answer);

    if (ans === undefined) {
      skipped++;
      if (examState.mode !== "flash") registerMistake(q.id);
    } else if (isCorrect) {
      correct++;
      topicStats[tKey].correct++;
      fastCorrectTime.push(spent);
      registerCorrect(q.id);
    } else {
      wrong++;
      wrongTime.push(spent);
      registerMistake(q.id);
    }
  });

  saveStorage(STORAGE_KEYS.MISTAKES, mistakeBank);

  const total = serverResult ? Number(serverResult.total_questions) : examState.questions.length;
  if (serverResult) {
    correct = Number(serverResult.correct_answers);
    if (Array.isArray(serverResult.breakdown)) {
      skipped = serverResult.breakdown.filter(b => !b.selected_answer).length;
      wrong = serverResult.breakdown.filter(b => b.selected_answer && !b.is_correct).length;
    }
  }

  const percent = examState.mode === "flash"
    ? 100
    : serverResult
      ? Math.round(Number(serverResult.percentage))
      : Math.round((correct / total) * 100);

  const avgSec = Math.round(examState.elapsedSeconds / Math.max(1, total));

  if (examState.mode !== "flash") {
    attemptHistory.unshift({
      date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
      subject: examState.title,
      mode: examState.mode,
      correct,
      wrong,
      skipped,
      total,
      percent,
      timeTaken: examState.elapsedSeconds
    });
    attemptHistory = attemptHistory.slice(0, 50);
    saveStorage(STORAGE_KEYS.HISTORY, attemptHistory);
  }

  lastResultData = {
    ...examState,
    correct,
    wrong,
    skipped,
    total,
    percent,
    avgSec,
    topicStats,
    fastCorrectTime,
    wrongTime,
    autoSubmitted,
    serverVerified: !!serverResult
  };

  renderResults();
  showView("resultsView");
  if (autoSubmitted) showToast("⏱ Time is up! Your exam was automatically submitted.");
}

function registerMistake(qId) {
  if (!mistakeBank[qId]) mistakeBank[qId] = { wrongCount: 1, streak: 0 };
  else { mistakeBank[qId].wrongCount++; mistakeBank[qId].streak = 0; }
}

function registerCorrect(qId) {
  if (!mistakeBank[qId]) return;
  mistakeBank[qId].streak++;
  if (mistakeBank[qId].streak >= 2) delete mistakeBank[qId];
}

function renderResults() {
  const r = lastResultData;
  const isFlash = r.mode === "flash";
  const grade = isFlash ? "Reviewed" : r.percent >= 90 ? "A+" : r.percent >= 80 ? "A" : r.percent >= 70 ? "B" : r.percent >= 60 ? "C" : r.percent >= 50 ? "D" : "F";

  document.getElementById("resultPercent").textContent = isFlash ? `${r.total} Qs` : `${r.percent}%`;
  document.getElementById("resultGrade").textContent = isFlash ? "Flash Review" : `Grade ${grade}`;

  const circle = document.getElementById("scoreRingCircle");
  const circumference = 2 * Math.PI * 52;
  circle.style.stroke = isFlash || r.percent >= 70 ? "var(--success)" : r.percent >= 50 ? "var(--warning)" : "var(--danger)";
  circle.style.strokeDashoffset = circumference;
  requestAnimationFrame(() => {
    circle.style.strokeDashoffset = circumference * (1 - r.percent / 100);
  });

  document.getElementById("resultMetaBadges").innerHTML = `
    <span class="badge badge-primary">${escapeHtml(r.title)}</span>
    <span class="badge badge-neutral">${escapeHtml(capitalize(r.mode))} Mode</span>
    ${r.serverVerified ? `<span class="badge badge-success">✓ Server Verified & Saved</span>` : ""}
    ${r.autoSubmitted ? `<span class="badge badge-danger">Auto-Submitted</span>` : ""}
  `;

  document.getElementById("resultHeadline").textContent = isFlash
    ? `Flash Review Complete, ${r.studentName}!`
    : r.percent >= 80 ? `Outstanding work, ${r.studentName}!`
    : r.percent >= 60 ? `Good effort, ${r.studentName}!`
    : `Keep practicing, ${r.studentName}!`;

  document.getElementById("resultSubline").textContent = isFlash
    ? `You reviewed ${r.total} questions with solutions and textbook references.`
    : `You scored ${r.correct} out of ${r.total} questions (${r.percent}%). Missed questions were automatically saved to your Mistake Bank.`;

  document.getElementById("statCorrect").textContent = r.correct;
  document.getElementById("statWrong").textContent = r.wrong;
  document.getElementById("statSkipped").textContent = r.skipped;
  document.getElementById("statTime").textContent = formatTime(r.elapsedSeconds);
  document.getElementById("statAvgTime").textContent = `${r.avgSec}s`;

  const focusWrap = document.getElementById("statFocusWrap");
  focusWrap.classList.toggle("hidden", r.mode !== "strict");
  document.getElementById("statFocus").textContent = r.tabSwitches;

  document.getElementById("retakeWrongBtn").disabled = isFlash || (r.wrong + r.skipped) === 0;

  const topicBox = document.getElementById("topicBreakdownList");
  topicBox.innerHTML = Object.entries(r.topicStats).map(([topic, st]) => {
    const pct = Math.round((st.correct / st.total) * 100);
    const color = pct >= 70 ? "var(--success)" : pct >= 50 ? "var(--warning)" : "var(--danger)";
    return `
      <div>
        <div class="topic-row-head">
          <span>${escapeHtml(topic)}</span>
          <strong>${st.correct}/${st.total} (${pct}%)</strong>
        </div>
        <div class="topic-bar">
          <div class="topic-bar-fill" style="width:${pct}%; background:${color}"></div>
        </div>
      </div>
    `;
  }).join("");

  const avgCorrect = r.fastCorrectTime.length ? Math.round(r.fastCorrectTime.reduce((a, b) => a + b, 0) / r.fastCorrectTime.length) : 0;
  const avgWrong = r.wrongTime.length ? Math.round(r.wrongTime.reduce((a, b) => a + b, 0) / r.wrongTime.length) : 0;
  const pacingAdvice = isFlash
    ? "Switch to Strict Exam or Guided Practice mode to test your recall under timed conditions."
    : avgWrong > avgCorrect + 10
    ? "You spent noticeably longer on missed questions — flag tough items early and return after securing easy points."
    : avgWrong > 0 && avgWrong < 8
    ? "Several wrong answers were chosen very quickly (under 8s). Slow down slightly to check distractors."
    : "Your pacing was well balanced across both correct and challenging questions.";

  const weakestTopic = Object.entries(r.topicStats)
    .sort((a, b) => (a[1].correct / a[1].total) - (b[1].correct / b[1].total))[0];

  document.getElementById("speedInsightBox").innerHTML = `
    <div class="insight-item"><strong>Avg time on correct answers:</strong> ${avgCorrect}s</div>
    <div class="insight-item"><strong>Avg time on incorrect answers:</strong> ${avgWrong}s</div>
    <div class="insight-item"><strong>Pacing Advice:</strong> ${pacingAdvice}</div>
    ${!isFlash && weakestTopic ? `<div class="insight-item"><strong>Priority Revision Topic:</strong> ${escapeHtml(weakestTopic[0])} (${Math.round((weakestTopic[1].correct / weakestTopic[1].total) * 100)}%)</div>` : ""}
  `;

  currentReviewFilter = "all";
  document.querySelectorAll("#reviewFilters .filter-chip").forEach(c => c.classList.toggle("active", c.dataset.rfilter === "all"));
  renderReviewList();
}

function renderReviewList() {
  const r = lastResultData;
  const letters = ["A", "B", "C", "D"];
  const listEl = document.getElementById("reviewList");

  const items = r.questions.map((q, idx) => {
    const ans = r.answers[idx];
    const status = ans === undefined ? "unanswered" : ans === q.answer ? "correct" : "incorrect";
    const flagged = !!r.flagged[idx];
    return { q, idx, ans, status, flagged };
  }).filter(item => {
    if (currentReviewFilter === "all") return true;
    if (currentReviewFilter === "flagged") return item.flagged;
    return item.status === currentReviewFilter;
  });

  if (!items.length) {
    listEl.innerHTML = `<p class="muted">No questions match this filter.</p>`;
    return;
  }

  listEl.innerHTML = items.map(({ q, idx, ans, status, flagged }) => `
    <div class="review-card ${status === "correct" ? "rc-correct" : status === "incorrect" ? "rc-wrong" : "rc-skipped"}">
      <div class="question-meta-row" style="margin-bottom:8px;">
        <div class="q-tags">
          <strong>Q${idx + 1}</strong>
          <span class="pill">${escapeHtml(q.subject)} • ${escapeHtml(q.topic)}</span>
          <span class="pill">${q.difficulty}</span>
          ${flagged ? `<span class="pill pill-amber">🚩 Flagged</span>` : ""}
        </div>
        <span class="muted">⏱ ${r.timeSpent[idx] || 0}s</span>
      </div>
      <p><strong>${escapeHtml(q.question)}</strong></p>
      <div class="review-opts">
        ${q.options.map((opt, oIdx) => {
          let cls = "review-opt";
          let tag = "";
          if (oIdx === q.answer) { cls += " ro-correct"; tag = " ✓ Correct"; }
          else if (oIdx === ans) { cls += " ro-wrong"; tag = " ✕ Your Answer"; }
          return `<div class="${cls}"><strong>${letters[oIdx]}.</strong> ${escapeHtml(opt)}<span>${tag}</span></div>`;
        }).join("")}
      </div>
      <div class="review-expl">
        <strong>Explanation:</strong> ${escapeHtml(q.explanation)}
        ${q.reference ? `<div class="muted" style="margin-top:4px;">📚 Reference: ${escapeHtml(q.reference)}</div>` : ""}
      </div>
    </div>
  `).join("");
}

function retakeMissedQuestions() {
  if (!lastResultData) return;
  const missed = lastResultData.questions.filter((q, idx) => lastResultData.answers[idx] !== q.answer);
  if (!missed.length) return;
  startExam(`${lastResultData.title} (Retry Missed)`, missed);
}

function copyFormattedSummary() {
  if (!lastResultData) return;
  const r = lastResultData;
  const text = [
    `🎓 ExamPrep Pro Result`,
    `👤 Student: ${r.studentName}`,
    `📘 Exam: ${r.title} (${capitalize(r.mode)} Mode)`,
    `🏆 Score: ${r.correct}/${r.total} (${r.percent}%)`,
    `✅ Correct: ${r.correct} | ❌ Wrong: ${r.wrong} | ⏭ Skipped: ${r.skipped}`,
    `⏱ Time: ${formatTime(r.elapsedSeconds)} (Avg ${r.avgSec}s/Q)`,
    r.mode === "strict" ? `🛡️ Tab Switches: ${r.tabSwitches}` : ""
  ].filter(Boolean).join("\n");

  navigator.clipboard?.writeText(text)
    .then(() => showToast("📋 Summary copied! Ready to paste in Telegram or WhatsApp."))
    .catch(() => showToast("Copy failed — please copy manually."));
}

/* ==================== SCIENTIFIC CALCULATOR ==================== */
function handleCalcKey(k) {
  const display = document.getElementById("calcDisplay");
  const history = document.getElementById("calcHistory");

  if (k === "CLR") {
    calcExpr = "";
    history.textContent = "";
    display.value = "0";
    return;
  }
  if (k === "BACK") {
    calcExpr = calcExpr.slice(0, -1);
    display.value = calcExpr || "0";
    return;
  }
  if (k === "ANS") {
    calcExpr += String(calcLastAns);
    display.value = calcExpr;
    return;
  }
  if (k === "=") {
    if (!calcExpr) return;
    try {
      const result = evaluateMathExpression(calcExpr);
      if (!Number.isFinite(result)) throw new Error("Math Error");
      const rounded = Math.round(result * 1e10) / 1e10;
      history.textContent = `${calcExpr} =`;
      calcLastAns = rounded;
      calcExpr = String(rounded);
      display.value = calcExpr;
    } catch {
      display.value = "Error";
      calcExpr = "";
    }
    return;
  }

  calcExpr += k;
  display.value = calcExpr;
}

function evaluateMathExpression(raw) {
  const toRad = x => (calcDegMode ? (x * Math.PI) / 180 : x);
  let expr = raw
    .replace(/(\d)(PI|\(|sin|cos|tan|log|ln|sqrt)/g, "$1*$2")
    .replace(/(\))(\d|\(|PI)/g, "$1*$2")
    .replace(/PI/g, "Math.PI")
    .replace(/\^/g, "**")
    .replace(/sqrt\(/g, "Math.sqrt(")
    .replace(/log\(/g, "Math.log10(")
    .replace(/ln\(/g, "Math.log(")
    .replace(/sin\(/g, "__sin(")
    .replace(/cos\(/g, "__cos(")
    .replace(/tan\(/g, "__tan(");

  if (!/^[0-9+\-*/().,\s_a-zA-Z]+$/.test(expr)) throw new Error("Invalid chars");
  const fn = new Function("__sin", "__cos", "__tan", `"use strict"; return (${expr});`);
  return fn(x => Math.sin(toRad(x)), x => Math.cos(toRad(x)), x => Math.tan(toRad(x)));
}

/* ==================== REFERENCE SHEET & BANK MANAGER ==================== */
function renderReferenceSheet(subject) {
  const items = REFERENCE_DATA[subject] || [];
  document.getElementById("refContent").innerHTML = items.map(([label, formula]) => `
    <div class="ref-item">
      <strong>${escapeHtml(label)}</strong>
      <span class="ref-formula">${escapeHtml(formula)}</span>
    </div>
  `).join("");
}

function renderBankCounts() {
  const countsEl = document.getElementById("bankCountsRow");
  if (!countsEl) return;
  const totalBadge = `<span class="badge badge-primary">Total Admin Qs: ${questionBank.length}</span>`;
  const subjBadges = Object.keys(SUBJECT_META).map(s => {
    const count = questionBank.filter(q => q.subject === s).length;
    return `<span class="pill">${s}: ${count}</span>`;
  }).join("");
  countsEl.innerHTML = totalBadge + subjBadges;

  const delRow = document.getElementById("subjectDeleteRow");
  if (delRow) {
    delRow.innerHTML = Object.keys(SUBJECT_META).map(s => {
      const count = questionBank.filter(q => q.subject === s).length;
      if (!count) return "";
      return `<button type="button" class="btn btn-outline btn-sm" data-delete-subject="${s}">🗑️ Remove ${s} (${count})</button>`;
    }).join("");
  }
}

async function handleAddQuestion(e) {
  e.preventDefault();
  const subj = document.getElementById("nqSubject").value;
  const newQ = {
    id: `${subj.toLowerCase().slice(0, 4)}-${Date.now()}`,
    subject: subj,
    source: "New Curriculum",
    topic: document.getElementById("nqTopic").value.trim(),
    difficulty: document.getElementById("nqDifficulty").value,
    year: Number(document.getElementById("nqYear").value),
    question: document.getElementById("nqText").value.trim(),
    options: [
      document.getElementById("nqOpt0").value.trim(),
      document.getElementById("nqOpt1").value.trim(),
      document.getElementById("nqOpt2").value.trim(),
      document.getElementById("nqOpt3").value.trim()
    ],
    answer: Number(document.getElementById("nqAnswer").value),
    explanation: document.getElementById("nqExpl").value.trim(),
    reference: document.getElementById("nqRef").value.trim()
  };

  try {
    const saved = await saveQuestionsToSupabase([newQ]);
    questionBank.push(saved[0]);
    e.target.reset();
    renderBankCounts();
    renderDashboard();
    showToast(`✅ Saved to database! All phones & desktops updated (${questionBank.length} total).`);
  } catch (err) {
    console.error("Save question error:", err);
    showToast(`❌ Could not save: ${err.message || "Make sure you are signed in as Admin."}`);
  }
}

function exportQuestionBank() {
  const blob = new Blob([JSON.stringify(questionBank, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "examprep_question_bank.json";
  a.click();
  URL.revokeObjectURL(url);
  showToast("⬇ Exported question bank JSON.");
}

function importQuestionBank(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!Array.isArray(imported) || !imported.length || !imported[0].question) {
        throw new Error("File must be a JSON array of questions.");
      }
      await saveQuestionsToSupabase(imported);
      await syncQuestionsFromSupabase(false);
      renderBankCounts();
      renderDashboard();
      showToast(`✅ Saved ${imported.length} Admin questions to database!`);
    } catch (err) {
      console.error("Import error:", err);
      showToast(`❌ Import failed: ${err.message || "Check JSON format or Admin login"}`);
    }
    e.target.value = "";
  };
  reader.readAsText(file);
}

/* ==================== UTILITIES ==================== */
function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function showView(viewId) {
  document.querySelectorAll(".view").forEach(v => v.classList.add("hidden"));
  document.getElementById(viewId).classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toggleModal(id, show) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle("hidden", !show);
}

function saveActiveSession() {
  if (examState && !examState.submitted) saveStorage(STORAGE_KEYS.ACTIVE, examState);
}

function getSavedActiveSession() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE)); }
  catch { return null; }
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 3500);
}