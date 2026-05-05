// src/screens/Profile.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export default function Profile() {
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openReportId, setOpenReportId] = useState(null);

  const authHeaders = useMemo(() => {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }, [token]);

  useEffect(() => {
    let alive = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const resp = await fetch("/api/reports", { headers: authHeaders });
        if (!resp.ok) {
          const txt = await resp.text().catch(() => "");
          throw new Error(txt || `Failed to load reports (${resp.status})`);
        }
        const data = await resp.json();
        if (!alive) return;
        setReports(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!alive) return;
        setError(e?.message || "Failed to load profile");
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, [authHeaders]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-purple-100 py-6 px-3 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="bg-white rounded-2xl shadow-md border border-violet-100 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Your Profile</h1>
            <div className="text-sm text-gray-600 mt-1">
              <div>
                <span className="font-medium">Name:</span> {user?.full_name || "—"}
              </div>
              <div>
                <span className="font-medium">Email:</span> {user?.email || "—"}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => navigate("/ques")}
              className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 transition"
            >
              New Assessment
            </button>
            <button
              onClick={() => {
                logout();
                navigate("/");
              }}
              className="px-4 py-2 rounded-lg bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-violet-100 p-4 sm:p-6">
          <h2 className="text-lg font-semibold text-gray-900">Saved Reports</h2>
          <p className="text-xs text-gray-500 mt-1">
            Each completed assessment is saved here under your account.
          </p>

          {loading && (
            <div className="mt-4 text-sm text-gray-600">Loading your reports…</div>
          )}

          {error && (
            <div className="mt-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          {!loading && !error && reports.length === 0 && (
            <div className="mt-4 text-sm text-gray-600">
              No reports yet. Take your first assessment to see it here.
            </div>
          )}

          {!loading && !error && reports.length > 0 && (
            <div className="mt-4 space-y-3">
              {reports.map((r) => {
                const isOpen = openReportId === r.report_id;
                const created = r.created_at ? new Date(r.created_at).toLocaleString() : "—";
                const qCount = Object.keys(r?.questionnaire?.items || {}).length;

                return (
                  <div
                    key={r.report_id}
                    className="border border-gray-100 rounded-xl p-3 sm:p-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">
                          Report #{r.report_id}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          Created: {created} • Questions: {qCount}
                        </div>
                      </div>
                      <button
                        onClick={() => setOpenReportId(isOpen ? null : r.report_id)}
                        className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition self-start sm:self-auto"
                      >
                        {isOpen ? "Hide details" : "View details"}
                      </button>
                    </div>

                    {isOpen && (
                      <div className="mt-3 grid grid-cols-1 gap-3">
                        <div>
                          <div className="text-xs font-semibold text-gray-700 mb-1">
                            Questionnaire (raw)
                          </div>
                          <pre className="text-[11px] leading-snug bg-gray-50 border border-gray-100 rounded-lg p-3 overflow-auto max-h-64">
{JSON.stringify(r.questionnaire, null, 2)}
                          </pre>
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-gray-700 mb-1">
                            Games (raw)
                          </div>
                          <pre className="text-[11px] leading-snug bg-gray-50 border border-gray-100 rounded-lg p-3 overflow-auto max-h-64">
{JSON.stringify(r.games, null, 2)}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
