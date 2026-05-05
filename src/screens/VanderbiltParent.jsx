// src/screens/VanderbiltParent.jsx
import React, { useState, useMemo } from "react";
import { Download, RefreshCw, MessageSquare } from "lucide-react";

/*
VanderbiltParent.jsx
Single-file parent-facing Vanderbilt assessment UI + report + PDF download helper.

Usage:
- Put this file at src/screens/VanderbiltParent.jsx
- Import and mount: import VanderbiltParent from "./screens/VanderbiltParent"; <VanderbiltParent />
- Backend: POST /generate_vanderbilt should accept JSON payload { child_name?, dob?, parent_name?, items: { q1:0..3, ... }, performance: { q48:1..5 ... } }
  and return application/pdf blob. Set VITE_API_BASE in .env or use Vite proxy.

Notes:
- This implementation uses in-browser scoring & user-facing interpretation.
- It's intended for screening and educational/demo purposes only.
*/

// ---------- Full item lists (1..55) ----------
const symptomItems = [
  { id: "q1", text: "Does not pay attention to details or makes careless mistakes (e.g., homework)" },
  { id: "q2", text: "Has difficulty keeping attention on what needs to be done" },
  { id: "q3", text: "Does not seem to listen when spoken to directly" },
  { id: "q4", text: "Does not follow through on instructions and fails to finish tasks" },
  { id: "q5", text: "Has difficulty organizing tasks and activities" },
  { id: "q6", text: "Avoids, dislikes, or does not want to start tasks that require sustained mental effort" },
  { id: "q7", text: "Often loses things necessary for tasks or activities (toys, assignments, pencils, or books)" },
  { id: "q8", text: "Is easily distracted by noises or other stimuli" },
  { id: "q9", text: "Is forgetful in daily activities" },

  // Hyperactivity/Impulsivity start at 10
  { id: "q10", text: "Fidgets with hands or feet or squirms in seat" },
  { id: "q11", text: "Leaves seat in classroom or in situations in which remaining seated is expected" },
  { id: "q12", text: "Runs about or climbs too much when remaining seated is expected" },
  { id: "q13", text: "Has difficulty playing or engaging quietly in leisure activities" },
  { id: "q14", text: "Is 'on the go' or often acts as if 'driven by a motor'" },
  { id: "q15", text: "Talks too much" },
  { id: "q16", text: "Blurts out answers before questions have been completed" },
  { id: "q17", text: "Has difficulty waiting his or her turn" },
  { id: "q18", text: "Interrupts or intrudes on others' conversations and/or activities" },

  // Oppositional (19-26)
  { id: "q19", text: "Loses temper" },
  { id: "q20", text: "Actively defies or refuses to go along with adults' requests or rules" },
  { id: "q21", text: "Deliberately annoys people" },
  { id: "q22", text: "Blames others for his or her mistakes or misbehavior" },
  { id: "q23", text: "Is touchy or easily annoyed by others" },
  { id: "q24", text: "Is angry or resentful" },
  { id: "q25", text: "Is spiteful or wants to get even" },
  { id: "q26", text: "Bullies, threatens, or intimidates others" },

  // Conduct (27-40)
  { id: "q27", text: "Starts physical fights" },
  { id: "q28", text: "Lies to get out of trouble or to avoid obligations" },
  { id: "q29", text: "Is truant from school (if school-aged) without permission" },
  { id: "q30", text: "Deliberately sets fires to cause damage" },
  { id: "q31", text: "Has used a weapon that can cause serious harm" },
  { id: "q32", text: "Has been physically cruel to animals" },
  { id: "q33", text: "Has deliberately destroyed others' property" },
  { id: "q34", text: "Has broken into someone else's house, business, or car" },
  { id: "q35", text: "Has stayed out at night without permission (if age permits)" },
  { id: "q36", text: "Has run away from home overnight" },
  { id: "q37", text: "Has forced someone into sexual activity" },
  { id: "q38", text: "Has used alcohol or drugs (only if applicable)" },
  { id: "q39", text: "Has bullied and intimidated others (repeated patterns)" },
  { id: "q40", text: "Has other conduct-type behaviors (specify)" },

  // Anxiety/Depression / Emotional (41-47)
  { id: "q41", text: "Is fearful, anxious, or worried" },
  { id: "q42", text: "Is afraid to try new things for fear of making mistakes" },
  { id: "q43", text: "Feels worthless or inferior" },
  { id: "q44", text: "Blames self for problems, feels guilty" },
  { id: "q45", text: "Feels lonely, unwanted, or unloved; complains that 'no one loves him or her'" },
  { id: "q46", text: "Is sad, unhappy, or depressed" },
  { id: "q47", text: "Is self-conscious or easily embarrassed" },
];

const performanceItems = [
  { id: "q48", text: "Overall school performance" },
  { id: "q49", text: "Reading" },
  { id: "q50", text: "Writing" },
  { id: "q51", text: "Mathematics" },
  { id: "q52", text: "Relationship with parents" },
  { id: "q53", text: "Relationship with siblings" },
  { id: "q54", text: "Relationship with peers" },
  { id: "q55", text: "Participation in organized activities (e.g., teams)" },
];

// Options
const symptomOptions = [
  { value: 0, label: "Never" },
  { value: 1, label: "Occasionally" },
  { value: 2, label: "Often" },
  { value: 3, label: "Very Often" },
];

const perfOptions = [
  { value: 1, label: "Excellent" },
  { value: 2, label: "Above Average" },
  { value: 3, label: "Average" },
  { value: 4, label: "Somewhat of a Problem" },
  { value: 5, label: "Problematic" },
];

// ---------- Helper: severity mapping ----------
function severityFromScore(score, type) {
  // type: 'inattention' or 'hyper' or 'total' or 'oppositional' etc. We'll use simple thresholds.
  if (type === "inattention" || type === "hyper") {
    // ranges out of 9 items (0-27). Use example thresholds:
    if (score >= 18) return { level: "Severe", color: "red" };
    if (score >= 12) return { level: "Moderate", color: "orange" };
    if (score >= 6) return { level: "Mild", color: "yellow" };
    return { level: "Low", color: "green" };
  }
  // Oppositional (0-24)
  if (type === "oppositional" || type === "conduct") {
    if (score >= 12) return { level: "High", color: "red" };
    if (score >= 6) return { level: "Moderate", color: "orange" };
    if (score >= 3) return { level: "Mild", color: "yellow" };
    return { level: "Low", color: "green" };
  }
  // default
  if (score >= 40) return { level: "High", color: "red" };
  if (score >= 25) return { level: "Moderate", color: "orange" };
  return { level: "Low", color: "green" };
}

// ---------- Main component ----------
export default function VanderbiltParent() {
  const [childName, setChildName] = useState("");
  const [parentName, setParentName] = useState("");
  const [dob, setDob] = useState("");
  const [formValues, setFormValues] = useState({}); // q1..q55
  const [submitted, setSubmitted] = useState(false);
  const [pdfError, setPdfError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  // update helper
  const setValue = (qid, val) => setFormValues((p) => ({ ...p, [qid]: val }));

  // Ensure defaults (0 for symptoms not answered? we require answers)
  const allAnswered = useMemo(() => {
    const symptomIds = symptomItems.map((i) => i.id);
    const perfIds = performanceItems.map((i) => i.id);
    const all = [...symptomIds, ...perfIds];
    return all.every((id) => typeof formValues[id] !== "undefined" && formValues[id] !== null);
  }, [formValues]);

  // Scoring function
  const scores = useMemo(() => {
    // Inattention items (1-9)
    const inattentionIds = ["q1","q2","q3","q4","q5","q6","q7","q8","q9"];
    const hyperIds = ["q10","q11","q12","q13","q14","q15","q16","q17","q18"];
    const oppositionalIds = ["q19","q20","q21","q22","q23","q24","q25","q26"];
    const conductIds = [
      "q27","q28","q29","q30","q31","q32","q33","q34","q35","q36","q37","q38","q39","q40"
    ];
    const anxietyIds = ["q41","q42","q43","q44","q45","q46","q47"];

    const sum = (ids) => ids.reduce((acc, id) => acc + (Number(formValues[id] || 0)), 0);

    const inattention = sum(inattentionIds);
    const hyperactivity = sum(hyperIds);
    const oppositional = sum(oppositionalIds);
    const conduct = sum(conductIds);
    const anxiety = sum(anxietyIds);

    // performance: q48..q55 (1..5). We'll compute average and also highlight problem items (>=4)
    const perfScores = performanceItems.map((p) => Number(formValues[p.id] || 0));
    const performanceAvg = perfScores.filter(Boolean).length ? (perfScores.reduce((a,b) => a + b, 0) / perfScores.length) : 0;
    const performanceProblems = performanceItems.filter((p, idx) => Number(formValues[p.id] || 0) >= 4).map(p => p.text);

    const totalSymptom = inattention + hyperactivity + oppositional + conduct + anxiety;

    return {
      inattention, hyperactivity, oppositional, conduct, anxiety,
      performanceAvg, performanceProblems, totalSymptom
    };
  }, [formValues]);

  // Chat-style messages
  const chatMessages = useMemo(() => {
    const msgs = [];
    msgs.push(`Inattention score: ${scores.inattention} (items 1–9). ${severityFromScore(scores.inattention, "inattention").level} level.`);
    msgs.push(`Hyperactivity/Impulsivity score: ${scores.hyperactivity} (items 10–18). ${severityFromScore(scores.hyperactivity, "hyper").level} level.`);
    msgs.push(`Oppositional symptoms: ${scores.oppositional}. ${severityFromScore(scores.oppositional, "oppositional").level}.`);
    msgs.push(`Conduct-type behaviors: ${scores.conduct}. ${severityFromScore(scores.conduct, "conduct").level}.`);
    msgs.push(`Emotional symptoms (anxiety/depression): ${scores.anxiety}.`);
    const perfComment = scores.performanceProblems.length
      ? `Performance concerns in: ${scores.performanceProblems.slice(0,3).join(", ")}${scores.performanceProblems.length>3? ", ..." : ""}.`
      : "No major performance items flagged as problematic.";
    msgs.push(perfComment);
    msgs.push("Overall: This is a screening tool. High scores suggest that further evaluation by a clinician (pediatrician, psychologist) is warranted. Consider functional impact at home/school and history of symptoms from early childhood.");
    return msgs;
  }, [scores]);

  // Build payload for backend PDF generation
  function buildPayload() {
    const items = {};
    [...symptomItems, ...performanceItems].forEach((it) => {
      items[it.id] = typeof formValues[it.id] !== "undefined" ? formValues[it.id] : null;
    });
    return {
      child_name: childName || "Child",
      parent_name: parentName || "Parent",
      dob: dob || "",
      items,
      scores,
      created_at: new Date().toISOString(),
    };
  }

  // Download PDF (POST to backend)
  async function handleDownloadPdf() {
    setPdfError(null);
    setDownloading(true);
    try {
      const payload = buildPayload();
      const API_BASE = import.meta.env.VITE_API_BASE || "";
      const endpoint = "http://127.0.0.1:5002/generate_vanderbilt";
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const ct = resp.headers.get("content-type") || "";
      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(txt || `Server returned ${resp.status}`);
      }
      if (!ct.includes("application/pdf")) {
        const txt = await resp.text();
        throw new Error("Unexpected response (not PDF): " + txt.slice(0, 300));
      }
      const blob = await resp.blob();
      const filename = `vanderbilt_${(childName||"child").replace(/\s+/g, "_")}_${new Date().toISOString().slice(0,19).replace(/[:T]/g,"-")}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } catch (err) {
      console.error(err);
      setPdfError(err.message || String(err));
    } finally {
      setDownloading(false);
    }
  }

  // Submit: set submitted true to show report
  function handleSubmit() {
    if (!allAnswered) {
      alert("Please answer all items (symptoms & performance) before submitting.");
      return;
    }
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Reset
  function handleRestart() {
    setFormValues({});
    setSubmitted(false);
    setPdfError(null);
    setChildName("");
    setParentName("");
    setDob("");
  }

  // ---------- UI ----------
  if (!submitted) {
    // Form
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto bg-white p-6 rounded-xl shadow">
          <h1 className="text-2xl font-bold mb-4">Assessment Scale — Parent Informant</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <input value={childName} onChange={(e) => setChildName(e.target.value)} placeholder="Child's name" className="p-2 border rounded" />
            <input value={parentName} onChange={(e) => setParentName(e.target.value)} placeholder="Parent's name" className="p-2 border rounded" />
            <input value={dob} onChange={(e) => setDob(e.target.value)} placeholder="Date of birth (YYYY-MM-DD)" className="p-2 border rounded" />
          </div>

          <p className="text-sm text-gray-600 mb-4">Directions: Rate each behaviour based on the child's behaviour in the <b>past 6 months</b>.</p>

          <div className="space-y-6">
            <section>
              <h2 className="text-lg font-semibold mb-2">Symptoms (1–47)</h2>
              <div className="space-y-3">
                {symptomItems.map((q, idx) => (
                  <div key={q.id} className="flex flex-col md:flex-row md:items-center md:gap-4 border-b py-2">
                    <div className="flex-1">
                      <div className="text-sm font-medium">{idx+1}. {q.text}</div>
                    </div>
                    <div className="flex gap-2 mt-2 md:mt-0">
                      {symptomOptions.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => setValue(q.id, opt.value)}
                          className={`px-3 py-1 rounded-lg border ${formValues[q.id] === opt.value ? "bg-indigo-600 text-white" : "bg-white"}`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-semibold mb-2">Performance (48–55)</h2>
              <div className="space-y-3">
                {performanceItems.map((q, idx) => (
                  <div key={q.id} className="flex flex-col md:flex-row md:items-center md:gap-4 border-b py-2">
                    <div className="flex-1">
                      <div className="text-sm font-medium">{48 + idx}. {q.text}</div>
                    </div>
                    <div className="flex gap-2 mt-2 md:mt-0">
                      {perfOptions.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => setValue(q.id, opt.value)}
                          className={`px-3 py-1 rounded-lg border ${formValues[q.id] === opt.value ? "bg-green-600 text-white" : "bg-white"}`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button onClick={handleSubmit} className="px-5 py-3 bg-blue-600 text-white rounded-lg shadow">Submit & View Report</button>
            <button onClick={handleRestart} className="px-4 py-2 border rounded-lg bg-white"><RefreshCw className="inline-block mr-2" /> Reset</button>
            <div className="text-sm text-gray-500 ml-auto">{allAnswered ? "All items answered" : "Please complete all items to enable report"}</div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Report view ----------
  const inattentionSeverity = severityFromScore(scores.inattention, "inattention");
  const hyperSeverity = severityFromScore(scores.hyperactivity, "hyper");
  const opposSeverity = severityFromScore(scores.oppositional, "oppositional");
  const conductSeverity = severityFromScore(scores.conduct, "conduct");

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white p-6 rounded-xl shadow">
          <div className="flex items-start gap-4">
            <div className="flex-1">
            <h1 className="text-2xl font-bold">
            {childName ? childName : "Child"}'s ADHD Report 
</h1>
<div className="text-sm text-gray-600">
  Parent: <strong>{parentName || "Parent"}</strong> • DOB: <strong>{dob || "—"}</strong>
</div>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-gray-50 p-4 rounded-lg border">
                  <div className="text-xs text-gray-500">Inattention (1–9)</div>
                  <div className="text-2xl font-bold">{scores.inattention}</div>
                  <div className="text-sm text-gray-600">{inattentionSeverity.level}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border">
                  <div className="text-xs text-gray-500">Hyperactivity / Impulsivity (10–18)</div>
                  <div className="text-2xl font-bold">{scores.hyperactivity}</div>
                  <div className="text-sm text-gray-600">{hyperSeverity.level}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border">
                  <div className="text-xs text-gray-500">Performance (avg 48–55)</div>
                  <div className="text-2xl font-bold">{scores.performanceAvg.toFixed(2)}</div>
                  <div className="text-sm text-gray-600">{scores.performanceProblems.length ? `${scores.performanceProblems.length} problem area(s)` : "No major flagged problems"}</div>
                </div>
              </div>
            </div>

            <div className="w-48 text-right">
              {/* <button onClick={handleDownloadPdf} disabled={downloading} className="px-4 py-2 bg-blue-600 text-white rounded-lg mb-2 w-full">
                {downloading ? "Generating…" : (<><Download className="inline-block mr-2" />Download PDF</>)}
              </button> */}
              <button onClick={handleRestart} className="px-3 py-2 border rounded-lg w-full bg-white">Restart</button>
              {pdfError && <div className="text-sm text-red-600 mt-2">Error: {pdfError}</div>}
            </div>
          </div>

          {/* Detailed scores */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border rounded-lg p-4">
              <h3 className="font-semibold mb-2">Detailed Symptom Scores</h3>
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b">
                    <td className="py-2">Inattention (1–9)</td>
                    <td className="py-2 text-right font-semibold">{scores.inattention}</td>
                    <td className="py-2 text-right">{inattentionSeverity.level}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Hyperactivity/Impulsivity (10–18)</td>
                    <td className="py-2 text-right font-semibold">{scores.hyperactivity}</td>
                    <td className="py-2 text-right">{hyperSeverity.level}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Oppositional (19–26)</td>
                    <td className="py-2 text-right font-semibold">{scores.oppositional}</td>
                    <td className="py-2 text-right">{opposSeverity.level}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Conduct (27–40)</td>
                    <td className="py-2 text-right font-semibold">{scores.conduct}</td>
                    <td className="py-2 text-right">{conductSeverity.level}</td>
                  </tr>
                  <tr>
                    <td className="py-2">Emotional (41–47)</td>
                    <td className="py-2 text-right font-semibold">{scores.anxiety}</td>
                    <td className="py-2 text-right">—</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="bg-white border rounded-lg p-4">
              <h3 className="font-semibold mb-2">Performance details</h3>
              <div className="text-sm mb-2">Average rating (1=Excellent … 5=Problematic): <strong>{scores.performanceAvg.toFixed(2)}</strong></div>
              <ul className="text-sm list-disc ml-5">
                {performanceItems.map((p) => (
                  <li key={p.id}>
                    <strong>{p.text}:</strong> {formValues[p.id] ? (perfOptions.find(o => o.value === formValues[p.id])?.label) : "—"}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Chat-style interpretation */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2">Interpretation & Guidance</h3>
            <div className="space-y-3">
              {chatMessages.map((m, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="bg-indigo-50 p-2 rounded-full">
                    <MessageSquare className="text-indigo-600" />
                  </div>
                  <div className="bg-gray-50 border p-3 rounded-lg flex-1">
                    <div className="text-sm text-gray-800">{m}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 text-xs text-gray-500">
              ⚠️ <strong>Important:</strong> This is a screening result only. It does not constitute a diagnosis.
              If any scores are moderate or high, consider sharing this report with your child's pediatrician or a licensed psychologist for a full evaluation (history, classroom reports, and rule-outs).
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
