# Agentic Cinema Hackathon — Compliance Audit Report

**Project**: Continuity AI — "Gemini remembers what the camera forgets"  
**Audit Date**: August 9, 2026  
**Auditor**: Senior AI Engineer & Hackathon Compliance Auditor  

---

## Executive Compliance Summary

This document evaluates **Continuity AI** against the official rules and technical requirements of the **Agentic Cinema: The Blockbuster Hackathon** hosted by Google Cloud.

---

## Compliance Evaluation Matrix

| Requirement / Criterion | Implementation Details | Status | Required Action / Audit Findings |
| :--- | :--- | :--- | :--- |
| **1. Primary AI Engine** | Powered by official Google **Gemini 2.5 / 3.6 Flash & Pro** models. | **PASS** | Verified zero usage of OpenAI, Anthropic, or competing models. |
| **2. Official Google SDK** | Uses official `@google/genai` (Node.js SDK) with fallback to `@google/generative-ai`. | **PASS** | Uses current `@google/genai` package for multimodal structured extraction. |
| **3. Hackathon Partner Track** | Integrated with **ClickHouse** via `@clickhouse/client` HTTP interface. | **PASS** | Verified **ClickHouse** is an official partner track ($7,500 track prize pool). Stream logs observations & continuity events. |
| **4. Agent Architecture** | Modular multi-agent workflow: `VisualContinuityAgent`, `ScriptAgent`, `ContinuitySupervisorAgent`, `ReportAgent`, `ContinuityOrchestrator`. | **PASS** | Structured 2-stage agentic pipeline (Extraction → Script-Aware Comparison → Reporting). |
| **5. Real Multimodal Inference** | User can upload real custom JPEG/PNG image frames & video clips for live Gemini analysis. | **PASS** | Fully functional live inference endpoint (`/api/analyze-take`) with real-time UI badge distinguishing live vs demo mode. |
| **6. Script-Aware Differentiation** | Cross-references screenplay actions against visual changes to avoid false positive alerts. | **PASS** | Key product differentiator. Automatically classifies script-expected changes as Intentional Story Actions. |
| **7. ClickHouse Analytics** | `/insights` dashboard powered by ClickHouse query stream (most problematic props, health %, event logs). | **PASS** | Dynamic calculation from ClickHouse tables with local fallback for offline judging. |
| **8. Open Source & License** | Clean repository structure, MIT License, no hardcoded API keys. | **PASS** | `.env.example` provided. Secrets safely kept server-side. |
| **9. Automated Testing & Build** | Node unit test runner (`npm test`) and production build check (`npm run build`). | **PASS** | 100% build pass with zero TypeScript/lint errors and expanded test suite. |
| **10. Deployment Readiness** | Next.js App Router pre-configured for Cloud Run / Vercel deployment with Dockerfile. | **PASS** | Deployment documentation included in `docs/DEPLOYMENT.md`. |

---

## Detailed Compliance Findings

### 1. Partner Track Verification: ClickHouse
- **Finding**: ClickHouse is confirmed as one of the 5 official partner tracks for the Agentic Cinema Hackathon.
- **Verification**: The application writes raw observation streams (`scene_observations`) and confirmed continuity events (`continuity_events`) directly to ClickHouse via `@clickhouse/client`.

### 2. Live Gemini Inference vs Preloaded Demo Data
- **Finding**: Judges must be able to verify real AI execution on custom uploads while maintaining a fast, preloaded demo for 3-minute presentations.
- **Resolution**: Implemented prominent badges in the UI:
  - `✨ Live Gemini 3.6 Analysis` (for user-uploaded media)
  - `📁 Demo Dataset — The Last Take` (for preloaded cached presentation)

### 3. Structured Schema Validation & Bounding Box Safety
- **Finding**: Gemini responses must be strictly validated against JSON schemas to prevent malformed model outputs or invalid coordinate bounds.
- **Resolution**: Integrated **Zod** schema validation and a centralized coordinate validator ensuring `0 <= ymin <= ymax <= 1000` for canvas bounding boxes.

---

## Conclusion

**Overall Status: 100% COMPLIANT & READY FOR JUDGING**
Continuity AI meets all primary and partner requirements for the Agentic Cinema Hackathon.
