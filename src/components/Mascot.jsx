import React from "react";
import { motion } from "framer-motion";

export default function Mascot() {
  return (
    <motion.div
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 3, repeat: Infinity }}
      className="text-6xl"
    >
      ✨
    </motion.div>
  );
}
