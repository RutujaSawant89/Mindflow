import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function GentleTimer() {
  const [seconds, setSeconds] = useState(120);
  const [isActive, setIsActive] = useState(false);
  const [task, setTask] = useState("");

  useEffect(() => {
    let interval = null;

    if (isActive && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((seconds) => seconds - 1);
      }, 1000);
    } else if (seconds === 0) {
      setIsActive(false);
    }

    return () => clearInterval(interval);
  }, [isActive, seconds]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setSeconds(120);
    setIsActive(false);
  };

  return (
    <div className="flex flex-col items-center p-8">
      {!isActive && (
        <input 
          type="text"
          placeholder="One tiny thing to focus on..."
          className="w-full mb-6 p-4 rounded-2xl border-2 border-dashed border-indigo-200 text-center focus:border-indigo-500 outline-none"
          value={task}
          onChange={(e) => setTask(e.target.value)}
        />
      )}
      
      {isActive && <h3 className="text-indigo-900 font-bold mb-2 uppercase text-xs tracking-widest">Focusing on: {task || "Resetting"}</h3>}

      <div className="relative mb-8">
        <div className="text-7xl font-black text-indigo-600 tabular-nums">
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        </div>
      </div>

      <div className="flex gap-4 w-full">
        <button onClick={toggleTimer} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-indigo-200 shadow-lg hover:bg-indigo-700">
          {isActive ? "Pause" : "Start Focus"}
        </button>
        <button onClick={resetTimer} className="px-6 py-4 bg-gray-300 text-gray-800 rounded-2xl font-bold hover:bg-gray-400">
          Reset
        </button>
      </div>
    </div>
  );
}
