# Continuity AI — Deployment & Cloud Run Guide

This document describes how to deploy **Continuity AI** to **Google Cloud Run** or **Vercel** for public judge testing during the **Agentic Cinema Hackathon**.

---

## 1. Prerequisites
- Google Cloud Project with Cloud Run API enabled
- gcloud CLI or Docker installed
- Gemini API Key from Google AI Studio (`GEMINI_API_KEY`)
- Optional: ClickHouse Cloud credentials (`CLICKHOUSE_HOST`, `CLICKHOUSE_PASSWORD`)

---

## 2. Environment Variables Checklist

Ensure the following variables are configured in your deployment environment:

| Variable | Description | Required |
| :--- | :--- | :---: |
| `GEMINI_API_KEY` | Google GenAI / Gemini API Key | **YES** |
| `CLICKHOUSE_HOST` | ClickHouse Cloud endpoint URL | Optional (Local fallback active) |
| `CLICKHOUSE_USER` | ClickHouse database username | Optional (`default`) |
| `CLICKHOUSE_PASSWORD` | ClickHouse database password | Optional |
| `CLICKHOUSE_DATABASE` | ClickHouse database name | Optional (`default`) |

---

## 3. Dockerfile for Google Cloud Run

Save the following Dockerfile in the project root:

```dockerfile
# Step 1: Base image
FROM node:20-alpine AS base

# Step 2: Install dependencies
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Step 3: Build application
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

# Step 4: Production runner
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1
ENV PORT 8080
ENV HOSTNAME "0.0.0.0"

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 8080

CMD ["node", "server.js"]
```

---

## 4. Deploying to Google Cloud Run via gcloud CLI

```bash
# 1. Set Google Cloud Project
gcloud config set project YOUR_GCP_PROJECT_ID

# 2. Build & Deploy to Cloud Run
gcloud run deploy continuity-ai \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY="your_api_key_here"
```

---

## 5. Deploying to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Configure `GEMINI_API_KEY` in the Vercel project settings dashboard under Environment Variables.
