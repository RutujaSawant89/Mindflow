// src/screens/ArrowGame.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";

const dirToRotation = { up: 0, right: 90, down: 180, left: 270 };
const allDirs = ["up", "right", "down", "left"];

function ArrowIcon({ dir }) {
  return (
    <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 bg-white rounded-full shadow-lg flex items-center justify-center">
      <svg
        width="48"
        height="48"
        viewBox="0 0 100 100"
        fill="currentColor"
        style={{ transform: `rotate(${dirToRotation[dir]}deg)` }}
        className="text-violet-600"
      >
        <rect x="45" y="30" width="10" height="50" />
        <polygon points="50,10 30,35 40,35 40,30 60,30 60,35 70,35" />
      </svg>
    </div>
  );
}

export default function ArrowGame({ duration = 20, onComplete }) {
  const [state, setState] = useState("ready");
  const [timeLeft, setTimeLeft] = useState(duration);
  const [centerDir, setCenterDir] = useState(
    allDirs[Math.floor(Math.random() * 4)]
  );
  const [score, setScore] = useState(0);
  const [rounds, setRounds] = useState(0);

  const [trials, setTrials] = useState([]);
  const timeoutRef = useRef(null);
  const stimOnsetRef = useRef(null);

  const nextStim = useCallback(() => {
    const dir = allDirs[Math.floor(Math.random() * 4)];
    setCenterDir(dir);
    setRounds((r) => r + 1);

    stimOnsetRef.current = performance.now();

    setTrials((prev) => [
      ...prev,
      {
        id: prev.length,
        target_dir: dir,
        stim_onset_ms: Date.now(),
        responded: false,
        chosen_dir: null,
        correct: null,
        rt_ms: null,
      },
    ]);
  }, []);

  const handleResponse = useCallback(
    (dir) => {
      if (state !== "playing") return;

      const rt = Math.round(performance.now() - (stimOnsetRef.current || 0));
      const isCorrect = dir === centerDir;

      if (isCorrect) setScore((s) => s + 1);

      setTrials((prev) => {
        if (!prev.length) return prev;
        const idx = prev.length - 1;
        const t = prev[idx];
        const updated = {
          ...t,
          responded: true,
          chosen_dir: dir,
          correct: isCorrect,
          rt_ms: rt,
        };
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      });

      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => nextStim(), 180);
    },
    [state, centerDir, nextStim]
  );

  // keyboard support
  useEffect(() => {
    const handler = (e) => {
      if (state !== "playing") return;
      if (e.key === "ArrowUp") handleResponse("up");
      if (e.key === "ArrowRight") handleResponse("right");
      if (e.key === "ArrowDown") handleResponse("down");
      if (e.key === "ArrowLeft") handleResponse("left");
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [state, handleResponse]);

  // timer
  useEffect(() => {
    if (state === "playing") {
      if (timeLeft <= 0) return;
      const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [timeLeft, state]);

  // finish
  useEffect(() => {
    if (state === "playing" && timeLeft === 0) {
      setState("finished");
      const accuracy = rounds ? Math.round((score / rounds) * 100) : 0;

      onComplete?.({
        type: "arrow",
        duration,
        trials,
        correct: score,
        rounds,
        accuracy,
      });
    }
  }, [timeLeft, state, score, rounds, onComplete, duration, trials]);

  const start = () => {
    setState("playing");
    setScore(0);
    setRounds(0);
    setTimeLeft(duration);
    setTrials([]);
    nextStim();
  };

  const reset = () => {
    setState("ready");
    setScore(0);
    setRounds(0);
    setTimeLeft(duration);
    setTrials([]);
    clearTimeout(timeoutRef.current);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      className="max-w-3xl mx-auto px-1.5 sm:px-0"
    >
      <div className="bg-gradient-to-br from-white to-violet-50 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-md border border-gray-100">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900">
              🎯 Arrow Game
            </h3>
            <div className="text-[11px] sm:text-xs text-gray-500">
              Use arrow keys or tap — respond to the center arrow.
            </div>
          </div>
          <div className="self-start sm:self-auto bg-white px-3 py-1.5 rounded-full shadow text-xs sm:text-sm font-semibold">
            ⏱ {timeLeft}s
          </div>
        </div>

        {/* Ready state */}
        {state === "ready" && (
          <div className="text-center py-6 sm:py-8">
            <p className="text-sm sm:text-base text-gray-600 mb-4 px-2">
              When you’re ready, react to the center arrow. You have{" "}
              <b>{duration}s</b>.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-2.5 sm:gap-3 px-2">
              <button
                onClick={start}
                className="w-full sm:w-auto px-5 py-3 sm:py-2.5 text-sm sm:text-base bg-violet-600 text-white rounded-lg shadow active:scale-95 transition hover:bg-violet-700"
              >
                Start
              </button>
              <button
                onClick={reset}
                className="w-full sm:w-auto px-4 py-3 sm:py-2.5 text-sm sm:text-base bg-white border rounded-lg active:scale-95 transition hover:bg-gray-50"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {/* Playing state */}
        {state === "playing" && (
          <div className="flex flex-col items-center gap-5 sm:gap-6">
            <div className="w-full max-w-xs sm:max-w-md h-40 sm:h-48 flex items-center justify-center">
              <ArrowIcon dir={centerDir} />
            </div>

            {/* Touch controls */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full max-w-xs sm:max-w-sm mx-auto items-center px-2 sm:px-0">
              <div />
              <button
                onClick={() => handleResponse("up")}
                className="px-4 sm:px-3 py-3 sm:py-2.5 rounded-lg bg-white border shadow text-lg sm:text-2xl active:scale-90 transition hover:bg-gray-50"
              >
                ↑
              </button>
              <div />
              <button
                onClick={() => handleResponse("left")}
                className="px-4 sm:px-3 py-3 sm:py-2.5 rounded-lg bg-white border shadow text-lg sm:text-2xl active:scale-90 transition hover:bg-gray-50"
              >
                ←
              </button>
              <div className="text-center text-[10px] sm:text-xs text-gray-600 py-2">
                Tap a direction
              </div>
              <button
                onClick={() => handleResponse("right")}
                className="px-4 sm:px-3 py-3 sm:py-2.5 rounded-lg bg-white border shadow text-lg sm:text-2xl active:scale-90 transition hover:bg-gray-50"
              >
                →
              </button>
              <div />
              <button
                onClick={() => handleResponse("down")}
                className="px-4 sm:px-3 py-3 sm:py-2.5 rounded-lg bg-white border shadow text-lg sm:text-2xl active:scale-90 transition hover:bg-gray-50"
              >
                ↓
              </button>
              <div />
            </div>

            <div className="w-full text-xs sm:text-sm text-gray-700 text-center mt-1">
              Score: <strong>{score}</strong> · Rounds:{" "}
              <strong>{rounds}</strong>
            </div>
          </div>
        )}

        {/* Finished state */}
        {state === "finished" && (
          <div className="text-center py-6 sm:py-8">
            <h4 className="text-base sm:text-lg font-bold text-gray-900">
              Done
            </h4>
            <p className="text-sm sm:text-base text-gray-700 mt-2">
              Score: {score}/{rounds} · Accuracy:{" "}
              {rounds ? Math.round((score / rounds) * 100) : 0}%
            </p>
            <div className="mt-4 flex justify-center px-2">
              <button
                onClick={reset}
                className="px-5 py-3 sm:py-2.5 text-sm sm:text-base bg-white border rounded-lg active:scale-95 transition hover:bg-gray-50 w-full sm:w-auto"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
