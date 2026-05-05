// webpage/src/screens/Landing.jsx
import React, { useState } from "react";
import Lottie from "lottie-react";
import { Play, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import animationData from "../images/land.json";
import brain from "/img/brain.png";
import triIcon from "/img/tri.png";
import sq from "/img/sq.png";
import fl from "/img/img2.png";

// ---------------- Footer (now in same file) ----------------
function Footer() {
  return (
    <footer className="bg-[#FBF3EF] border-t border-gray-200">
      <div className="max-w-7xl mx-auto py-12 px-6 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand & Mission */}
          <div className="col-span-1 md:col-span-2 lg:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <img src={brain} alt="MindFlow Logo" className="w-8 h-8" />
              <span className="font-black bg-gradient-to-r from-blue-400 via-blue-600 to-blue-500 bg-clip-text text-transparent text-2xl">
                MindFlow
              </span>
            </div>
            <p className="text-gray-600 text-sm">
              Empowering individuals and families to navigate ADHD with clarity and confidence.
              Your path to focus starts here.
            </p>
          </div>

          {/* Column 2: For Individuals */}
          <div>
            <h3 className="font-bold text-gray-900 mb-4 tracking-wide">
              For Individuals
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/ques"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Take Self-Assessment
                </Link>
              </li>
              <li>
                <Link
                  to="/tools"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Personal Growth Tools
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: For Parents */}
          <div>
            <h3 className="font-bold text-gray-900 mb-4 tracking-wide">
              For Parents
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/parent"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Child Assessment
                </Link>
              </li>
              <li>
                <Link
                  to="/doctor"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Help &amp; Guidance
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Company */}
          <div>
            <h3 className="font-bold text-gray-900 mb-4 tracking-wide">
              Company
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Work With Us
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section: Disclaimer & Copyright */}
        <div className="mt-12 pt-8 border-t border-gray-200 text-center">
          <p className="text-sm text-gray-500 max-w-3xl mx-auto">
            <strong className="font-semibold text-gray-700">Disclaimer:</strong>{" "}
            MindFlow provides analysis and insights based on user input. It is an
            informational tool, not a substitute for a professional medical diagnosis.
            Please consult with a qualified healthcare provider for any health concerns.
          </p>
          <p className="mt-6 text-sm text-gray-500">
            &copy; {new Date().getFullYear()} MindFlow. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

// ---------------- Landing Page ----------------
export default function Landing() {
  const navigate = useNavigate();
  const { token, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelf = () => navigate("/ques");
  const handleGuardian = () => navigate("/parent");
  const handleLogin = () => navigate("/login");
  const handleProfile = () => navigate("/profile");

  return (
    <div className="min-h-screen w-full bg-[#FBF3EF] overflow-hidden">
      {/* Navigation */}
      <nav className="sticky top-0 z-30 bg-[#FBF3EF] backdrop-blur-md border-b border-gray-100">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <img src={brain} alt="MindFlow logo" className="w-[60px] h-[60px] sm:w-[60px] sm:h-[60px] max-w-none" />
            <div>
              <span className="font-extrabold bg-gradient-to-r from-blue-500 via-indigo-600 to-sky-600 bg-clip-text text-transparent text-xl sm:text-2xl md:text-3xl">
                MINDFLOW
              </span>
              <div className="text-[10px] sm:text-xs text-gray-500">
                Focus • Clarity • Growth
              </div>
            </div>
          </div>

          {/* Desktop links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-sm text-gray-600 hover:text-violet-600">
              Home
            </Link>
            <Link
              to="/ques"
              className="text-sm text-gray-600 hover:text-violet-600"
            >
              Assessment
            </Link>
            {token ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleProfile}
                  className="ml-2 hidden sm:inline-flex items-center px-4 py-1 rounded-md bg-white border border-gray-200 text-gray-800 font-medium shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-blue-200"
                >
                  Profile
                </button>
                <button
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                  className="hidden sm:inline-flex items-center px-4 py-1 rounded-md bg-gradient-to-r from-blue-500 to-blue-800 text-white font-medium shadow-md hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-blue-200"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="ml-2 hidden sm:inline-flex items-center px-4 py-1 rounded-md bg-gradient-to-r from-blue-500 to-blue-800 text-white font-medium shadow-md hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-blue-200"
              >
                Login
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md border border-gray-200 bg-[#FBF3EF] shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation"
          >
            <div className="space-y-1">
              <span className="block h-0.5 w-5 bg-gray-700" />
              <span className="block h-0.5 w-5 bg-gray-700" />
              <span className="block h-0.5 w-5 bg-gray-700" />
            </div>
          </button>
        </div>

        {/* Mobile nav dropdown */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-100 bg-[#FBF3EF]">
            <div className="px-4 py-3 space-y-2">
              <Link
                to="/"
                className="block text-sm text-gray-700 py-1"
                onClick={() => setMobileOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/ques"
                className="block text-sm text-gray-700 py-1"
                onClick={() => setMobileOpen(false)}
              >
                Assessment
              </Link>
              {token ? (
                <>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      handleProfile();
                    }}
                    className="mt-2 w-full inline-flex items-center justify-center px-4 py-2 rounded-md bg-white border border-gray-200 text-gray-800 text-sm font-medium shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  >
                    Profile
                  </button>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                      navigate("/");
                    }}
                    className="w-full inline-flex items-center justify-center px-4 py-2 rounded-md bg-gradient-to-r from-blue-500 to-blue-800 text-white text-sm font-medium shadow-md hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogin();
                  }}
                  className="mt-2 w-full inline-flex items-center justify-center px-4 py-2 rounded-md bg-gradient-to-r from-blue-500 to-blue-800 text-white text-sm font-medium shadow-md hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="px-4 sm:px-6 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 lg:gap-10 items-center">
          {/* Left */}
          <div className="space-y-12 sm:space-y-9 lg:pr-12">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.4rem] font-extrabold leading-tight tracking-tight">
              <span className="block">
                Focus Isn’t Your Story{" "}
              </span>
              <span className="bg-gradient-to-r from-blue-700 via-indigo-700 to-sky-600 bg-clip-text text-transparent">
                Potential Is.
              </span>
            </h1>

            <p className="text-gray-700 text-sm sm:text-base md:text-lg max-w-xl">
              You’re more than your symptoms — you’re resourceful, creative, and resilient.<br></br>
              Let’s discover a path to thriving with ADHD using research-backed assessments and
              warm guidance.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <button
                onClick={handleSelf}
                aria-label="Start self assessment"
                className="group relative flex items-center gap-3 px-5 py-3 sm:px-6 sm:py-3 rounded-full bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-semibold shadow-2xl transform transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-200"
              >
                <div className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 bg-white/10 rounded-full">
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <div className="text-left">
                  <div className="text-xs sm:text-sm">Start</div>
                  <div className="text-sm sm:text-base font-bold">Self Assessment</div>
                </div>
              </button>

              <button
                onClick={handleGuardian}
                aria-label="Start assessment as a guardian"
                className="group relative flex items-center gap-3 px-4 py-3 sm:px-5 sm:py-3 rounded-full bg-white border border-gray-200 text-gray-800 font-semibold shadow hover:shadow-lg transform transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-indigo-100"
              >
                <div className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 bg-indigo-50 rounded-full">
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
                </div>
                <div className="text-left">
                  <div className="text-xs text-gray-500">Proceed as</div>
                  <div className="text-sm sm:text-base font-bold">A Guardian</div>
                </div>
              </button>
            </div>

            <div className="text-xs sm:text-sm text-gray-500 mt-2 sm:mt-3">
              Not sure which to pick? Choose "Self Assessment" if you're taking it for yourself —
              otherwise pick "A Guardian" to answer on behalf of someone.
            </div>
          </div>

          {/* Right - Lottie */}
          <div className="relative flex justify-center lg:justify-end mt-6 lg:mt-0">
            <Lottie
              animationData={animationData}
              autoplay
              loop
              className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg h-auto"
            />

            {/* <div className="absolute -top-4 -left-4 sm:-top-6 sm:-left-6 w-8 h-8 sm:w-10 sm:h-10 bg-yellow-300 rounded-full opacity-90 animate-bounce" />
            <div className="absolute -bottom-6 -right-6 sm:-bottom-8 sm:-right-8 w-10 h-10 sm:w-12 sm:h-12 bg-pink-300 rounded-full opacity-80 animate-pulse" /> */}
          </div>
        </div>
      </section>

      {/* Info section */}
      <section className="bg-[#FBF3EF] py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
              Understanding ADHD: a brain-based condition that affects focus, self-control,

              and activity levels.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="text-center space-y-3 sm:space-y-4 p-5 sm:p-6 rounded-xl border border-gray-100 shadow-sm">
              <img
                src={triIcon}
                alt="What ADHD means"
                className="mx-auto w-24 h-20 sm:w-28 sm:h-24 object-contain"
              />
              <h3 className="font-semibold text-sm sm:text-base">What ADHD Means</h3>
              <p className="text-xs sm:text-sm text-gray-600">
                ADHD (Attention-Deficit/Hyperactivity Disorder) is a brain-based condition that
                impacts attention, self-control, and activity levels. Learn how it influences
                daily functioning.
              </p>
            </div>

            <div className="text-center space-y-3 sm:space-y-4 p-5 sm:p-6 rounded-xl border border-gray-100 shadow-sm">
              <img
                src={fl}
                alt="Types of ADHD"
                className="mx-auto w-24 h-20 sm:w-28 sm:h-24 object-contain"
              />
              <h3 className="font-semibold text-sm sm:text-base">Types &amp; Symptoms</h3>
              <p className="text-xs sm:text-sm text-gray-600">
                Explore Inattentive, Hyperactive-Impulsive, and Combined types — and the unique
                signs of each.
              </p>
            </div>

            <div className="text-center space-y-3 sm:space-y-4 p-5 sm:p-6 rounded-xl border border-gray-100 shadow-sm">
              <img
                src={sq}
                alt="ADHD insights"
                className="mx-auto w-24 h-20 sm:w-28 sm:h-24 object-contain"
              />
              <h3 className="font-semibold text-sm sm:text-base">Support &amp; Insights</h3>
              <p className="text-xs sm:text-sm text-gray-600">
                Get a breakdown of patterns, triggers, and practical tools that help convert
                challenges into strengths.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer now part of this page */}
      <Footer />

      {/* floating quick action */}
      {/* <div className="fixed bottom-4 right-4 md:bottom-8 md:right-8 z-20">
        <button
          aria-label="quick help"
          className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-white shadow-lg flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-blue-100"
        >
          <div className="w-3 h-3 md:w-3.5 md:h-3.5 bg-gray-400 rounded-full" />
        </button>
      </div> */}
    </div>
  );
}
