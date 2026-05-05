import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function Breathing() {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState("Inhale"); // Inhale, Hold, Exhale

  useEffect(() => {
    let timer;
    if (isActive) {
      const sequence = [
        { name: "Inhale", duration: 4000 },
        { name: "Hold", duration: 4000 },
        { name: "Exhale", duration: 4000 },
      ];
      let i = 0;
      
      const runSequence = () => {
        setPhase(sequence[i].name);
        timer = setTimeout(() => {
          i = (i + 1) % sequence.length;
          runSequence();
        }, sequence[i].duration);
      };
      
      runSequence();
    }
    return () => clearTimeout(timer);
  }, [isActive]);

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-8">
      <div className="relative flex items-center justify-center">
        {/* Progress Ring */}
        <svg className="absolute w-64 h-64 -rotate-90">
          <circle
            cx="128" cy="128" r="120"
            stroke="currentColor" strokeWidth="8"
            fill="transparent" className="text-gray-100"
          />
          {isActive && (
            <motion.circle
              cx="128" cy="128" r="120"
              stroke="currentColor" strokeWidth="8"
              fill="transparent" className="text-blue-500"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              style={{ pathLength: 0 }}
            />
          )}
        </svg>

        <motion.div
          animate={isActive ? (phase === "Inhale" ? { scale: 1.2 } : phase === "Exhale" ? { scale: 0.8 } : { scale: 1.2 }) : { scale: 1 }}
          transition={{ duration: 4, ease: "easeInOut" }}
          className="w-48 h-48 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full shadow-2xl flex flex-col items-center justify-center text-white z-10"
        >
          <span className="text-3xl font-black tracking-wider uppercase">
            {isActive ? phase : "Ready?"}
          </span>
        </motion.div>
      </div>

      <button
        onClick={() => setIsActive(!isActive)}
        className={`px-10 py-4 rounded-full font-bold text-lg shadow-lg transition-all ${
          isActive ? "bg-gray-200 text-gray-600" : "bg-blue-600 text-white"
        }`}
      >
        {isActive ? "End Session" : "Start 4-4-4 Breath"}
      </button>
    </div>
  );
}
