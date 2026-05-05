// src/screens/DetailedAnalysis.jsx
import React, { useEffect, useState } from "react";
import { FileText, Activity, CheckCircle, AlertTriangle } from "lucide-react";
import Followup from "./Followup";

/* ---------- helpers ---------- */
function severityLevel(total) {
  if (total >= 55) return "Severe";
  if (total >= 40) return "Moderate";
  if (total >= 25) return "Mild";
  return "Low";
}

function SeverityBadge({ level }) {
  const lvl = (level || "Low").toLowerCase();
  const base =
    "inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold px-2.5 py-0.5 rounded-full";
  if (lvl === "severe") {
    return (
      <span
        className={`${base} bg-red-50 text-red-700 border border-red-200 shadow-sm`}
      >
        Severe
      </span>
    );
  }
  if (lvl === "moderate") {
    return (
      <span
        className={`${base} bg-orange-50 text-orange-700 border border-orange-200 shadow-sm`}
      >
        Moderate
      </span>
    );
  }
  if (lvl === "mild") {
    return (
      <span
        className={`${base} bg-amber-50 text-amber-700 border border-amber-200 shadow-sm`}
      >
        Mild
      </span>
    );
  }
  return (
    <span
      className={`${base} bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm`}
    >
      Low
    </span>
  );
}

function ScoreTile({ label, value, sub, highlight }) {
  const borderClass =
    highlight === "Severe"
      ? "border-red-200 shadow-[0_10px_30px_rgba(248,113,113,0.25)]"
      : highlight === "Moderate"
      ? "border-orange-200 shadow-[0_10px_30px_rgba(251,146,60,0.2)]"
      : highlight === "Mild"
      ? "border-amber-200 shadow-[0_10px_30px_rgba(245,158,11,0.18)]"
      : "border-gray-100 shadow-[0_8px_24px_rgba(148,163,184,0.18)]";

  return (
    <div className={`flex-1 bg-white rounded-2xl p-3 sm:p-4 border ${borderClass} min-w-0`}>
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] sm:text-xs font-medium text-gray-500 break-words">
          {label}
        </div>
        {highlight && <SeverityBadge level={highlight} />}
      </div>
      <div className="mt-2 sm:mt-3 text-xl sm:text-2xl font-semibold text-gray-900">
        {value}
      </div>
      {sub && (
        <div className="text-[11px] sm:text-xs text-gray-400 mt-1 leading-snug">
          {sub}
        </div>
      )}
    </div>
  );
}

function MiniBar({ pct, label }) {
  const safe = Math.max(0, Math.min(100, Math.round(pct || 0)));
  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-[11px] sm:text-xs text-gray-500">
        <span className="truncate">{label}</span>
        <span className="font-medium text-gray-700 ml-2 flex-shrink-0">
          {safe}%
        </span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2 overflow-hidden">
        <div
          className={`h-1.5 rounded-full transition-all duration-500 ${
            safe >= 80
              ? "bg-emerald-400"
              : safe >= 60
              ? "bg-amber-400"
              : "bg-rose-400"
          }`}
          style={{ width: `${safe}%` }}
        />
      </div>
    </div>
  );
}

/** Simple 3-bar graph for Attention / Inhibition / Hyperactivity */
function TriBarGraph({ attention, inhibition, hyper }) {
  const maxHeight = 90;
  const toHeight = (v) => (Math.max(0, Math.min(100, v)) / 100) * maxHeight;

  const bars = [
    { label: "Attention", value: attention, color: "#6366F1" },
    { label: "Inhibition", value: inhibition, color: "#10B981" },
    { label: "Hyperactivity", value: hyper, color: "#F59E0B" },
  ];

  return (
    <div className="w-full flex justify-center">
      <svg
        viewBox="0 0 200 130"
        className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* axis */}
        <line
          x1="15"
          y1="105"
          x2="185"
          y2="105"
          stroke="#E5E7EB"
          strokeWidth="1"
        />
        {/* grid lines */}
        {[25, 50, 75].map((pct) => {
          const y = 105 - (pct / 100) * maxHeight;
          return (
            <line
              key={pct}
              x1="15"
              y1={y}
              x2="185"
              y2={y}
              stroke="#EEF2FF"
              strokeWidth="0.5"
              strokeDasharray="2 4"
            />
          );
        })}
        {/* bars */}
        {bars.map((b, idx) => {
          const width = 32;
          const gap = 26;
          const x = 30 + idx * (width + gap);
          const h = toHeight(b.value);
          const y = 105 - h;
          return (
            <g key={b.label}>
              <rect
                x={x}
                y={y}
                width={width}
                height={h}
                rx="6"
                fill={b.color}
                opacity="0.9"
              />
              <text
                x={x + width / 2}
                y={y - 5}
                textAnchor="middle"
                fontSize="10"
                fill="#111827"
              >
                {Math.round(b.value)}%
              </text>
              <text
                x={x + width / 2}
                y="120"
                textAnchor="middle"
                fontSize="10"
                fill="#4B5563"
              >
                {b.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* map 0–6 threshold items to Low / Mild / Moderate (no “positive/negative/severe”) */
function thresholdBand(symptomCount) {
  if (symptomCount >= 4) return "Moderate";
  if (symptomCount >= 2) return "Mild";
  return "Low";
}

/* ---------- main component ---------- */
export default function DetailedAnalysis({
  report, // backend report (preferred)
  results = [], // local results (fallback)
  client = {},
  onRefine,
}) {
  const first = (...vals) => vals.find((v) => v !== undefined && v !== null);
  const toPct = (v, fallback = 0) => {
    if (v === undefined || v === null || isNaN(v)) return fallback;
    const num = Number(v);
    if (!isFinite(num)) return fallback;
    const scaled = num <= 1 ? num * 100 : num;
    return Math.max(0, Math.min(100, scaled));
  };

  /* ---------- 1. questionnaire scores ---------- */
  const localQuestionnaire =
    results.find((r) => r.type === "questionnaire")?.score ?? {};
  const asrs = report?.asrs || {};

  // clinical-style info from backend, if present
  const clinical = asrs.clinical || {};
  const symptomCount = clinical.symptom_count ?? 0; // 0–6 Part A threshold items
  const clinicalLevel = thresholdBand(symptomCount);
  const clinicalRec = clinical.recommendation ?? "";

  const partA = Number(
    first(
      asrs.part_a_score,
      asrs.partA,
      asrs.inattention_score,
      localQuestionnaire.partA,
      0
    )
  );
  const partB = Number(
    first(
      asrs.part_b_score,
      asrs.partB,
      asrs.hyperactivity_score,
      localQuestionnaire.partB,
      0
    )
  );
  const total = Number(
    first(
      asrs.total_score,
      asrs.total,
      localQuestionnaire.total,
      partA + partB
    )
  );

  const sev = severityLevel(total);

  /* ---------- 2. game scores ---------- */
  const arrowBackend = report?.games?.arrow || {};
  const gngBackend = report?.games?.go_no_go || report?.games?.gng || {};
  const arrowLocal = results.find((r) => r.type === "arrow") ?? {};
  const gngLocal = results.find((r) => r.type === "gng") ?? {};

  const attentionPct = toPct(
    first(
      arrowBackend.attention_score_pct,
      arrowBackend.accuracy_pct,
      arrowBackend.accuracy,
      arrowLocal.accuracy,
      (partA / 24) * 100
    ),
    0
  );

  const inhibitionPct = toPct(
    first(
      gngBackend.inhibition_score_pct,
      gngBackend.no_go_accuracy_pct,
      gngBackend.accuracy,
      gngLocal.accuracy,
      0
    ),
    0
  );

  const hyperPct = toPct(
    first(asrs.hyperactivity_pct, asrs.part_b_pct, (partB / 48) * 100),
    0
  );

  /* ---------- insight generation ---------- */
  function interpretASRS(partAraw, partBraw, totalRaw) {
    const partALabel =
      partAraw >= 18
        ? "Very High"
        : partAraw >= 14
        ? "High"
        : partAraw >= 10
        ? "Mild to Moderate"
        : "Low";
    const partBLabel =
      partBraw >= 33
        ? "Very High"
        : partBraw >= 27
        ? "High"
        : partBraw >= 20
        ? "Mild to Moderate"
        : "Low";
    const totalLabel =
      totalRaw >= 50
        ? "Very High"
        : totalRaw >= 40
        ? "High"
        : totalRaw >= 31
        ? "Mild to Moderate"
        : "Low";
    const meetsPartACutoff = partAraw >= 14;

    const interpretation = {
      partA: { raw: partAraw, label: partALabel, meetsPartACutoff },
      partB: { raw: partBraw, label: partBLabel },
      total: { raw: totalRaw, label: totalLabel },
    };

    let recommendation =
      "No immediate red flags based on current answers. Use clinical context when interpreting.";
    if (meetsPartACutoff || totalRaw >= 40) {
      recommendation =
        "Combined results suggest clinically relevant attention or impulse-control difficulties; consider a structured evaluation and a focused functional history (work / school / home).";
    } else if (totalRaw >= 31) {
      recommendation =
        "Some symptoms are present; monitor impact on functioning and consider follow-up if problems persist.";
    }

    return { interpretation, recommendation };
  }

  const { interpretation, recommendation } = interpretASRS(partA, partB, total);

  /* ---------- profile for optional extension ---------- */
  const profileToSend = {
    clientId: client.id || null,
    timestamp: new Date().toISOString(),
    partA,
    partB,
    total,
    severity: sev,
    interpretation,
    tasks: { attentionPct, inhibitionPct, hyperPct },
  };

  useEffect(() => {
    try {
      if (window.chrome?.runtime?.sendMessage) {
        window.chrome.runtime.sendMessage({
          type: "SAVE_PROFILE",
          data: profileToSend,
        });
      }
    } catch (_) {
      // ignore extension errors
    }
  }, [
    partA,
    partB,
    total,
    attentionPct,
    inhibitionPct,
    hyperPct,
    sev,
    client.id,
  ]);

  const [refineOpen, setRefineOpen] = useState(false);
  const printReport = () => window.print();

  function handleRefineApply(updated) {
    setRefineOpen(false);
    if (typeof onRefine === "function") onRefine(updated);
  }

  /* ---------- UI ---------- */
  return (
    <section
      id="detailed-report"
      className="
        bg-gradient-to-br from-violet-50 via-white to-sky-50
        rounded-2xl sm:rounded-3xl shadow-xl
        p-3 xs:p-4 sm:p-6 md:p-8
        border border-violet-100/60
        max-w-3xl w-full mx-auto
      "
    >
      {/* header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 sm:gap-6 mb-4 sm:mb-6">
        <div className="flex items-start gap-3 sm:gap-4 min-w-0">
          <div className="p-2 sm:p-2.5 rounded-2xl bg-violet-100 shadow-inner flex-shrink-0">
            <FileText className="text-violet-700" size={20} />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl md:text-2xl font-semibold text-gray-900 break-words">
              ADHD Insight Summary
            </h2>
            <p className="mt-0.5 text-[11px] sm:text-sm text-gray-500 leading-snug">
              Concise overview of symptoms and short task performance
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start md:items-end gap-1">
          <div className="flex items-center gap-1.5">
            <CheckCircle className="text-emerald-500" size={18} />
            <span className="text-[11px] sm:text-xs font-medium text-gray-700">
              Report status: Ready
            </span>
          </div>
        </div>
      </div>

      {/* quick summary */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 mb-5 sm:mb-6">
        <div className="bg-white/80 backdrop-blur rounded-2xl p-3 sm:p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-semibold text-gray-800">
              Quick summary (plain language)
            </div>
            <SeverityBadge level={sev} />
          </div>
          <p className="text-[11px] sm:text-xs text-gray-600 mt-2 leading-relaxed">
            <strong>Status:</strong>{" "}
            {sev} —{" "}
            {interpretation.total.raw >= 40
              ? "Patterns suggest clinically significant attention or impulse-control difficulties."
              : interpretation.total.raw >= 31
              ? "Some ADHD-like symptoms are present; keep an eye on day-to-day impact."
              : "Scores are in the lower range at this time."}
          </p>
          <ul className="text-[11px] sm:text-xs text-gray-600 mt-2 space-y-1.5 list-disc pl-4">
            <li>
              <strong>What this means:</strong> Your answers suggest{" "}
              <span className="font-medium">
                {interpretation.partA.label.toLowerCase()} attention-related
                difficulties
              </span>{" "}
              and{" "}
              <span className="font-medium">
                {interpretation.partB.label.toLowerCase()} hyperactivity /
                impulsivity
              </span>
              , with the games offering a quick snapshot of focus and
              inhibition.
            </li>
            <li>
              <strong>Next steps:</strong> If these patterns affect school,
              work, or relationships, consider sharing this report with a
              clinician. For milder patterns, track symptoms over 2–4 weeks.
            </li>
            <li>
              <strong>Immediate help:</strong> If you ever feel unsafe, or have
              thoughts of harming yourself or others, contact local emergency
              services or a crisis line right away.
            </li>
          </ul>
        </div>

        {/* 4-tile dashboard: inattention, hyperactivity, total, threshold items */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <ScoreTile
            label="Inattention (Part A)"
            value={`${partA} / 24`}
            sub="Higher = more inattentive symptoms"
          />
          <ScoreTile
            label="Hyperactivity / impulsivity (Part B)"
            value={`${partB} / 48`}
            sub="Other ADHD-related symptoms"
          />
          <ScoreTile
            label="Combined total"
            value={`${total} / 72`}
            sub={`Overall severity: ${sev}`}
            highlight={sev}
          />
          <ScoreTile
            label="Threshold items (Part A)"
            value={`${symptomCount} / 6`}
            sub={`Items at or above clinical threshold • Level: ${clinicalLevel}`}
            highlight={clinicalLevel}
          />
        </div>
      </div>

      {/* tasks: bar graph + mini-bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-5 sm:mb-6">
        <div className="bg-white/80 rounded-2xl p-3 sm:p-4 border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-sm font-semibold text-gray-800">
                Objective tasks
              </div>
              <div className="text-[11px] sm:text-xs text-gray-500">
                Quick game-based snapshot of attention and control
              </div>
            </div>
          </div>

          <div className="mt-2 flex flex-col gap-4 sm:gap-5">
            <TriBarGraph
              attention={attentionPct}
              inhibition={inhibitionPct}
              hyper={hyperPct}
            />

            <div className="flex-1 flex flex-col gap-2.5 sm:gap-3 w-full">
              <MiniBar
                label="Sustained attention (Arrow task)"
                pct={attentionPct}
              />
              <MiniBar
                label="Response inhibition (Go / No-Go)"
                pct={inhibitionPct}
              />
              <MiniBar
                label="Hyperactivity / drive (symptom-based)"
                pct={hyperPct}
              />
              <p className="text-[10px] sm:text-[11px] text-gray-500 leading-snug mt-1">
                These games are intentionally brief. Use them alongside the
                questionnaire results and real-life functioning, not as a
                stand-alone decision.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* interpretation cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-5 sm:mb-6">
        <div className="bg-white rounded-2xl p-3 sm:p-4 border shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-violet-50 flex-shrink-0">
                <Activity className="text-violet-600" size={18} />
              </div>
              <div className="text-[11px] sm:text-xs text-gray-600 leading-relaxed">
                <div className="text-sm font-semibold text-gray-800 mb-1">
                  Interpretation
                </div>
                {interpretation.total.raw >= 40
                  ? "Patterns are consistent with clinically significant attention or impulse-control difficulties. A full clinical assessment is recommended."
                  : interpretation.total.raw >= 31
                  ? "Some ADHD-like features are present. Track impact on school, work and relationships over time."
                  : "Scores currently sit in the lower range. Use judgment and context when interpreting."}
              </div>
            </div>
            <div className="hidden sm:block">
              <SeverityBadge level={sev} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-3 sm:p-4 border shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-violet-50 flex-shrink-0">
              <FileText className="text-violet-600" size={18} />
            </div>
            <div className="text-[11px] sm:text-xs text-gray-600 leading-relaxed">
              <div className="text-sm font-semibold text-gray-800 mb-1">
                Actionable next steps
              </div>
              <div>{clinicalRec || recommendation}</div>
              <ul className="mt-2 list-disc pl-4 space-y-1">
                <li>Share results with a licensed clinician if possible.</li>
                <li>
                  Gather collateral history (parent / partner / teacher /
                  employer).
                </li>
                <li>
                  Consider additional tools (childhood history scales, executive
                  function checklists, mood / anxiety questionnaires).
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-3 sm:p-4 border shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-violet-50 flex-shrink-0">
              <AlertTriangle className="text-violet-600" size={18} />
            </div>
            <div className="text-[11px] sm:text-xs text-gray-600 leading-relaxed">
              <div className="text-sm font-semibold text-gray-800 mb-1">
                Important note
              </div>
              <div>
                This is a{" "}
                <strong>pre-evaluation support tool, not a diagnosis</strong>.
                Only a qualified clinician can diagnose ADHD after a thorough
                assessment. Safety concerns (self-harm, risk to others) should
                always be handled urgently.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* footer buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3">
        <button
          type="button"
          className="w-full sm:w-auto px-4 py-2 rounded-md bg-white border text-sm font-medium text-gray-700 hover:bg-gray-50"
          onClick={printReport}
        >
          Print
        </button>
        {/* future: refine with AI */}
      </div>

      {/* full-screen Followup overlay */}
      {refineOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-6">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setRefineOpen(false)}
          />
          <div className="relative z-10 w-full max-w-full sm:max-w-3xl md:max-w-5xl lg:max-w-6xl h-[92vh] sm:h-[85vh] bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-auto">
            <div className="flex items-start justify-between p-4 sm:p-6 border-b">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect
                      x="3"
                      y="3"
                      width="18"
                      height="18"
                      rx="4"
                      fill="#EEF2FF"
                    />
                    <path
                      d="M8 12h8M8 16h5"
                      stroke="#7C3AED"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold">
                    AI Snapshot
                  </h3>
                  <p className="text-[11px] sm:text-xs text-gray-500">
                    One-line summary and practical growth ideas based on this
                    report.
                  </p>
                </div>
              </div>
              <button
                className="text-gray-500 text-lg sm:text-xl px-3 sm:px-4"
                onClick={() => setRefineOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="p-4 sm:p-6">
              <Followup
                initial={{
                  questionnaire: { partA, partB, total, sev },
                  tasks: { attentionPct, inhibitionPct, hyperPct },
                  client,
                }}
                fullScreen
                onSubmit={(updated) => handleRefineApply(updated)}
                onCancel={() => setRefineOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* hidden JSON for clinicians / debugging */}
      <div className="sr-only" aria-hidden>
        <pre>
          {JSON.stringify(
            {
              client,
              questionnaire: { partA, partB, total },
              tasks: { attentionPct, inhibitionPct, hyperPct },
              interpretation,
            },
            null,
            2
          )}
        </pre>
      </div>
    </section>
  );
}
