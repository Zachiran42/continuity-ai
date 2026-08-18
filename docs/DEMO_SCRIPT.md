# Continuity AI — 3-Minute Hackathon Demo Script

> **Target Duration**: 3 Minutes (180 Seconds)  
> **Tagline**: "Gemini remembers what the camera forgets."  

---

## ⏱️ Timeline & Script Breakdown

### 0:00–0:20 | The Hook (The Problem)
- **Visual**: Show side-by-side video frames of Take 1 and Take 2 of Scene 12 "Kitchen Confrontation".
- **Speaker Script**:
  > *"On a film set, script supervisors have to track hundreds of visual details across dozens of takes. Did the actor hold the bourbon glass in their left or right hand? Was the coat buttoned? Was the lamp on or off? A single missed detail costs thousands of dollars in reshoots or VFX fixes. Meet Continuity AI — your AI continuity supervisor powered by Gemini and ClickHouse."*

---

### 0:20–0:40 | Stage A — Visual Scene Extraction
- **Visual**: Click "Launch Demo". Show `VisualContinuityAgent` extracting structured JSON scene state for Take 1 and Take 2.
- **Speaker Script**:
  > *"Instead of asking Gemini vague questions, Continuity AI uses a structured two-stage pipeline. In Stage A, Gemini multimodal extracts normalized bounding boxes, character poses, wardrobe states, prop locations, and environment lamp states with confidence scores."*

---

### 0:40–1:20 | Stage B — Detected Inconsistencies & Visual Bounding Boxes
- **Visual**: Show detected issues list with severity badges. Click on each issue card to highlight dual bounding boxes on Take 1 and Take 2.
- **Speaker Script**:
  > *"In Stage B, our Continuity Supervisor Agent diffs the take states. Immediately, it catches 4 potential inconsistencies: a CRITICAL background lamp state change (ON to OFF), a HIGH severity hand glass swap from right to left hand, a MEDIUM jacket closure change, and a LOW phone orientation shift."*

---

### 1:20–1:50 | Script Awareness (Key Differentiator)
- **Visual**: Switch to **Screenplay & Expectations** tab. Highlight: *"John buttons his coat before exiting."* Show issue status transition to `INTENTIONAL STORY ACTION`.
- **Speaker Script**:
  > *"Here is what makes Continuity AI unique: Script Awareness. Our Script Agent reads the screenplay text. When it sees that John is scripted to button his coat, Continuity AI recognizes the coat closure as an Intentional Story Action rather than penalizing the crew! False alarms disappear."*

---

### 1:50–2:20 | Human-in-the-Loop Review & Live Gemini Proof
- **Visual**: Script supervisor clicks **Confirm Error** on the lamp issue. Watch the **Continuity Score** dynamically recalculate from 72 → 98 with subtle confetti. Then switch to **Upload Custom Take** tab and upload a new image frame to show live Gemini 2.5 inference execution.
- **Speaker Script**:
  > *"AI assists, but the human remains in control. The script supervisor reviews each item, and the score transparently recalculates. And for judges testing new footage, judges can upload any custom frame to run live real-time Gemini 2.5 inference!"*

---

### 2:20–2:50 | Partner Integration — ClickHouse Production Insights
- **Visual**: Click **Production Insights** (`/insights`). Show ClickHouse database stats: 91% Production Health, Most Problematic Prop chart (Bourbon Glass: 14 incidents), and live SQL query audit.
- **Speaker Script**:
  > *"Every observation and event stream logs to ClickHouse. On our Production Insights dashboard, producers can query production-wide trends in real time — seeing that bourbon glasses cause 51% of all continuity incidents across shooting days!"*

---

### 2:50–3:00 | Closing & Call to Action
- **Visual**: Show official printable PDF continuity report modal and title logo.
- **Speaker Script**:
  > *"With one click, export official script supervisor continuity logs. Continuity AI: Gemini remembers what the camera forgets. Thank you!"*
