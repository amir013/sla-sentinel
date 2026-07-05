# SLA Sentinel

**Vultr Track — RAISE Summit Hackathon 2026**

SLA Sentinel is a web-based enterprise agent that investigates vendor incidents against SLA contracts. It reads incident tickets and contract documents, verifies timestamps, calculates breach status and service credits, collects evidence, and drafts an escalation memo.

Live app: **[sla-sentinel-orcin.vercel.app](https://sla-sentinel-orcin.vercel.app)**  
Demo video: **[youtu.be/wXJJA3gndX4](https://youtu.be/wXJJA3gndX4)**

[![Demo Video](https://img.youtube.com/vi/wXJJA3gndX4/0.jpg)](https://youtu.be/wXJJA3gndX4)

## Why This Exists

Enterprise teams often have strong SLA language in vendor contracts, but the actual enforcement process is manual:

1. Find the incident ticket.
2. Identify the vendor and contract.
3. Locate the relevant SLA clauses.
4. Pull ticket timestamps from ITSM logs.
5. Calculate downtime and response time.
6. Check whether the threshold was breached.
7. Calculate service credits.
8. Collect evidence.
9. Draft an escalation memo.

That can take about 47 minutes per ticket, so most recoverable credits are never claimed. SLA Sentinel turns that process into a repeatable agent workflow.

## Track Fit

This project targets the **Vultr Enterprise Agent** prompt:

> Build a web-based Enterprise Agent for a real-world workflow that grounds its decisions in documents. A single retrieve-then-answer call is not enough.

SLA Sentinel is not a chatbot and not basic RAG. It is an investigation workflow with visible tool calls, deterministic calculations, document grounding, and an enterprise-ready output.

## Core Claim

**Two Vultr LLM calls. Six deterministic tools. The LLM never touches money.**

Vultr handles language tasks:

- parsing the incident report
- drafting the escalation memo

Deterministic TypeScript tools handle:

- contract retrieval
- ticket retrieval
- downtime math
- breach threshold decisions
- penalty calculation
- evidence collection

## Demo Flow

Open the live app and click **Run Judge Demo**.

The default case is `INC-4827`, a CoolTech cooling-system incident:

- Actual downtime: **7.1 hours**
- SLA allowance: **4.0 hours**
- Excess downtime: **3.1 hours**
- Chargeable downtime: **4 hours** due to ceiling rounding
- Downtime credit: **€3,200**
- Response-time penalty: **€500**
- Total recoverable service credit: **€3,700**

The demo also includes `INC-4819`, a control case where the agent correctly finds **no breach** and **€0 penalty**.

## Agent Workflow

```text
Incident text
  -> extract_incident()      [Vultr LLM]
  -> retrieve_sla()          [Deterministic]
  -> retrieve_tickets()      [Deterministic]
  -> calculate_downtime()    [Deterministic]
  -> check_threshold()       [Deterministic]
  -> calculate_penalty()     [Deterministic]
  -> collect_evidence()      [Deterministic]
  -> generate_memo()         [Vultr LLM]
  -> Verdict + Evidence + Memo + Export
```

| Step | Tool | Engine | Purpose |
|---|---|---|---|
| 1 | `extract_incident()` | Vultr LLM | Extract vendor, ticket ID, timestamps, and severity from unstructured text |
| 2 | `retrieve_sla()` | Deterministic | Match vendor/contract reference to the correct SLA contract |
| 3 | `retrieve_tickets()` | Deterministic | Retrieve incident timestamps and operational context from ticket data |
| 4 | `calculate_downtime()` | Deterministic | Calculate actual downtime, allowed downtime, excess hours, and response breach |
| 5 | `check_threshold()` | Deterministic | Decide no breach / minor / major / critical breach |
| 6 | `calculate_penalty()` | Deterministic | Calculate service credit with ceiling rounding, response penalties, and caps |
| 7 | `collect_evidence()` | Deterministic | Build a citation trail from clauses, tickets, calculations, and penalty terms |
| 8 | `generate_memo()` | Vultr LLM | Draft an escalation memo from structured findings |

## Evidence Grounding

Every verdict is linked to source evidence:

- SLA contract clauses
- ITSM ticket timestamps
- deterministic downtime calculation
- penalty terms and cap
- generated escalation memo

Example evidence for the main demo:

- `SLA-2025-0042 §4.2` — maximum downtime allowance
- `SLA-2025-0042 §8.1` — service credit schedule
- `INC-4827` — opened, vendor arrived, resolved timestamps
- `downtime_calculator()` — actual and excess downtime
- `penalty_calculator()` — final service credit

## Vultr Integration

The app uses **Vultr Serverless Inference** through an OpenAI-compatible client.

Model:

```text
nvidia/Nemotron-Cascade-2-30B-A3B
```

Used in:

- [src/lib/vultr.ts](src/lib/vultr.ts)
- [src/lib/tools/extract-incident.ts](src/lib/tools/extract-incident.ts)
- [src/lib/tools/memo-generator.ts](src/lib/tools/memo-generator.ts)

The LLM calls have deterministic fallbacks so the demo remains reliable if inference is unavailable.

## Data Model

The project uses local JSON documents as a simple document store:

```text
src/data/
  incident-tickets.json
  penalty-table.json
  sla-contracts/
    sla-cooltech-0042.json
    sla-datastream-0071.json
    sla-meditech-2026-089.json
    sla-securenet-0156.json
    sla-stericlave-0103.json
    sla-vitalsync-0112.json
```

The dataset includes:

- 2 client companies
- 6 vendor SLA contracts
- 9 incident tickets
- logistics and healthcare scenarios
- both breach and no-breach cases

## Key Features

- **Run Judge Demo**: one-click demo path for the main CoolTech breach case
- **8-step agent trace**: visible tool calls with inline results
- **Contract-aware penalty calculation**: extracts rates, caps, and response penalties from matched contracts
- **Evidence chain**: citations for contract clauses, ticket timestamps, and calculations
- **Human override**: mark as goodwill, waive, or escalate while preserving the recommendation
- **Control case**: proves the agent can clear vendors when no SLA breach occurred
- **Memo export**: copy memo, download Markdown report, or print PDF
- **Multi-company UI**: logistics and healthcare examples
- **Vultr tags**: LLM steps are visibly separated from deterministic engine steps

## Repository Structure

```text
src/
  app/
    api/investigate/route.ts      API endpoint for investigations
    page.tsx                      Main demo interface
    layout.tsx                    App metadata/layout
    globals.css                   Tailwind/global styling
  components/
    FindingCard.tsx               Verdict, evidence, memo, override, export
    InvestigationPanel.tsx        Agent trace + result layout
    PrintMemo.tsx                 Printable report view
  data/
    incident-tickets.json
    penalty-table.json
    sla-contracts/
  lib/
    agent.ts                      Orchestrates the 8-step workflow
    vultr.ts                      Vultr Serverless Inference client
    generate-report.ts            Markdown/PDF report generation
    types.ts                      Shared TypeScript interfaces
    tools/
      extract-incident.ts
      retrieve-sla.ts
      retrieve-tickets.ts
      downtime-calculator.ts
      threshold-checker.ts
      penalty-calculator.ts
      evidence-collector.ts
      memo-generator.ts
```

## Local Development

Install dependencies:

```bash
npm install
```

Create `.env`:

```bash
vultr_key="your-vultr-inference-api-key"
```

Run the app:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Verification

```bash
npm run lint
npx tsc --noEmit --pretty false
npm run build
```

Current status:

- TypeScript passes
- ESLint passes
- Production build passes
- Deployed on Vercel

## Demo Script

Suggested 60-second video script:

> Companies lose 5 to 15 percent of contract value to missed SLA penalties. Manual review takes too long, so breaches go unclaimed.

> SLA Sentinel is a Vultr-powered enterprise agent that investigates incidents against SLA contracts. I click Run Judge Demo, and the agent runs eight steps.

> First, Vultr LLM extracts the incident. Then deterministic tools retrieve the SLA, retrieve ticket logs, calculate downtime, check the threshold, calculate the penalty, and collect evidence. The final Vultr LLM call drafts the escalation memo.

> In this case, CoolTech had 7.1 hours of downtime against a 4-hour allowance. The agent calculates €3,700 recoverable service credit.

> Every decision cites its source: SLA clauses, ticket timestamps, penalty terms, and deterministic calculations. The LLM never touches money.

> SLA Sentinel turns static vendor contracts into monitored obligations with evidence-backed recovery.

## Built During The Hackathon

Built during **RAISE Summit Hackathon 2026**, July 4-5, 2026.

No prior project was reused. The app, synthetic data, SLA contracts, incident tickets, penalty terms, UI, and Vultr integration were built during the hackathon.

## Submission

- **Live demo:** [sla-sentinel-orcin.vercel.app](https://sla-sentinel-orcin.vercel.app)
- **Demo video:** [youtu.be/wXJJA3gndX4](https://youtu.be/wXJJA3gndX4)
- **Track:** Vultr — Enterprise Agent
- **Team:** Solo remote
