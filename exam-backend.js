// exam-backend.js — Grades exams, saves student scores to exam_attempts, and syncs with Supabase
(function () {
  const LETTERS = ["A", "B", "C", "D"];

  function rowToQuestion(row) {
    return {
      id: String(row.id),
      subject: row.subject || "Biology",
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
    const rawAns = q.answer ?? q.answer_index ?? q.answer_letter ?? 0;
    let idx = 0;
    if (typeof rawAns === "string" && LETTERS.includes(rawAns.trim().toUpperCase())) {
      idx = LETTERS.indexOf(rawAns.trim().toUpperCase());
    } else if (Number.isFinite(Number(rawAns))) {
      idx = Number(rawAns);
    }

    const opts = Array.isArray(q.options)
      ? q.options
      : [q.option_a || "", q.option_b || "", q.option_c || "", q.option_d || ""];
    const subjPrefix = (q.subject || "q").toLowerCase().slice(0, 4);

    return {
      id: String(q.id || `${subjPrefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`),
      subject: q.subject || "Biology",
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
      answer_letter: LETTERS[idx] || "A",
      answer_text: opts[idx] || "",
      explanation: q.explanation || "",
      reference: q.reference || ""
    };
  }

  window.ExamBackend = {
    async submitToServer({ subject, timeTakenSeconds, answers }) {
      if (!window.sb) throw new Error("Supabase not initialized");

      const { data: sessionData, error: sessionErr } = await window.sb.auth.getSession();
      if (sessionErr) throw sessionErr;

      const user = sessionData && sessionData.session ? sessionData.session.user : null;
      if (!user) throw new Error("Not signed in");

      const typedName = (document.getElementById("studentNameInput")?.value || "").trim();
      const fallbackName =
        typedName ||
        (user.user_metadata && user.user_metadata.full_name) ||
        (user.email ? user.email.split("@")[0] : "Student");

      let studentName = fallbackName;
      const { data: prof } = await window.sb
        .from("profiles")
        .select("full_name, email")
        .eq("id", user.id)
        .maybeSingle();

      if (prof && prof.full_name) {
        studentName = typedName || prof.full_name;
      } else if (!prof) {
        await window.sb.from("profiles").upsert({
          id: user.id,
          email: user.email || "",
          full_name: fallbackName,
          role: "student"
        }, { onConflict: "id" });
      }

      const safeAnswers = Array.isArray(answers) ? answers : [];
      const ids = safeAnswers.map(a => a.question_id).filter(Boolean);

      const { data: qRows, error: qErr } = await window.sb
        .from("question")
        .select("id, option_a, option_b, option_c, option_d, answer_index, answer_text")
        .in("id", ids);

      if (qErr) throw qErr;

      const answerMap = new Map();
      (qRows || []).forEach(r => {
        const opts = [r.option_a || "", r.option_b || "", r.option_c || "", r.option_d || ""];
        const idx = Number(r.answer_index);
        const rightText = (r.answer_text && String(r.answer_text).trim())
          ? String(r.answer_text).trim()
          : (Number.isInteger(idx) && opts[idx] !== undefined ? String(opts[idx]).trim() : "");
        answerMap.set(String(r.id), rightText);
      });

      let correctCount = 0;
      const breakdown = safeAnswers.map(a => {
        const rightText = answerMap.get(String(a.question_id)) || "";
        const selected = a.selected_answer !== null && a.selected_answer !== undefined
          ? String(a.selected_answer).trim()
          : null;
        const isCorrect = selected !== null && selected === rightText;
        if (isCorrect) correctCount++;

        return {
          question_id: a.question_id,
          selected_answer: a.selected_answer,
          is_correct: isCorrect
        };
      });

      const total = safeAnswers.length;
      const percentage = total > 0 ? Number(((correctCount / total) * 100).toFixed(2)) : 0;

      const { error: insertErr } = await window.sb
        .from("exam_attempts")
        .insert({
          student_id: user.id,
          student_name: studentName,
          subject: subject,
          correct_answers: correctCount,
          total_questions: total,
          percentage: percentage,
          time_taken_seconds: Math.max(0, Math.floor(Number(timeTakenSeconds) || 0)),
          submitted_at: new Date().toISOString()
        });

      if (insertErr) {
        console.error("Failed to insert into exam_attempts:", insertErr.message);
        if (typeof showToast === "function") {
          showToast("⚠️ Score not saved to Supabase: " + insertErr.message);
        }
      }

      return {
        total_questions: total,
        correct_answers: correctCount,
        percentage: percentage,
        breakdown: breakdown
      };
    }
  };

  window.ExamDB = {
    async fetchAllQuestions() {
      if (!window.sb) return null;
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
          console.error("Failed to fetch questions:", error.message);
          return null;
        }
        if (!data || data.length === 0) break;

        allRows = allRows.concat(data.map(rowToQuestion));
        if (data.length < batchSize) break;
        from += batchSize;
      }

      return allRows;
    },

    async saveQuestion(q) {
      if (!window.sb) throw new Error("Supabase not initialized");
      const row = questionToRow(q);
      const { error } = await window.sb
        .from("question")
        .upsert(row, { onConflict: "id" });
      if (error) throw error;
      return rowToQuestion(row);
    },

    async saveManyQuestions(questions) {
      if (!window.sb) throw new Error("Supabase not initialized");
      const rows = questions.map(questionToRow);
      const { error } = await window.sb
        .from("question")
        .upsert(rows, { onConflict: "id" });
      if (error) throw error;
      return rows.map(rowToQuestion);
    }
  };
})();