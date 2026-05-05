import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Clock, Music, Heart, Zap, Coffee, CloudRain, Target } from "lucide-react";

// Assuming these imports remain the same
import Mascot from "../components/Mascot";
import Modal from "../components/Modal";
import Breathing from "../components/Breathing";
import GentleTimer from "../components/GentleTimer";
import Soundscape from "../components/Soundscape";
import Gratitude from "../components/Gratitude";

export default function ADHDWellnessHub() {
  const [mood, setMood] = useState(null);
  const [activeTool, setActiveTool] = useState(null);
  const [completedToday, setCompletedToday] = useState(0);

  // Invisible Global Audio Unlocker for seamless playback
  const unlockAudio = () => {
    const audio = new Audio();
    audio.play().then(() => {
      audio.pause();
      console.log("Audio Context Unlocked ✓");
    }).catch(() => {});
  };

  const MOODS = [
    { id: "racing", label: "Racing Thoughts", icon: Zap, color: "hover:bg-yellow-100 border-yellow-200" },
    { id: "stuck", label: "Executive Dysfunction", icon: Coffee, color: "hover:bg-blue-100 border-blue-200" },
    { id: "overwhelmed", label: "Sensory Overload", icon: CloudRain, color: "hover:bg-purple-100 border-purple-200" },
    { id: "bored", label: "Understimulated", icon: Target, color: "hover:bg-green-100 border-green-200" },
  ];

  const TOOL_MAP = {
    breathe: {
      title: "Mindful Breathing",
      component: <Breathing />,
      moods: ["racing", "overwhelmed"],
      tag: "30 Seconds"
    },
    timer: {
      title: "The 2-Minute 'Just Start'",
      component: <GentleTimer />,
      moods: ["stuck"],
      tag: "Dopamine Kick"
    },
    sound: {
      title: "Brown Noise / Focus",
      component: <Soundscape />,
      moods: ["overwhelmed", "bored"],
      tag: "Focus Audio"
    },
    gratitude: {
      title: "One Good Thing",
      component: <Gratitude />,
      moods: ["stuck", "bored"],
      tag: "Mood Lift"
    },
  };

  const recommendedToolId = Object.entries(TOOL_MAP).find(
    ([_, t]) => mood && t.moods.includes(mood)
  )?.[0];

  return (
    <div className="min-h-screen bg-[#FDFCFB] px-4 py-8 md:px-10">
      <div className="max-w-5xl mx-auto">
        
        {/* Progress Tracker - Gamification for Dopamine */}
        <div className="flex justify-between items-center mb-10 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 h-10 w-10 rounded-full flex items-center justify-center text-white font-bold">
              {completedToday}
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-bold">Daily Wins</p>
              <p className="text-sm font-medium text-gray-700">Great job showing up!</p>
            </div>
          </div>
          <Mascot size="sm" /> 
        </div>

        {/* Simplified Header */}
        <header className="mb-12">
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">
            How's your <span className="text-indigo-600">brain</span> right now?
          </h1>
        </header>

        {/* Functional Mood Selector */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {MOODS.map((m) => (
            <button
              key={m.id}
              onClick={() => setMood(m.id)}
              className={`flex flex-col items-center p-6 rounded-3xl border-2 transition-all duration-200 
                ${mood === m.id ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200" : `bg-white ${m.color}`}
              `}
            >
              <m.icon className={`mb-3 ${mood === m.id ? "text-indigo-600" : "text-gray-500"}`} size={28} />
              <span className={`text-sm font-bold ${mood === m.id ? "text-indigo-700" : "text-gray-600"}`}>
                {m.label}
              </span>
            </button>
          ))}
        </section>

        {/* Tool Recommendations with "One Primary Choice" */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-gray-800">Recommended for you:</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.entries(TOOL_MAP).map(([id, tool]) => {
              const isRecommended = id === recommendedToolId;
              const isIrrelevant = mood && !tool.moods.includes(mood);

              return (
                <motion.div
                  key={id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: isIrrelevant ? 0.4 : 1 }}
                  className={`relative overflow-hidden group rounded-3xl p-1 transition-all
                    ${isRecommended ? "bg-gradient-to-r from-indigo-500 to-purple-500 scale-[1.02] shadow-xl" : "bg-gray-200"}
                  `}
                >
                  <div className="bg-white rounded-[22px] p-6 h-full">
                    <div className="flex justify-between items-start mb-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest
                        ${isRecommended ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-500"}
                      `}>
                        {tool.tag}
                      </span>
                      {isRecommended && <span className="text-xl">✨</span>}
                    </div>
                    
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{tool.title}</h3>
                    
                    <button
                      onClick={() => {
                        unlockAudio(); // Unlock audio context before opening tool
                        setActiveTool(id);
                        setCompletedToday(prev => prev + 1);
                      }}
                      className={`w-full mt-4 py-4 rounded-2xl font-bold transition-all
                        ${isRecommended 
                          ? "bg-indigo-600 text-white hover:bg-indigo-700" 
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"}
                      `}
                    >
                      Start Now
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <footer className="mt-20 pb-10 text-center">
          <button 
            onClick={() => setMood(null)}
            className="text-gray-400 hover:text-indigo-600 text-sm font-medium transition-colors"
          >
            Clear selection & start over
          </button>
        </footer>
      </div>

      <AnimatePresence>
        {activeTool && (
          <Modal title={TOOL_MAP[activeTool].title} onClose={() => setActiveTool(null)}>
            {TOOL_MAP[activeTool].component}
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}