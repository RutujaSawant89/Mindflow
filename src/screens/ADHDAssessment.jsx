import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Question from "./Question";
import ArrowGame from "./ArrowGame";
import GoNoGo from "./GoNoGo";
import FinalReportDownload from "./FinalReportDownload";
import DetailedAnalysis from "./DetailedAnalysis";
import { CheckCircle } from "lucide-react";

// ⚠️ IMPORTANT: Update this URL to match your backend's actual address
const API_URL = "http://localhost:5000"; // e.g., http://localhost:5000 or your deployed backend URL

const StageProgress = ({ stage, labels }) => {
  const pct = Math.round((stage / (labels.length - 1)) * 100);
  return (
    <div className="mb-4 sm:mb-6 max-w-4xl mx-auto px-1.5 sm:px-2">
      <div className="flex items-center justify-between mb-1.5 sm:mb-2 gap-2">
        <div className="text-[11px] sm:text-sm font-semibold text-violet-700">
          Assessment Journey
        </div>
        {/* On very small screens we show just "Step X of Y" instead of full label */}
        <div className="text-[10px] sm:text-xs text-gray-500 text-right truncate max-w-[55%] sm:max-w-none">
          <span className="inline sm:hidden">
            Step {stage + 1} of {labels.length}
          </span>
          <span className="hidden sm:inline">{labels[stage]}</span>
        </div>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          className="h-full rounded-full bg-gradient-to-r from-violet-400 to-purple-600"
        />
      </div>

      <div className="mt-1.5 sm:mt-2 flex items-center justify-between text-[9px] sm:text-[10px] text-gray-500">
        {labels.map((l, i) => (
          <div
            key={i}
            className={`flex-1 text-center ${
              i === stage ? "text-violet-600 font-semibold" : ""
            }`}
          >
            {i + 1}
          </div>
        ))}
      </div>
    </div>
  );
};

const ResultsCard = ({ results, report, onRestart }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.97, y: 8 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.97, y: -8 }}
    className="bg-gradient-to-br from-violet-50 via-white to-sky-50 rounded-2xl sm:rounded-3xl shadow-md sm:shadow-lg md:shadow-xl p-3 sm:p-4 md:p-8 border border-violet-100/60 max-w-5xl mx-auto"
  >
    <div className="text-center mb-3 sm:mb-4">
      <CheckCircle className="mx-auto text-purple-500" size={28} />
      <h3 className="text-lg sm:text-xl md:text-2xl font-bold mt-1.5 sm:mt-2 text-gray-800">
        Assessment Summary
      </h3>
      <p className="text-[11px] sm:text-xs md:text-sm text-gray-500 leading-snug">
        Overview of responses, quick task checks, and practical next steps
      </p>
    </div>

    {/* Detailed analysis container */}
    <div className="text-xs sm:text-sm">
      <DetailedAnalysis results={results} report={report} />
    </div>

    {/* <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
      <div className="w-full sm:w-auto">
        <FinalReportDownload results={results} report={report} />
      </div>
      <button
        onClick={onRestart}
        className="w-full sm:w-auto px-3 sm:px-4 py-2 rounded-md bg-white border text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
      >
        Restart assessment
      </button>
    </div> */}
  </motion.div>
);

export default function ADHDAssessment() {
  const labels = ["Questionnaire", "Arrow Game", "Go / No-Go", "Summary"];

  const [stage, setStage] = useState(0);
  const [results, setResults] = useState([]);
  const [report, setReport] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [reportError, setReportError] = useState(null);

  const handleQuestionnaireFinish = (qres) => {
    setResults([qres]);
    setStage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleGameComplete = (gres) => {
    setResults((r) => [...r, gres]);
    setStage((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const restartAll = () => {
    setResults([]);
    setReport(null);
    setReportError(null);
    setLoadingReport(false);
    setStage(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // call backend once all three pieces exist
  useEffect(() => {
    const questionnaire = results.find((r) => r.type === "questionnaire");
    const arrow = results.find((r) => r.type === "arrow");
    const gng = results.find((r) => r.type === "gng");

    if (!questionnaire || !arrow || !gng) return;
    if (report) return;

    async function fetchReport() {
      setLoadingReport(true);
      setReportError(null);

      const payload = {
        questionnaire: {
          items: questionnaire.raw_items || questionnaire.score?.raw_items || {},
        },
        games: {
          arrow,
          gng,
        },
        meta: {
          source: "web-client-v1",
          clientId: "guest-user",
        },
      };

      try {
        const resp = await fetch(`${API_URL}/api/score`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        if (!resp.ok) {
          const errorText = await resp.text().catch(() => "");
          console.error(`API error (${resp.status}):`, errorText);
          if (resp.status === 401) {
            setReportError("Server error. Please try again.");
          } else {
            throw new Error(`Server returned ${resp.status}`);
          }
          return;
        }
        const data = await resp.json();
        setReport(data);
      } catch (err) {
        console.error("Score endpoint error:", err);
        setReportError("Unable to fetch detailed scoring. Showing local view.");
      } finally {
        setLoadingReport(false);
      }
    }

    fetchReport();
  }, [results, report]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-purple-100 py-4 sm:py-6 md:py-10 px-2 sm:px-4">
      <div className="max-w-5xl mx-auto space-y-3 sm:space-y-4 md:space-y-6">
        <StageProgress stage={stage} labels={labels} />

        {reportError && (
          <div className="max-w-3xl mx-auto mb-1.5 sm:mb-2 text-[11px] sm:text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {reportError}
          </div>
        )}

        {loadingReport && stage === 3 && (
          <div className="max-w-3xl mx-auto mb-1.5 sm:mb-2 text-[11px] sm:text-xs text-gray-600 bg-white border border-gray-100 rounded-lg px-3 py-2 shadow-sm">
            Generating detailed insight… (this won’t show any diagnosis or
            probability)
          </div>
        )}

        <AnimatePresence mode="wait">
          {stage === 0 && (
            <motion.div
              key="q"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="max-w-4xl mx-auto"
            >
              <Question onFinish={handleQuestionnaireFinish} />
            </motion.div>
          )}

          {stage === 1 && (
            <motion.div
              key="arrow"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="max-w-4xl mx-auto"
            >
              <ArrowGame duration={20} onComplete={handleGameComplete} />
            </motion.div>
          )}

          {stage === 2 && (
            <motion.div
              key="gng"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="max-w-4xl mx-auto"
            >
              <GoNoGo duration={20} onComplete={handleGameComplete} />
            </motion.div>
          )}

          {stage === 3 && (
            <ResultsCard
              key="results"
              results={results}
              report={report}
              onRestart={restartAll}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
