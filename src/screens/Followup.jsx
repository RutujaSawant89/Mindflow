import React, { useState, useEffect, useRef } from "react";
import Lottie from "lottie-react";
import { motion } from "framer-motion";
// adjust Lottie paths as needed
import anim1 from "../images/1.json";
import anim2 from "../images/2.json";
import anim3 from "../images/3.json";
import anim4 from "../images/4.json";

/* small mascot + preview helpers kept inline */
const LOTTIES = [anim1, anim2, anim3, anim4];

function Mascot({ size = 56 }) {
  return (
    <motion.div animate={{ rotate: [0, -5, 5, 0] }} transition={{ duration: 2.2, loop: Infinity }} className="inline-block">
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden>
        <rect x="6" y="18" width="68" height="50" rx="14" fill="#FFF" stroke="#F1F5FF" strokeWidth="1" />
        <g transform="translate(20,22)">
          <ellipse cx="20" cy="18" rx="18" ry="16" fill="#F8FAFF" />
          <circle cx="12" cy="16" r="2.2" fill="#7C3AED" />
          <circle cx="28" cy="16" r="2.2" fill="#7C3AED" />
          <path d="M8 26c2 3 20 3 24 0" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    </motion.div>
  );
}

function CreativePreview({ idx = 0, size = 64 }) {
  const anim = LOTTIES[idx % LOTTIES.length];
  return (
    <div style={{ width: size, height: size, borderRadius: 12, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {anim ? <Lottie animationData={anim} loop style={{ width: "100%", height: "100%" }} /> : null}
    </div>
  );
}

function makeOneLine(summaryObj = {}) {
  if (typeof summaryObj.clinicianSummary === "string" && summaryObj.clinicianSummary.trim().length > 10) {
    const s = summaryObj.clinicianSummary.trim();
    const first = s.split(".")[0].trim();
    return first.length > 8 ? first + "." : s.slice(0, 120) + (s.length > 120 ? "…" : "");
  }
  const total = summaryObj.severity || (summaryObj.interpretation && summaryObj.interpretation.total && summaryObj.interpretation.total.label) || summaryObj.total || "low";
  const partA = summaryObj.partA || (summaryObj.interpretation && summaryObj.interpretation.partA && summaryObj.interpretation.partA.label) || "variable attention";
  return `Brief screening indicates ${String(total).toLowerCase()} symptoms; attention noted as ${String(partA).toLowerCase()}.`;
}

function inferSeverity(summaryObj = {}) {
  const raw =
    (summaryObj.severity && String(summaryObj.severity)) ||
    (summaryObj.interpretation && summaryObj.interpretation.total && String(summaryObj.interpretation.total.label)) ||
    (typeof summaryObj.total === "number" ? String(summaryObj.total) : null);

  if (!raw) return "low";
  const r = String(raw).toLowerCase();
  if (r.includes("very high") || r.includes("extreme") || r.includes("severe") || Number(raw) >= 55) return "severe";
  if (r.includes("high") || Number(raw) >= 40) return "moderate";
  if (r.includes("mild") || Number(raw) >= 25) return "mild";
  return "low";
}

/** severity-aware tool suggestions */
function suggestTools(summaryObj = {}) {
  const sev = inferSeverity(summaryObj);

  const pools = {
    severe: [
      { title: "Professional Evaluation", short: "Share your report and seek clinician assessment", why: "Screening-level concerns benefit from clinical input for diagnosis and treatment planning.", animIdx: 2, action: "eval" },
      { title: "Structured Behaviour Plan", short: "Daily routines with clear triggers, step-by-step lists and visible schedules", why: "External structure reduces cognitive load and increases predictability.", animIdx: 1, action: "planner" },
      { title: "Micro-task Planner", short: "Break tasks into 5–15 minute actionable subtasks + alarms", why: "Helps with initiation, working memory and follow-through.", animIdx: 1, action: "checklist" },
      { title: "Small Wins Tracker", short: "Record 1–2 small wins daily", why: "Builds positive reinforcement and motivation.", animIdx: 0, action: "wins" },
    ],
    moderate: [
      { title: "50/10 Focus Blocks", short: "Structured work blocks with breaks (50/10 or 25/5)", why: "Sustains attention without burning out.", animIdx: 2, action: "pomodoro" },
      { title: "Environment Optimization", short: "Reduce distractions — single-tasking, DND phone", why: "Decreases attention drift and interruptions.", animIdx: 3, action: "tips" },
      { title: "Weekly Planning Ritual", short: "15–20 minute weekly planning + time-blocking", why: "Keeps priorities visible and prevents last-minute stress.", animIdx: 3, action: "planner" },
      { title: "Small Wins Tracker", short: "Record 1–2 small wins daily", why: "Builds momentum.", animIdx: 0, action: "wins" },
    ],
    mild: [
      { title: "Daily Focus Ritual", short: "One priority + 10-minute focused sprint", why: "Reduces decision friction and builds a predictable start habit.", animIdx: 0, action: "pomodoro" },
      { title: "Weekly Planning Ritual", short: "15–20 minute weekly planning + time-blocking", why: "Prevents last-minute stress and keeps priorities visible.", animIdx: 3, action: "planner" },
      { title: "Simple Tools", short: "One to-do list + Pomodoro timer + notes capture", why: "Externalizing tasks reduces mental clutter and boosts follow-through.", animIdx: 1, action: "checklist" },
      { title: "Small Wins Tracker", short: "Record 1–2 small wins daily", why: "Builds positive reinforcement.", animIdx: 0, action: "wins" },
    ],
    low: [
      { title: "Weekly Planning Ritual", short: "15–20 minute weekly planning + time-blocking", why: "Keeps priorities visible and prevents last-minute stress.", animIdx: 3, action: "planner" },
      { title: "Simple Tools", short: "One to-do list + Pomodoro timer + notes capture", why: "Externalizing tasks reduces mental clutter and boosts follow-through.", animIdx: 1, action: "checklist" },
      { title: "Small Wins Tracker", short: "Record 1–2 small wins daily", why: "Builds positive reinforcement and motivation.", animIdx: 0, action: "wins" },
      { title: "Occasional Focus Sprints", short: "10–20 minute focused sessions for high-priority tasks", why: "Tactical support without heavy structure.", animIdx: 2, action: "pomodoro" },
    ],
  };

  return pools[sev] || pools.low;
}

/* ----------------- FALLBACK UIs (lightweight) ----------------- */

function PomodoroModal({ minutes = 10, onClose }) {
  const totalSeconds = Math.max(1, Math.round(minutes * 60));
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [running, setRunning] = useState(true);
  const ref = useRef(null);

  useEffect(() => {
    if (running) {
      ref.current = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    }
    return () => clearInterval(ref.current);
  }, [running]);

  useEffect(() => {
    if (secondsLeft === 0) {
      setRunning(false);
      // small visual cue could be added
    }
  }, [secondsLeft]);

  function reset() {
    clearInterval(ref.current);
    setSecondsLeft(totalSeconds);
    setRunning(false);
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", padding: 18, borderRadius: 12, width: 360 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 800 }}>Pomodoro</div>
        <div style={{ fontSize: 12, color: "#64748b" }}>{minutes}-minute</div>
      </div>
      <div style={{ fontSize: 40, fontWeight: 800, marginTop: 16, textAlign: "center" }}>
        {mm}:{ss}
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 12 }}>
        <button onClick={() => setRunning((r) => !r)} style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: "#7c3aed", color: "white" }}>
          {running ? "Pause" : "Start"}
        </button>
        <button onClick={reset} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #e6eef7", background: "white" }}>
          Reset
        </button>
        <button onClick={onClose} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #e6eef7", background: "white" }}>
          Close
        </button>
      </div>
    </div>
  );
}

function PlannerModal({ initial = {}, onClose }) {
  const [title, setTitle] = useState(initial.title || "");
  const [notes, setNotes] = useState(initial.notes || "");
  const [saved, setSaved] = useState(false);

  return (
    <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", padding: 18, borderRadius: 12, width: 520 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 800 }}>Weekly Planner</div>
        <div style={{ fontSize: 12, color: "#64748b" }}>Quick plan</div>
      </div>

      <div style={{ marginTop: 12 }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Plan title (e.g., Weekly priorities)" style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #eef2ff" }} />
      </div>
      <div style={{ marginTop: 12 }}>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={6} placeholder="Notes, time blocks, or steps..." style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #eef2ff" }} />
      </div>

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
        <button onClick={() => { setSaved(true); }} style={{ padding: "8px 12px", borderRadius: 8, background: "#e6eef7", border: "none" }}>
          Save (in-memory)
        </button>
        <button onClick={() => { navigator.clipboard?.writeText(`${title}\n\n${notes}`); }} style={{ padding: "8px 12px", borderRadius: 8, background: "#fff", border: "1px solid #e6eef7" }}>
          Copy
        </button>
        <button onClick={onClose} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #e6eef7", background: "#fff" }}>
          Close
        </button>
      </div>

      {saved && <div style={{ marginTop: 10, color: "#059669", fontSize: 13 }}>Saved locally (in-memory). You can copy or export it.</div>}
    </div>
  );
}

function ChecklistModal({ initial = [], onClose }) {
  const [items, setItems] = useState(initial);
  const [text, setText] = useState("");

  function add() {
    if (!text.trim()) return;
    setItems((s) => [...s, { id: Date.now(), text: text.trim(), done: false }]);
    setText("");
  }
  function toggle(id) {
    setItems((s) => s.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  }

  return (
    <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", padding: 18, borderRadius: 12, width: 420 }}>
      <div style={{ fontWeight: 800 }}>Micro-task Planner</div>
      <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a task (e.g., 'Write intro')" style={{ flex: 1, padding: 8, borderRadius: 8, border: "1px solid #eef2ff" }} />
        <button onClick={add} style={{ padding: "8px 12px", borderRadius: 8, background: "#7c3aed", color: "white" }}>Add</button>
      </div>
      <div style={{ marginTop: 12 }}>
        {items.map((it) => (
          <div key={it.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, borderRadius: 8, border: "1px solid #f1f5f9", marginBottom: 8 }}>
            <div style={{ textDecoration: it.done ? "line-through" : "none" }}>{it.text}</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => toggle(it.id)} style={{ padding: "6px 8px", borderRadius: 8, border: "none", background: it.done ? "#10b981" : "#e6eef7", color: it.done ? "#fff" : "#0f172a" }}>
                {it.done ? "Done" : "Mark"}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
        <button onClick={onClose} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #e6eef7", background: "#fff" }}>Close</button>
      </div>
    </div>
  );
}

function EvalModal({ onClose, summary }) {
  return (
    <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", padding: 18, borderRadius: 12, width: 520 }}>
      <div style={{ fontWeight: 800 }}>Professional Evaluation</div>
      <div style={{ marginTop: 10, color: "#475569" }}>
        This suggests sharing a concise summary with a clinician. Use the text below and attach your report.
      </div>
      <textarea readOnly value={`Please review this screening: severity=${summary.severity || summary.total || "n/a"}\n\n${summary.clinicianSummary || ""}`} rows={6} style={{ marginTop: 10, width: "100%", padding: 10, borderRadius: 8, border: "1px solid #eef2ff" }} />
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 10 }}>
        <button onClick={() => { navigator.clipboard?.writeText(summary.clinicianSummary || ""); }} style={{ padding: "8px 12px", borderRadius: 8, background: "#e6eef7", border: "none" }}>
          Copy
        </button>
        <button onClick={onClose} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #e6eef7", background: "#fff" }}>
          Close
        </button>
      </div>
    </div>
  );
}

/* ----------------- MAIN COMPONENT ----------------- */

/**
 * Props added (optional):
 *  - onStartPomodoro(minutes)
 *  - onOpenPlanner(initial)
 *  - onOpenChecklist(initialItems)
 *  - onRequestEval(summary)
 */
export default function SummaryPopup({ summary = {}, onStartPomodoro, onOpenPlanner, onOpenChecklist, onRequestEval }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snapshot, setSnapshot] = useState(makeOneLine(summary));
  const [fullSummary, setFullSummary] = useState(summary.clinicianSummary || "");
  const [tools, setTools] = useState(suggestTools(summary));
  const [error, setError] = useState(null);

  // which small tool modal is active: { type: 'pomodoro'|'planner'|'checklist'|'eval'|'wins'|'tips', payload }
  const [activeTool, setActiveTool] = useState(null);

  useEffect(() => {
    setSnapshot(makeOneLine(summary));
    setFullSummary(summary.clinicianSummary || "");
    setTools(suggestTools(summary));
  }, [summary]);

  useEffect(() => {
    // auto-open and run refine on mount
    setOpen(true);
    const t = setTimeout(() => {
      runRefine();
    }, 120);
    return () => clearTimeout(t);
  }, []);

  async function runRefine() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("http://127.0.0.1:4000/followup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionnaireSummary: summary }),
      });
      if (!res.ok) throw new Error("server");
      const data = await res.json();
      const cs = data?.clinicianSummary || data?.summary || "";
      setFullSummary(cs);
      setSnapshot(makeOneLine({ ...summary, clinicianSummary: cs }));
      setTools(suggestTools({ ...summary, clinicianSummary: cs }));
    } catch (e) {
      setError("AI service unavailable — showing a generated snapshot and suggested activities.");
      setTools(suggestTools(summary));
    } finally {
      setLoading(false);
    }
  }

  function handleToolClick(action) {
    // prefer parent callbacks (if provided)
    if (action === "pomodoro") {
      if (typeof onStartPomodoro === "function") return onStartPomodoro(10);
      return setActiveTool({ type: "pomodoro", payload: { minutes: 10 } });
    }
    if (action === "planner") {
      if (typeof onOpenPlanner === "function") return onOpenPlanner({});
      return setActiveTool({ type: "planner", payload: {} });
    }
    if (action === "checklist") {
      if (typeof onOpenChecklist === "function") return onOpenChecklist([]);
      return setActiveTool({ type: "checklist", payload: [] });
    }
    if (action === "eval") {
      if (typeof onRequestEval === "function") return onRequestEval(summary);
      return setActiveTool({ type: "eval", payload: summary });
    }
    if (action === "wins") {
      // small internal quick modal to add wins; reuse planner for simplicity
      return setActiveTool({ type: "planner", payload: { title: "Small wins", notes: "Record 1–2 small wins daily" } });
    }
    if (action === "tips") {
      // show tiny tips modal (re-using planner UI or a simple box)
      return setActiveTool({ type: "tips", payload: null });
    }
    // fallback: no-op
  }

  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(10,11,13,0.45)",
      }}
      onClick={() => setOpen(false)}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        style={{
          width: "min(920px, 94%)",
          background: "#fff",
          borderRadius: 14,
          padding: 18,
          boxShadow: "0 30px 80px rgba(6,8,23,0.2)",
          maxHeight: "88vh",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ width: 64, height: 64, borderRadius: 12, background: "#fbfbff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Mascot size={48} />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#0f172a" }}>AI Snapshot</div>
              <div style={{ fontSize: 13, color: "#475569", marginTop: 6 }}>One-line summary and practical activities based on severity.</div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          {loading ? (
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 48, height: 48, borderRadius: 10, background: "#f3f4ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "inset 0 -4px 8px rgba(99,102,241,0.06)" }}>
                  <svg viewBox="0 0 24 24" width="18" height="18" style={{ animation: "spin 900ms linear infinite" }}>
                    <path d="M12 2v4" stroke="#6d28d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none"></path>
                    <circle cx="12" cy="12" r="9" stroke="#c7b7ff" strokeWidth="1.6" fill="none" />
                  </svg>
                </div>
              </div>
              <div>
                <div style={{ fontWeight: 700, color: "#0f172a" }}>Refining snapshot…</div>
                <div style={{ fontSize: 13, color: "#64748b", marginTop: 6 }}>The AI will summarize and suggest tailored activities.</div>
              </div>
            </div>
          ) : (
            <>
              {error && <div style={{ fontSize: 13, color: "#b91c1c", marginBottom: 10 }}>{error}</div>}

              {/* Snapshot box */}
              <div style={{ marginTop: 6, borderRadius: 10, border: "1px solid #eef2ff", padding: 14, background: "#fbfbff" }}>
                <div style={{ fontSize: 13, color: "#6b7280" }}>Snapshot</div>
                <div style={{ marginTop: 8, fontSize: 16, fontWeight: 800, color: "#0f172a" }}>{snapshot}</div>
                {fullSummary ? <div style={{ marginTop: 8, fontSize: 13, color: "#475569" }}>{fullSummary.split("\n").slice(0, 2).join(" ").slice(0, 250)}{fullSummary.length > 250 ? "…" : ""}</div> : null}
              </div>

              {/* Tools grid */}
              <div style={{ marginTop: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontWeight: 800, color: "#0f172a" }}>Recommended activities</div>
                  <div style={{ fontSize: 13, color: "#64748b" }}>Tap a card to open the activity</div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12, marginTop: 12 }}>
                  {tools.map((t) => (
                    <motion.div
                      key={t.title}
                      whileHover={{ y: -6 }}
                      onClick={() => handleToolClick(t.action)}
                      style={{ cursor: "pointer", background: "#fff", borderRadius: 10, padding: 14, border: "1px solid #eef2ff", display: "flex", gap: 12, alignItems: "flex-start" }}
                    >
                      <div style={{ width: 68, height: 68, borderRadius: 10, background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <CreativePreview idx={t.animIdx} size={64} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                          <div style={{ fontWeight: 800, color: "#0f172a" }}>{t.title}</div>
                        </div>
                        <div style={{ marginTop: 6, color: "#475569", fontSize: 13 }}>{t.short}</div>
                        <div style={{ marginTop: 8, fontSize: 12, color: "#6b7280" }}><strong>Why this helps:</strong> {t.why}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Render small fallback modals for specific tools */}
        {activeTool?.type === "pomodoro" && (
          <div style={{ marginTop: 16, display: "flex", justifyContent: "center" }}>
            <PomodoroModal minutes={activeTool.payload.minutes || 10} onClose={() => setActiveTool(null)} />
          </div>
        )}
        {activeTool?.type === "planner" && (
          <div style={{ marginTop: 16, display: "flex", justifyContent: "center" }}>
            <PlannerModal initial={activeTool.payload || {}} onClose={() => setActiveTool(null)} />
          </div>
        )}
        {activeTool?.type === "checklist" && (
          <div style={{ marginTop: 16, display: "flex", justifyContent: "center" }}>
            <ChecklistModal initial={activeTool.payload || []} onClose={() => setActiveTool(null)} />
          </div>
        )}
        {activeTool?.type === "eval" && (
          <div style={{ marginTop: 16, display: "flex", justifyContent: "center" }}>
            <EvalModal summary={activeTool.payload || {}} onClose={() => setActiveTool(null)} />
          </div>
        )}
        {activeTool?.type === "tips" && (
          <div style={{ marginTop: 16, display: "flex", justifyContent: "center" }}>
            <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", padding: 18, borderRadius: 12, width: 420 }}>
              <div style={{ fontWeight: 800 }}>Environment Tips</div>
              <ul style={{ marginTop: 10, color: "#475569" }}>
                <li>Use a single tab / one-app focus window.</li>
                <li>Turn phone to DND for focused blocks.</li>
                <li>Keep a visible checklist and set a visible alarm.</li>
              </ul>
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
                <button onClick={() => setActiveTool(null)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #e6eef7", background: "#fff" }}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
