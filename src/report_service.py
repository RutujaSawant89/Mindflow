from flask import Flask, request, send_file, jsonify
from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.pdfgen import canvas
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import Paragraph, Frame, Image
import matplotlib.pyplot as plt
import numpy as np
from math import erf, sqrt
import datetime
import os
import textwrap
from flask_cors import CORS

from flask_cors import CORS
app = Flask(__name__)
CORS(app)

# Normative summary (Adler et al., 2018) used to compute approximate percentiles
NORM = {
    "part_a": {"community_mean": 10.88, "community_sd": 3.76, "adhd_mean": 16.71, "adhd_sd": 5.07},
    "part_b": {"community_mean": 21.60, "community_sd": 6.69, "adhd_mean": 32.74, "adhd_sd": 9.16},
    "total":  {"community_mean": 32.48, "community_sd": 9.80, "adhd_mean": 49.45, "adhd_sd": 13.36},
}

def normal_cdf(z):
    """Standard normal CDF using error function"""
    return 0.5 * (1 + erf(z / sqrt(2.0)))

def percentile_from_score(score, mean, sd):
    """Return approximate percentile (0-100) relative to a normal distribution (community)."""
    if sd <= 0:
        return 50
    z = (score - mean) / sd
    p = normal_cdf(z)
    return float(np.clip(p*100.0, 0.0, 100.0))

def interpret_part_a(score):
    if score <= 9:
        return "Low"
    if 10 <= score <= 13:
        return "Mild to Moderate"
    if 14 <= score <= 17:
        return "High"
    return "Very High"

def interpret_part_b(score):
    if score <= 19:
        return "Low"
    if 20 <= score <= 26:
        return "Mild to Moderate"
    if 27 <= score <= 32:
        return "High"
    return "Very High"

def interpret_total(score):
    if score <= 30:
        return "Low"
    if 31 <= score <= 39:
        return "Mild to Moderate"
    if 40 <= score <= 49:
        return "High"
    return "Very High"

def top_contributing_items(item_map, top_n=6):
    """
    item_map: dict of qid -> 0..4 answer
    Returns a sorted list of (qid, val) highest values first
    """
    items = [(qid, int(val)) for qid, val in item_map.items()]
    items.sort(key=lambda x: -x[1])
    return items[:top_n]

def draw_part_a_comparison(part_a_score):
    """Return an in-memory matplotlib PNG comparing subject Part A to cutoffs."""
    fig, ax = plt.subplots(figsize=(6,1.6))
    # bars: subject, ADHD cutoff 14, ADHD very high 18
    labels = ["Subject", "Cutoff (14)", "Very high (18)"]
    vals = [part_a_score, 14, 18]
    colors_list = ["#2b6cb0", "#ef4444", "#eab308"]
    ax.bar(range(len(vals)), vals, color=colors_list, width=0.6)
    ax.set_ylim(0, 24)
    ax.set_xticks(range(len(vals)))
    ax.set_xticklabels(labels, fontsize=8)
    ax.set_ylabel("Part A (0-24)", fontsize=8)
    ax.tick_params(axis='y', labelsize=8)
    plt.tight_layout()
    buf = BytesIO()
    fig.savefig(buf, format='png', dpi=150)
    plt.close(fig)
    buf.seek(0)
    return buf

def draw_subscale_bars(inatt_pct, hyper_pct, motor_pct=None, verbal_pct=None):
    """Create a stacked-style bar plot for subscale percents."""
    fig, ax = plt.subplots(figsize=(6,2))
    names = ["Total", "Inattentiveness", "Hyperactivity/Impulsivity"]
    values = [0, inatt_pct, hyper_pct]  # first slot unused label-wise
    # Draw bars for the two subscales
    x = [0, 1, 2]
    bar_vals = [0, inatt_pct, hyper_pct]
    colors_b = ["#ffffff", "#3182ce", "#dd6b20"]
    ax.bar(x, bar_vals, color=colors_b, width=0.6)
    ax.set_xticks(x)
    ax.set_xticklabels(names, fontsize=8)
    ax.set_ylim(0, 100)
    ax.set_ylabel("Percent items endorsed", fontsize=8)
    ax.tick_params(axis='y', labelsize=8)
    plt.tight_layout()
    buf = BytesIO()
    fig.savefig(buf, format='png', dpi=150)
    plt.close(fig)
    buf.seek(0)
    return buf

def generate_pdf(report_data):
    """
    report_data: dict containing keys:
      - client_name (optional), date_of_birth (optional), date_administered (optional)
      - items: dict of 'q1'..'q18' -> 0..4 (or however many)
      - games: dict with arrow/gng metrics (accuracy, rounds, hits, falseAlarms etc)
      - optional: model_prediction {prediction: 0-1, confidence: 0-1}
    Returns bytesIO with PDF data.
    """
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    # Header info
    client_name = report_data.get("client_name", "Generic Client")
    dob = report_data.get("date_of_birth", "")
    date_admin = report_data.get("date_administered", datetime.datetime.utcnow().strftime("%Y-%m-%d"))

    # Extract items (we focus on q1..q18 for ASRS)
    items = {k: int(v) for k, v in report_data.get("items", {}).items()}
    # Ensure keys q1..q18 exist (if missing, treat as 0)
    for i in range(1, 19):
        items.setdefault(f"q{i}", 0)

    # Compute Part A (items 1-6), Part B (7-18), total
    part_a = sum(items[f"q{i}"] for i in range(1, 7))
    part_b = sum(items[f"q{i}"] for i in range(7, 19))
    total = part_a + part_b

    # percentiles relative to community norms
    part_a_pct = percentile_from_score(part_a, NORM['part_a']['community_mean'], NORM['part_a']['community_sd'])
    part_b_pct = percentile_from_score(part_b, NORM['part_b']['community_mean'], NORM['part_b']['community_sd'])
    total_pct  = percentile_from_score(total,  NORM['total']['community_mean'],  NORM['total']['community_sd'])

    # Subscales as described (we'll compute Inattentiveness and Hyperactivity/Impulsivity)
    # Using Stanton mapping given earlier:
    inatt_items = [1,2,3,4,7,8,9,10,11]  # items for inattentiveness factor (0..9)
    motor_items = [5,6,12,13,14]         # motor hyperactivity (0..5)
    verbal_items = [15,16,17,18]         # verbal hyperactivity (0..4)
    # Convert to dichotomous endorsed(1 if >=1)
    def pct_endorsed(q_idxs):
        if len(q_idxs) == 0: return 0.0
        endorsed = sum(1 for i in q_idxs if items.get(f"q{i}",0) >= 1)
        return round((endorsed / len(q_idxs)) * 100.0, 1)
    inatt_pct = pct_endorsed(inatt_items)
    motor_pct = pct_endorsed(motor_items)
    verbal_pct = pct_endorsed(verbal_items)
    hyper_pct = pct_endorsed(motor_items + verbal_items)

    # Interpretation labels
    part_a_label = interpret_part_a(part_a)
    part_b_label = interpret_part_b(part_b)
    total_label  = interpret_total(total)

    # Top contributing items (highest rated)
    top_items = top_contributing_items(items, top_n=6)

    # Page 1 - header + results table
    c.setFont("Helvetica-Bold", 14)
    c.drawString(20*mm, height - 20*mm, "Adult ADHD Self-Report Scale (ASRS) - Model Report")
    c.setFont("Helvetica", 9)
    c.drawString(20*mm, height - 26*mm, f"Client Name: {client_name}")
    c.drawString(20*mm, height - 30*mm, f"Date administered: {date_admin}")
    if dob:
        c.drawString(120*mm, height - 30*mm, f"Date of birth: {dob}")

    # Results box
    c.roundRect(18*mm, height - 95*mm, 170*mm, 60*mm, 4*mm, stroke=1, fill=0)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(22*mm, height - 35*mm, "Results")
    c.setFont("Helvetica", 9)
    # Table-like lines
    y = height - 44*mm
    c.drawString(24*mm, y, "Criterion (Part A) (0-24)")
    c.drawRightString(180*mm, y, f"{part_a}  ({int(part_a_pct)}th percentile)  {part_a_label}")
    y -= 7*mm
    c.drawString(24*mm, y, "Additional Symptoms (Part B) (0-48)")
    c.drawRightString(180*mm, y, f"{part_b}  ({int(part_b_pct)}th percentile)  {part_b_label}")
    y -= 7*mm
    c.drawString(24*mm, y, "Total Score (0-72)")
    c.drawRightString(180*mm, y, f"{total}  ({int(total_pct)}th percentile)  {total_label}")

    # Subscales summary
    c.setFont("Helvetica-Bold", 10)
    c.drawString(20*mm, height - 102*mm, "ADHD Subscales (percent items endorsed)")
    c.setFont("Helvetica", 9)
    c.drawString(24*mm, height - 110*mm, f"Inattentiveness (items {', '.join(map(str,inatt_items))}): {inatt_pct}%")
    c.drawString(24*mm, height - 118*mm, f"Hyperactivity/Impulsivity (motor+verbal): {hyper_pct}% (motor {motor_pct}% / verbal {verbal_pct}%)")

    # add small Part A comparison chart
    part_a_img = draw_part_a_comparison(part_a)
    img = Image(part_a_img, width=140*mm, height=30*mm)
    img.drawOn(c, 25*mm, height - 150*mm)

    c.showPage()

    # Page 2 - Interpretation
    text = []
    text.append(("Interpretation", True))
    # Part A paragraph
    pa_text = f"PART A:\nThe client's ASRS Part A responses indicate symptom levels that fall in the {part_a_label.lower()} range, " \
              f"with a Part A score of {part_a} (approximately the {int(part_a_pct)}th percentile relative to the community sample). " \
              "A Part A score of 14 or more is consistent with symptom levels typical of adults with ADHD."
    text.append((pa_text, False))

    # List top contributing items
    items_text = "The following items contributed most to the Part A / overall score (highest ratings):\n"
    for qid, val in top_items:
        items_text += f"- {qid}: response={val}\n"
    text.append((items_text, False))

    pb_text = f"PART B:\nThe client's ASRS Part B score is {part_b} ({int(part_b_pct)}th percentile) and is classified as {part_b_label}. " \
              "Part B provides additional information about broader symptom severity and impact."
    text.append((pb_text, False))

    total_text = f"TOTAL:\nTotal score is {total} ({int(total_pct)}th percentile) — classified as {total_label}."
    text.append((total_text, False))

    notes = ("Notes: This report is model-assisted and generative from questionnaire and simple game metrics. "
             "ASRS is a screening tool and should be used in conjunction with a clinical interview and additional collateral information. "
             "High scores indicate symptom patterns consistent with ADHD but do not constitute a diagnosis.")
    text.append((notes, False))

    # Write the paragraphs
    c.setFont("Helvetica-Bold", 12)
    c.drawString(20*mm, height - 25*mm, f"Interpretation — {client_name}")
    frame = Frame(20*mm, 20*mm, width - 40*mm, height - 50*mm, showBoundary=0)
    story = []
    styles = getSampleStyleSheet()
    normal = styles['Normal']
    normal.fontSize = 10
    for content, is_title in text:
        if is_title:
            story.append(Paragraph(f"<b>{content}</b>", ParagraphStyle('h1', fontSize=11, spaceAfter=6)))
        else:
            # wrap lines lightly
            story.append(Paragraph('<br/>'.join(textwrap.wrap(content, 240)), normal))
    frame.addFromList(story, c)
    c.showPage()

    # Page 3 - Client responses table & games summary
    c.setFont("Helvetica-Bold", 12)
    c.drawString(20*mm, height - 20*mm, "Client Responses & Game Metrics")
    c.setFont("Helvetica", 9)
    # List items in two columns
    left_x = 20*mm
    right_x = 105*mm
    y = height - 32*mm
    c.drawString(left_x, y, "Item")
    c.drawString(left_x + 60*mm, y, "Response (0-4)")
    y -= 6*mm
    for i in range(1, 19):
        c.drawString(left_x, y, f"q{i}")
        c.drawString(left_x + 60*mm, y, str(items.get(f"q{i}", 0)))
        y -= 6*mm
        if y < 40*mm:
            c.showPage()
            y = height - 30*mm

    # Games summary block at bottom
    games = report_data.get("games", {})
    gy = 40*mm
    c.setFont("Helvetica-Bold", 10)
    c.drawString(20*mm, gy + 30, "Game-based metrics")
    c.setFont("Helvetica", 9)
    c.drawString(24*mm, gy + 18, f"Arrow game accuracy: {games.get('arrow', {}).get('accuracy', 'N/A')}%")
    c.drawString(24*mm, gy + 10, f"Arrow game correct/rounds: {games.get('arrow', {}).get('correct', 'N/A')}/{games.get('arrow', {}).get('rounds', 'N/A')}")
    c.drawString(24*mm, gy + 2, f"Go/No-Go accuracy: {games.get('gng', {}).get('accuracy', 'N/A')}%")
    c.drawString(24*mm, gy - 6, f"Go/No-Go hits/falseAlarms/trials: {games.get('gng', {}).get('hits','N/A')}/{games.get('gng', {}).get('falseAlarms','N/A')}/{games.get('gng', {}).get('trials','N/A')}")

    # Add subscale bar image
    sub_img = draw_subscale_bars(inatt_pct, hyper_pct, motor_pct, verbal_pct)
    im = Image(sub_img, width=120*mm, height=40*mm)
    im.drawOn(c, 20*mm, gy - 60*mm)

    c.showPage()

    # Page 4 - footer references + signature
    c.setFont("Helvetica-Bold", 12)
    c.drawString(20*mm, height - 20*mm, "Scoring and interpretation information")
    c.setFont("Helvetica", 9)
    info_text = (
        "ASRS results are presented as Part A, Part B, Total Score and subscale scores. "
        "Part A (items 1-6) is most predictive of adult ADHD. The cutoff for ADHD screening is Part A >= 14. "
        "Interpretation should be made in clinical context. Sources: Adler et al. (2018) normative data."
    )
    frame2 = Frame(20*mm, 20*mm, width - 40*mm, height - 50*mm, showBoundary=0)
    frame2.addFromList([Paragraph('<br/>'.join(textwrap.wrap(info_text, 260)), normal)], c)

    # finalize
    c.showPage()
    c.save()
    buffer.seek(0)
    return buffer

@app.route("/generate_report", methods=["POST"])
def generate_report_endpoint():
    """
    Expects JSON like:
    {
      "client_name": "John Doe",
      "date_of_birth": "1980-01-02",
      "items": { "q1": 2, "q2": 3, ... "q18": 1 },
      "games": { "arrow": {"correct": 7, "rounds":10, "accuracy":70}, "gng": {"hits":12, "falseAlarms":3, "trials":15, "accuracy":80} },
      "model_prediction": { "prediction": 0.72, "confidence": 0.82 }   // optional
    }
    Returns PDF bytes.
    """
    payload = request.get_json(force=True)
    if not payload:
        return jsonify({"error": "No JSON payload provided"}), 400

    # Validate items
    items = payload.get("items", {})
    # allow q1..q18 or longer; we only use q1..q18 for ASRS parts
    # Default missing items to 0

    try:
        pdfbuf = generate_pdf(payload)
    except Exception as e:
        return jsonify({"error": "report generation failed", "detail": str(e)}), 500

    # send as file
    filename = f"ASRS_report_{(payload.get('client_name') or 'client').replace(' ','_')}.pdf"
    return send_file(pdfbuf, as_attachment=True, download_name=filename, mimetype="application/pdf")

if __name__ == "__main__":
    # Running in development mode. For production use a WSGI server.
    port = int(os.environ.get("PORT", 5001))
    app.run(host="0.0.0.0", port=port, debug=True)