// src/screens/GoNoGo.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";

export default function GoNoGo({ duration = 20, onComplete }) {
  const [stage, setStage] = useState("idle");
  const [timeLeft, setTimeLeft] = useState(duration);
  const [trial, setTrial] = useState(null);
  const [score, setScore] = useState({ hits: 0, falseAlarms: 0, trials: 0 });

  const [trials, setTrials] = useState([]); // NEW
  const intervalRef = useRef(null);
  const stimOnsetRef = useRef(null);

  const pick = useCallback(() => {
    const isGo = Math.random() < 0.75;
    return {
      type: isGo ? "go" : "nogo",
      label: isGo ? "PRESS" : "DON'T PRESS",
    };
  }, []);

  // start a new stimulus & create trial row
  const startNewTrial = useCallback(
    (picked) => {
      setTrial(picked);
      stimOnsetRef.current = performance.now();

      setTrials((prev) => [
        ...prev,
        {
          id: prev.length,
          stim_type: picked.type, // "go" | "nogo"
          stim_onset_ms: Date.now(),
          responded: false,
          correct: null,
          rt_ms: null,
        },
      ]);

      setScore((s) => ({ ...s, trials: s.trials + 1 }));
    },
    []
  );

  useEffect(() => {
    if (stage !== "playing") return;
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [stage, timeLeft]);

  useEffect(() => {
    if (stage === "playing") {
      const first = pick();
      startNewTrial(first);
      intervalRef.current = setInterval(() => {
        const next = pick();
        startNewTrial(next);
      }, 900);
    }
    return () => clearInterval(intervalRef.current);
  }, [stage, pick, startNewTrial]);

  useEffect(() => {
    if (stage === "playing" && timeLeft === 0) {
      setStage("finished");
      clearInterval(intervalRef.current);

      const accuracy = score.trials
        ? Math.round((score.hits / score.trials) * 100)
        : 0;

      onComplete?.({
        type: "gng",
        duration,
        ...score,
        trialsCount: score.trials,
        accuracy,
        trials, // send full trial list
      });
    }
  }, [timeLeft, stage, score, onComplete, duration, trials]);

  const start = () => {
    setScore({ hits: 0, falseAlarms: 0, trials: 0 });
    setTimeLeft(duration);
    setTrials([]);
    setStage("playing");
  };

  const press = () => {
    if (stage !== "playing" || !trial) return;

    const rt = Math.round(performance.now() - (stimOnsetRef.current || 0));
    const isGo = trial.type === "go";
    const isCorrect = isGo; // pressing is only correct for GO

    setScore((s) => ({
      hits: s.hits + (isCorrect ? 1 : 0),
      falseAlarms: s.falseAlarms + (!isCorrect ? 1 : 0),
      trials: s.trials,
    }));

    // update last trial
    setTrials((prev) => {
      if (!prev.length) return prev;
      const idx = prev.length - 1;
      const t = prev[idx];
      const updated = {
        ...t,
        responded: true,
        correct: isCorrect,
        rt_ms: rt,
      };
      const copy = [...prev];
      copy[idx] = updated;
      return copy;
    });

    const next = pick();
    startNewTrial(next);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      className="max-w-3xl mx-auto px-4 sm:px-0"
    >
      <div className="bg-gradient-to-br from-white to-violet-50 rounded-2xl p-4 sm:p-6 shadow-md border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900">🚦 Go / No-Go</h3>
            <div className="text-[11px] sm:text-xs text-gray-500 mt-1">
              Press when it says <b>PRESS</b>. Avoid pressing on{" "}
              <b>DON&apos;T PRESS</b>.
            </div>
          </div>
          <div className="bg-white px-3 py-1.5 rounded-full shadow text-xs sm:text-sm font-semibold whitespace-nowrap">
            ⏱ {timeLeft}s
          </div>
        </div>

        {stage === "idle" && (
          <div className="text-center py-6 sm:py-8">
            <p className="text-sm sm:text-base text-gray-600 mb-4 px-2">
              When ready, press the button when you see <b>PRESS</b>. You have {duration}s.
            </p>
            <button
              onClick={start}
              className="px-6 py-3 sm:py-2.5 text-sm sm:text-base bg-violet-600 text-white rounded-lg shadow active:scale-95 transition hover:bg-violet-700"
            >
              Start
            </button>
          </div>
        )}

        {stage === "playing" && (
          <div className="flex flex-col items-center gap-4 sm:gap-6">
            <div className="w-full max-w-xs sm:max-w-sm h-24 sm:h-28 rounded-lg bg-white flex items-center justify-center text-2xl sm:text-4xl font-bold shadow border-2 border-violet-100">
              {trial?.label ?? "..."}
            </div>
            <div className="flex gap-3 px-2">
              <button
                onClick={press}
                className="px-6 sm:px-8 py-3 sm:py-3 text-base sm:text-lg bg-purple-500 text-white rounded-lg shadow active:scale-90 transition hover:bg-purple-600 font-semibold"
              >
                PRESS
              </button>
            </div>
            <div className="text-xs sm:text-sm text-gray-700 text-center px-2">
              <div>Hits: <strong>{score.hits}</strong> · False Alarms: <strong>{score.falseAlarms}</strong></div>
              <div className="mt-1">Trials: <strong>{score.trials}</strong></div>
            </div>
          </div>
        )}

        {stage === "finished" && (
          <div className="text-center py-6 sm:py-8 px-2">
            <h4 className="text-base sm:text-lg font-bold text-gray-900">Done!</h4>
            <div className="text-sm sm:text-base text-gray-700 mt-3">
              <div>Hits: <strong>{score.hits}</strong> · False Alarms: <strong>{score.falseAlarms}</strong></div>
              <div className="mt-2">Accuracy: <strong>{score.trials ? Math.round((score.hits / score.trials) * 100) : 0}%</strong></div>
            </div>
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => {
                  setStage("idle");
                  setScore({ hits: 0, falseAlarms: 0, trials: 0 });
                  setTrials([]);
                }}
                className="px-6 py-3 sm:py-2.5 text-sm sm:text-base bg-white border border-gray-200 rounded-lg active:scale-95 transition hover:bg-gray-50 w-full sm:w-auto"
              >
                Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
