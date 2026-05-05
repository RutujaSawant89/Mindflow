import React, { useState } from "react";
import { motion } from "framer-motion";
import { Play, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import brain from "/img/brain.png";
import triIcon from "/img/tri.png";
import sq from "/img/sq.png";
import fl from "/img/img2.png";
import lo from "/img/lo.png";

/* ---------------- Footer ---------------- */
function Footer() {
  return (
    <footer className="bg-[#FBF3EF] border-t border-[#E8DED8]">
      <div className="max-w-7xl mx-auto py-12 px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 text-[#5F6F73]">

          <div>
            <div className="flex items-center space-x-2 mb-4">
              <img src={brain} className="w-8 h-8" />
              <span className="font-extrabold tracking-wide text-[#3FA9A3] text-xl">
                MindFlow
              </span>
            </div>
            <p className="text-sm font-medium leading-relaxed">
              Empowering individuals and families to navigate ADHD with clarity and confidence.
            </p>
          </div>

          <div>
            <h3 className="font-bold mb-3 text-[#3FA9A3]">For Individuals</h3>
            <Link to="/ques" className="block font-medium hover:text-[#E86A4A]">
              Self Assessment
            </Link>
          </div>

          <div>
            <h3 className="font-bold mb-3 text-[#3FA9A3]">For Parents</h3>
            <Link to="/parent" className="block font-medium hover:text-[#E86A4A]">
              Child Assessment
            </Link>
          </div>

          <div>
            <h3 className="font-bold mb-3 text-[#3FA9A3]">Company</h3>
            <span className="block font-medium">Privacy Policy</span>
          </div>
        </div>

        <div className="mt-10 text-center text-sm font-medium text-[#8A9A9E]">
          © {new Date().getFullYear()} MindFlow. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

/* ---------------- Landing ---------------- */
export default function Landing() {
  const navigate = useNavigate();

  const handleSelf = () => navigate("/ques");
  const handleGuardian = () => navigate("/parent");

  return (
    <div className="min-h-screen w-full bg-[#FBF3EF] overflow-hidden">

      {/* NAVBAR */}
      <nav className="absolute top-0 left-0 w-full z-20 flex justify-between items-center px-6 md:px-16 py-6 text-sm">
        <div className="tracking-widest font-extrabold text-[#3FA9A3]">
          MINDFLOW
        </div>

        <div className="hidden md:flex gap-8 font-medium text-[#5F6F73]">
          <Link to="/" className="hover:text-[#E86A4A]">Home</Link>
          <Link to="/ques" className="hover:text-[#E86A4A]">Assessment</Link>
          <span className="border-b border-[#5F6F73] cursor-pointer">
            Login
          </span>
        </div>
      </nav>

      {/* ---------------- HERO ---------------- */}
      <section className="relative min-h-screen w-full overflow-hidden">

        {/* Background Image */}
        <motion.img
          src={lo}
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Subtle breathing effect */}
        <motion.div
          animate={{ scale: [0.98, 1.02, 0.98] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0"
        />

        {/* Center Content */}
        <div className="relative z-10 min-h-screen flex flex-col items-center justify-center text-center px-6">

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-tight text-[#2E2E2E]">
              Focus Isn’t Your Story
              <span className="block mt-2 text-[#3FA9A3] font-extrabold">
                Potential Is.
              </span>
            </h1>
          </motion.h1>

          <div className="mt-6 max-w-2xl text-[#5F6F73]">
  <p className="mt-4 text-sm sm:text-base font-medium leading-relaxed">
    You’re more than your symptoms — you’re resourceful, creative, and resilient.
  </p>
<br />
  <p className="mt-2  text-sm sm:text-base font-medium leading-relaxed">
    Let’s understand focus differently.
  </p>
</div>

          {/* CTA BUTTONS */}
          <div className="mt-12 flex flex-col sm:flex-row gap-4">

            <button
              onClick={handleSelf}
              className="flex items-center gap-3 px-10 py-4 rounded-sm
                         bg-[#E86A4A] text-white font-semibold tracking-wide
                         shadow-md hover:opacity-90 transition"
            >
              <Play className="w-5 h-5" />
              Let’s Talk
            </button>

            <button
              onClick={handleGuardian}
              className="flex items-center gap-3 px-10 py-4 rounded-sm
                         border border-[#E86A4A]
                         text-[#E86A4A] font-semibold
                         hover:bg-[#E86A4A] hover:text-white transition"
            >
              <User className="w-5 h-5" />
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* INFO SECTION */}
      <section className="bg-white py-16 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">

          {[triIcon, fl, sq].map((img, i) => (
            <div
              key={i}
              className="text-center p-6 border border-[#E8DED8] rounded-xl"
            >
              <img src={img} className="mx-auto w-28 h-24 object-contain" />
              <p className="mt-4 text-sm font-medium text-[#5F6F73]">
                Research-backed insights that turn ADHD challenges into strengths.
              </p>
            </div>
          ))}

        </div>
      </section>

      <Footer />
    </div>
  );
}
