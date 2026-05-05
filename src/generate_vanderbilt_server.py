# generate_vanderbilt_server.py
from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
import io
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from datetime import datetime

app = Flask(__name__)
CORS(app)  # allow all origins for dev

@app.route("/generate_vanderbilt", methods=["POST"])
def generate_vanderbilt():
    try:
        data = request.json or {}
        child = data.get("child_name", "Child")
        parent = data.get("parent_name", "Parent")
        dob = data.get("dob", "")
        scores = data.get("scores", {})

        # Build a simple PDF for demo (you can extend to full layout)
        buf = io.BytesIO()
        c = canvas.Canvas(buf, pagesize=letter)
        c.setFont("Helvetica-Bold", 16)
        c.drawString(40, 750, f"Vanderbilt Parent Report — {child}")
        c.setFont("Helvetica", 10)
        c.drawString(40, 735, f"Parent: {parent}")
        c.drawString(300, 735, f"Date: {datetime.utcnow().strftime('%Y-%m-%d')}")
        c.drawString(40, 720, f"DOB: {dob}")

        y = 690
        c.setFont("Helvetica-Bold", 12)
        c.drawString(40, y, "Results")
        y -= 20
        c.setFont("Helvetica", 10)

        # Print scores (if present)
        def write_line(label, value):
            nonlocal y
            c.drawString(50, y, label)
            c.drawString(380, y, str(value))
            y -= 16

        write_line("Inattention (1-9):", scores.get("inattention", "N/A"))
        write_line("Hyperactivity/Impulsivity (10-18):", scores.get("hyperactivity", "N/A"))
        write_line("Oppositional (19-26):", scores.get("oppositional", "N/A"))
        write_line("Conduct (27-40):", scores.get("conduct", "N/A"))
        write_line("Emotional (41-47):", scores.get("anxiety", "N/A"))
        write_line("Performance avg (48-55):", scores.get("performanceAvg", "N/A"))

        y -= 10
        c.setFont("Helvetica-Bold", 11)
        c.drawString(40, y, "Interpretation (automated):")
        y -= 16
        c.setFont("Helvetica", 10)
        # A tiny heuristic summary
        inatt = scores.get("inattention", 0)
        hyper = scores.get("hyperactivity", 0)
        if inatt >= 12:
            c.drawString(50, y, "- Inattention score suggests moderate to high concerns.")
            y -= 14
        else:
            c.drawString(50, y, "- Inattention score low to moderate.")
            y -= 14

        if hyper >= 12:
            c.drawString(50, y, "- Hyperactivity/Impulsivity suggests high concerns.")
            y -= 14

        c.showPage()
        c.save()
        buf.seek(0)

        return send_file(buf, as_attachment=True, download_name=f"vanderbilt_{child.replace(' ', '_')}.pdf", mimetype="application/pdf")
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    # Run on port 5002 for example
    app.run(host="127.0.0.1", port=5002, debug=True)
