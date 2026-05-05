// src/screens/Register.jsx
import React, { useState } from "react";
import { useAuth } from "./AuthContext.jsx";
import { useNavigate, Link } from "react-router-dom";

// ⚠️ IMPORTANT: Update this URL to match your backend's actual address
const API_URL = "http://localhost:5000"; // e.g., http://localhost:5000 or your deployed backend URL

export default function Register({ onSuccess }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const resp = await fetch(`${API_URL}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName, email, password }),
      });
      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({ detail: "Registration failed" }));
        throw new Error(errorData.detail || "Registration failed");
      }
      const data = await resp.json();
      
      // Auto-login after registration
      const loginResp = await fetch(`${API_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!loginResp.ok) {
        throw new Error("Registration successful, but auto-login failed. Please log in manually.");
      }
      const loginData = await loginResp.json();
      login(loginData.access_token, loginData.user);
      
      if (onSuccess) onSuccess();
      else navigate("/ques");
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-md border border-violet-100 p-5 space-y-4">
        <h2 className="text-xl font-semibold text-gray-800 text-center">
          Create an Account
        </h2>
        <p className="text-xs text-gray-500 text-center">
          Sign up to save your assessment results and track your progress.
        </p>

        {error && (
          <div className="text-xs bg-red-50 border border-red-100 text-red-600 rounded-md px-3 py-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-violet-400"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-violet-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-violet-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded-md bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-semibold shadow hover:brightness-105 transition disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <div className="text-center text-xs text-gray-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-violet-600 hover:text-violet-700 font-medium"
          >
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
