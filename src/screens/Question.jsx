// webpage/src/screens/Question.jsx
import React, { useState } from "react";
import { motion } from "framer-motion";

/**
 * Question.jsx
 * - Lavender-themed questionnaire with framer-motion micro-animations
 * - On Finish it sends the responses to parent via onFinish(localPayload)
 *   localPayload.raw_items is an ARRAY of numbers in item order.
 */

const Card = ({ children, gradient = "from-white to-violet-50" }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -6 }}
    className={`bg-gradient-to-br ${gradient} rounded-2xl p-4 sm:p-6 shadow-md border border-gray-100`}
  >
    {children}
  </motion.div>
);

const frequencyOptions = [
  { value: 0, label: "Never" },
  { value: 1, label: "Rarely" },
  { value: 2, label: "Sometimes" },
  { value: 3, label: "Often" },
  { value: 4, label: "Very Often" },
];

const sections = [
  {
    id: "section_1",
    title: "Part A — Attention & Organisation (items 1–8)",
    questions: [
      { id: "q1", text: "Trouble wrapping up final details of a project?" },
      { id: "q2", text: "Difficulty getting things in order for organized tasks?" },
      { id: "q3", text: "Problems remembering appointments or obligations?" },
      { id: "q4", text: "Avoid/delay tasks requiring a lot of thought?" },
      { id: "q5", text: "Fidget or squirm when sitting for a long time?" },
      { id: "q6", text: "Feel overly active or compelled to do things?" },
      { id: "q7", text: "Make careless mistakes on boring/difficult projects?" },
      { id: "q8", text: "Difficulty keeping attention on repetitive work?" },
    ],
  },
  {
    id: "section_2",
    title: "Part B — Distractibility & Impulsivity (items 9–16)",
    questions: [
      { id: "q9", text: "Difficulty concentrating on conversations?" },
      { id: "q10", text: "Misplace or struggle to find things?" },
      { id: "q11", text: "Distracted by activity or noise around you?" },
      { id: "q12", text: "Leave your seat when expected to remain seated?" },
      { id: "q13", text: "Feel restless or fidgety?" },
      { id: "q14", text: "Difficulty relaxing when you have time?" },
      { id: "q15", text: "Talk too much in social situations?" },
      { id: "q16", text: "Finish others' sentences before they do?" },
    ],
  },
];

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { ease: "easeOut", duration: 0.32 } },
};

export default function Question({ onFinish }) {
  const [sectionIdx, setSectionIdx] = useState(0);
  const [responses, setResponses] = useState({});

  const cur = sections[sectionIdx];

  const answeredCount = cur.questions.filter(
    (q) => responses[q.id] !== undefined
  ).length;
  const sectionComplete = answeredCount === cur.questions.length;
  const allComplete = sections.every((s) =>
    s.questions.every((q) => responses[q.id] !== undefined)
  );

  const handleSelect = (qid, val) =>
    setResponses((p) => ({ ...p, [qid]: val }));

  // 👉 Build items as an ARRAY in fixed order q1…q16
  const buildItemsArray = () => {
    const flatQuestions = sections.flatMap((s) => s.questions);
    return flatQuestions.map((q) =>
      typeof responses[q.id] === "number" ? responses[q.id] : 0
    );
  };

  const finish = () => {
    if (!allComplete) return;

    const itemsArray = buildItemsArray(); // length 16

    // Part A = first 8, Part B = next 8 (your custom scale)
    const partA = itemsArray.slice(0, 8).reduce((a, b) => a + b, 0);
    const partB = itemsArray.slice(8).reduce((a, b) => a + b, 0);
    const total = partA + partB;

    const localPayload = {
      type: "questionnaire",
      raw_items: itemsArray, // <-- ARRAY sent to backend
      score: { partA, partB, total },
    };

    onFinish?.(localPayload);
  };

  const progressPct = Math.round(
    (answeredCount / cur.questions.length) * 100
  );

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4">
      <Card>
        {/* Tabs + section progress header */}
        <div className="mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
            <div className="flex flex-wrap gap-2">
              {sections.map((s, i) => {
                const active = i === sectionIdx;
                return (
                  <motion.button
                    key={s.id}
                    onClick={() => setSectionIdx(i)}
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                      active
                        ? "bg-violet-600 text-white shadow"
                        : "bg-white text-gray-700 border border-gray-200 hover:bg-violet-50"
                    }`}
                  >
                    {i === 0 ? "Part A" : "Part B"}
                  </motion.button>
                );
              })}
            </div>

            <div className="text-[11px] sm:text-xs text-gray-500 text-right">
              {answeredCount}/{cur.questions.length} answered
            </div>
          </div>

          <div className="mt-3">
            <div className="w-full bg-gray-100 h-1.5 sm:h-2 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
                className="h-full bg-gradient-to-r from-violet-400 to-purple-600"
              />
            </div>
          </div>
        </div>

        {/* Section title + step indicator */}
        <div className="flex items-start justify-between gap-2 sm:gap-4 mb-4">
          <div className="flex-1">
            <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900">
              {cur.title}
            </h3>
            {cur.description && (
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                {cur.description}
              </p>
            )}
          </div>
          <div className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">
            {sectionIdx + 1} / {sections.length}
          </div>
        </div>

        {/* Questions list */}
        <motion.div
          variants={listVariants}
          initial="hidden"
          animate="visible"
          key={sectionIdx}
          className="space-y-3"
        >
          {cur.questions.map((q, i) => (
            <motion.div
              key={q.id}
              variants={itemVariants}
              whileHover={{ y: -2 }}
              className="bg-white border border-gray-100 rounded-lg p-3 sm:p-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-violet-50 text-violet-700 flex items-center justify-center text-xs sm:text-sm font-medium flex-shrink-0">
                  {i + 1}
                </div>

                <div className="flex-1">
                  <div className="text-sm sm:text-base font-medium text-gray-800 mb-2.5 sm:mb-3">
                    {q.text}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-1.5 sm:gap-2">
                    {frequencyOptions.map((opt) => {
                      const active = responses[q.id] === opt.value;
                      return (
                        <button
                          key={String(opt.value)}
                          onClick={() => handleSelect(q.id, opt.value)}
                          className={`px-2.5 py-2 sm:p-3 rounded-lg border-2 text-[11px] sm:text-sm font-medium transition-all ${
                            active
                              ? "border-violet-600 bg-violet-50 text-violet-700"
                              : "border-gray-200 hover:border-gray-300 text-gray-700 bg-white"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom bar */}
        <div className="mt-5 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-xs sm:text-sm text-gray-600">
            {answeredCount}/{cur.questions.length} answered
          </div>

          <div className="flex gap-2 sm:gap-3 justify-end">
            {sectionIdx > 0 && (
              <button
                onClick={() => setSectionIdx((s) => s - 1)}
                className="px-3 py-2 rounded-lg bg-white border text-xs sm:text-sm text-gray-700 hover:shadow"
              >
                Previous
              </button>
            )}

            {sectionIdx < sections.length - 1 ? (
              <button
                onClick={() => setSectionIdx((s) => s + 1)}
                disabled={!sectionComplete}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
                  sectionComplete
                    ? "bg-violet-600 text-white"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                Next
              </button>
            ) : (
              <button
                onClick={finish}
                disabled={!allComplete}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold ${
                  allComplete
                    ? "bg-purple-600 text-white"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                Finish & Continue
              </button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
