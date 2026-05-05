import React, { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Send } from "lucide-react";

const PROMPTS = ["A tasty food", "A kind person", "Small win", "Weather"];

export default function Gratitude() {
  const [gratitudes, setGratitudes] = useState([]);
  const [input, setInput] = useState("");

  const handleAdd = () => {
    if (input.trim()) {
      setGratitudes([...gratitudes, input]);
      setInput("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleAdd();
  };

  const addPrompt = (prompt) => {
    setInput(prompt + ": ");
  };

  return (
    <div className="p-6 space-y-6 max-w-md mx-auto">
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="text-5xl text-center"
      >
        💛
      </motion.div>

      <p className="text-center text-gray-600">
        What are you grateful for today?
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {PROMPTS.map(p => (
          <button 
            key={p} 
            onClick={() => addPrompt(p)}
            className="text-xs bg-pink-100 text-pink-700 px-3 py-1 rounded-full font-medium hover:bg-pink-200 transition"
          >
            + {p}
          </button>
        ))}
      </div>

      <div className="w-full flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Something you appreciate..."
          className="flex-1 px-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-400"
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleAdd}
          className="px-4 py-2 bg-pink-400 text-white rounded-full hover:bg-pink-500 transition"
        >
          <Send size={20} />
        </motion.button>
      </div>

      <div className="w-full space-y-3">
        {gratitudes.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-4 bg-gradient-to-r from-pink-50 to-rose-50 rounded-2xl flex items-start gap-3"
          >
            <Heart size={20} className="text-pink-400 mt-1 flex-shrink-0" />
            <p className="text-gray-700">{item}</p>
          </motion.div>
        ))}
      </div>

      {gratitudes.length > 0 && (
        <p className="text-sm text-gray-500 text-center">
          ✨ You've noted {gratitudes.length} thing{gratitudes.length !== 1 ? "s" : ""} you're grateful for
        </p>
      )}
    </div>
  );
}
