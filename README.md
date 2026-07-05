# SLA Sentinel

**Vultr Track — RAISE Summit Hackathon 2026**

Automated SLA breach detection agent for enterprise vendor contracts. Reads ITSM tickets, retrieves SLA clauses, calculates penalties with deterministic tools, and drafts escalation memos — powered by Vultr Serverless Inference with NVIDIA Nemotron Cascade 2.

## The Problem

Companies lose 5–15% of contract value to unclaimed SLA penalties. Checking every ticket against every contract takes ~47 minutes manually. Most breaches go undetected.

## Agent Workflow

8-step pipeline: 2 Vultr LLM steps + 6 deterministic engine steps.

| Step | Engine | What It Does |
|------|--------|-------------|
| Parse incident report | Vultr LLM | Extracts vendor, ticket ID, timestamps from free text |
| Retrieve SLA contract | Deterministic | Matches vendor to contract across 6 indexed contracts |
| Retrieve ticket logs | Deterministic | Pulls timestamp data from ITSM |
| Calculate downtime | Deterministic | Computes actual vs allowed hours |
| Check SLA threshold | Deterministic | Classifies breach severity (NONE/MINOR/MAJOR/CRITICAL) |
| Calculate penalty | Deterministic | Computes service credit with ceiling rounding and caps |
| Collect evidence | Deterministic | Assembles auditable citation chain |
| Generate escalation memo | Vultr LLM | Drafts professional memo with recommendations |

**The LLM never touches money.** All financial calculations are deterministic TypeScript functions.

## Demo

Two companies, 9 ITSM tickets across logistics and healthcare. Click any "Check SLA" to watch the 8-step investigation in real time with Vultr LLM and Engine tags. Results show breach verdict, penalty, evidence chain, and escalation memo with human override.

## Built During the Hackathon

All code written July 4–5, 2026. Synthetic contracts, tickets, and penalty tables authored during the event. Vultr integration activated with hackathon-provided credits.

## Tech Stack

- Next.js 16, Tailwind CSS 4, TypeScript
- Vultr Serverless Inference (NVIDIA Nemotron Cascade 2, OpenAI-compatible API)
- JSON document store (6 contracts, 2 companies, 9 tickets)

## Run Locally

```bash
npm install
# Add Vultr inference API key to .env: vultr_key='your-key'
npm run dev
```
