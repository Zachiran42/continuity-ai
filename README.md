# Continuity AI — Your AI Continuity Supervisor

[![License: MIT](https://img.shields.io/badge/License-MIT-gold.svg)](https://opensource.org/licenses/MIT)
[![Gemini](https://img.shields.io/badge/AI-Google%20Gemini%203.6-blue)](https://ai.google.dev/)
[![ClickHouse](https://img.shields.io/badge/Partner-ClickHouse-yellow)](https://clickhouse.com/)
[![Next.js](https://img.shields.io/badge/Framework-Next.js%2014-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-blue)](https://www.typescriptlang.org/)
[![Hackathon](https://img.shields.io/badge/Event-Agentic%20Cinema%20Hackathon-red)](https://agentic-cinema.devpost.com/)

> **Gemini remembers what the camera forgets.**

Continuity AI is a production-grade AI-powered script supervisor assistant built for the **Agentic Cinema Hackathon**. It automatically detects visual, wardrobe, prop, and environment continuity errors between different takes of the same scene using Google's **Gemini 3.6 Flash** multimodal vision model (`gemini-3.6-flash`), script awareness, human-in-the-loop validation, and **ClickHouse** production-wide analytics.

---

## 🏷️ GitHub Topics

For optimal discoverability on GitHub and Devpost, this repository is categorized under:
`gemini` · `clickhouse` · `google-cloud` · `hackathon` · `film` · `ai` · `nextjs` · `typescript`

---

## 🎬 Problem

On a film set, a continuity supervisor must track hundreds of minute visual details across multiple takes, camera angles, and shooting days:
- Did the actor hold the glass in their left or right hand?
- Was the jacket open or buttoned closed?
- Was the background lamp switched ON or OFF?
- Did the phone on the table flip screen-up or screen-down?

A tiny overlooked mistake forces expensive reshoots, complex VFX paint-outs, or jarring editing cuts.

---

## 💡 Solution & Technical Differentiator

Continuity AI does **NOT** rely on fragile, black-box "compare these two images" prompts. Instead, it utilizes a robust **Two-Stage Agentic Architecture**:

1. **Stage A — Structured Scene State Extraction**: Gemini multimodal vision extracts a formal JSON schema per take frame (characters, pose, wardrobe open/closed, prop locations/fill levels, environment states, confidence 0.0-1.0, and normalized bounding boxes).
2. **Stage B — Script-Aware Continuity Comparison**: Compares structured states across takes and cross-references them with screenplay actions (`ScriptAgent`). If a visual change matches an intended screenplay action (e.g., actor buttons coat before exiting), it is recognized as an **Intentional Story Action** rather than flagged as a continuity fault.
3. **Stage C — ClickHouse Production Analytics**: Logs granular observations and continuity event streams into **ClickHouse** to power real-time production health insights (e.g. "What prop causes the most continuity issues across the project?").

---

## 🏗️ Architecture Diagram

```mermaid
flowchart TD
    subgraph Inputs
        Screenplay["📜 Screenplay Text"]
        Take1["🎥 Take 1 (Master)"]
        Take2["🎥 Take 2 (Alternate)"]
    end

    subgraph Agents["Gemini Agent Pipeline"]
        SA["Script Agent\n(Screenplay Parser)"]
        VCA1["Visual Continuity Agent\n(Stage A - Take 1)"]
        VCA2["Visual Continuity Agent\n(Stage A - Take 2)"]
        CSA["Continuity Supervisor Agent\n(Stage B - Comparison)"]
    end

    subgraph Analytics["ClickHouse Engine"]
        CH[("ClickHouse DB\n(Observations & Events)")]
        PI["📊 Production Insights\n(/insights Dashboard)"]
    end

    subgraph Output["Human Review & Report"]
        UI["🖥️ Side-by-Side Dual Viewer\n(Visual Bounding Boxes)"]
        Human["🧑‍🎬 Human Review\n(Confirm/Intentional/Ignore)"]
        PDF["📄 Official PDF/HTML Report"]
    end

    Screenplay --> SA
    Take1 --> VCA1
    Take2 --> VCA2

    SA -->|Expected Transitions| CSA
    VCA1 -->|Structured State 1| CSA
    VCA2 -->|Structured State 2| CSA

    VCA1 & VCA2 & CSA -->|Insert Stream| CH
    CH --> PI

    CSA -->|Score & Issues| UI
    UI --> Human
    Human -->|Recalculate Score| PDF
```

---

## 🚀 Quick Start & Local Setup

### 1. Requirements
- Node.js 18+ or 20+
- npm / yarn / pnpm

### 2. Installation

```bash
# Clone the repository
git clone https://github.com/Zachiran42/continuity-ai.git
cd continuity-ai

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local
```

### 3. Environment Variables (`.env.local`)

```env
# Google Gemini API Key (Required for live AI extraction)
GEMINI_API_KEY=your_gemini_api_key_here

# ClickHouse Cloud Connection (Optional - In-Memory fallback included!)
CLICKHOUSE_HOST=https://your-clickhouse-host.clickhouse.cloud:8443
CLICKHOUSE_USER=default
CLICKHOUSE_PASSWORD=your_password_here
CLICKHOUSE_DATABASE=default
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to launch the application.

---

## 🧪 Running Automated Tests

```bash
npm test
```

Executes Node test runner verifying score calculation formulas, severity penalties, and script expectation matching.

---

## ⏱️ 3-Minute Hackathon Demo Script

1. **0:00–0:20 (The Challenge)**: Introduce Scene 12 "Kitchen Confrontation". Show Take 1 and Take 2 side-by-side. Ask: *"Can you spot what changed?"*
2. **0:20–0:40 (AI Analysis)**: Launch Continuity AI. Visual Continuity Agent extracts structured states for both takes.
3. **0:40–1:30 (Detected Differences)**: Reveal flagged issues:
   - 🔴 **CRITICAL**: Corner Lamp switched from ON to OFF.
   - 🟠 **HIGH**: Bourbon Glass swapped from Right hand to Left hand.
   - 🟡 **MEDIUM**: Charcoal Blazer open in Take 1 vs closed in Take 2.
   - 🔵 **LOW**: Smartphone flipped screen face-down to face-up.
4. **1:30–2:00 (Script Awareness)**: Show Screenplay tab. Screenplay states John buttons coat before exit. Continuity AI flags it as an approved story action and mitigates the penalty!
5. **2:00–2:30 (Human Validation)**: Click "Confirm Error" or "Intentional". Watch the **Continuity Score** dynamically recalculate from 72 → 98 with confetti celebration!
6. **2:30–3:00 (ClickHouse Analytics & Report)**: Open **Production Insights** (`/insights`). Show ClickHouse SQL query aggregating most problematic props across shooting days (Bourbon Glass: 14 incidents). Generate official PDF continuity supervisor log.

---

## 🏆 Partner Integration — ClickHouse

Continuity AI leverages **ClickHouse** (`@clickhouse/client`) for low-latency columnar storage and real-time aggregations across thousands of take extractions:
- `scene_observations`: Stores object types, attribute values, positions, and model confidence scores.
- `continuity_events`: Tracks confirmed errors, intentional story changes, and severity distribution.

---

## 📄 License

Built for the **Agentic Cinema Hackathon**. MIT License.
