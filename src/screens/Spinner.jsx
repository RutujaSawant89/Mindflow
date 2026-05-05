// src/components/Spinner.jsx
import React from "react";

export default function Spinner({ size = 5, color = "text-white", label }) {
  const sizeClass = {
    4: "w-4 h-4",
    5: "w-5 h-5",
    6: "w-6 h-6",
    8: "w-8 h-8",
  }[size] || "w-5 h-5";

  return (
    <div className="flex items-center gap-2">
      <svg
        className={`${sizeClass} animate-spin ${color}`}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
      </svg>
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}
