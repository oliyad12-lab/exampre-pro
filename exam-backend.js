// exam-backend.js — Connects ExamPrep Pro to Supabase public.question table
(function () {
  const LETTERS = ["A", "B", "C", "D"];

  // Convert a Supabase database row into the format script.js expects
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

  // Convert a frontend question object into the 16-column Supabase row format
  function questionToRow(q) {
    const idx = Number(q.answer) || 0;
    const opts = Array.isArray(q.options) ? q.options : ["", "", "", ""];
    return {
      id: String(q.id || `${(q.subject || "q").toLowerCase().slice(0, 4)}-${Date.now()}`),
      subject: q.subject,
      source: q.source || "New Curriculum",
      year: Number(q.year) || 2018,
      topic: q.topic || "General",
      difficulty: q.difficulty || "Medium",
      question: q.question,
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

  window.ExamDB = {
    // Load all questions from Supabase (in batches of 1,000 so large banks load completely)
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
          console.error("Failed to fetch questions from Supabase:", error.message);
          return null;
        }
        if (!data || data.length === 0) break;

        allRows = allRows.concat(data.map(rowToQuestion));
        if (data.length < batchSize) break;
        from += batchSize;
      }

      return allRows;
    },

    // Save or update a single question in Supabase (Admin only)
    async saveQuestion(q) {
      if (!window.sb) throw new Error("Supabase not initialized");
      const row = questionToRow(q);
      const { error } = await window.sb
        .from("question")
        .upsert(row, { onConflict: "id" });
      if (error) throw error;
      return rowToQuestion(row);
    },

    // Save or update a list of imported questions in Supabase (Admin only)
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