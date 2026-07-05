# SLA Sentinel

**Vultr Track — RAISE Summit Hackathon 2026**

[![Demo Video](https://img.youtube.com/vi/wXJJA3gndX4/0.jpg)](https://youtu.be/wXJJA3gndX4)

**[▶ Watch the demo (1 minute)](https://youtu.be/wXJJA3gndX4)**

An enterprise agent that investigates vendor SLA breaches by reading contracts and incident tickets. Two Vultr LLM calls handle language — six deterministic TypeScript tools handle math. Every decision includes a cited audit trail. Built in 2 days at RAISE Summit 2026.

---

## The Problem

Companies lose **5–15% of contract value** to unclaimed SLA penalties. After an incident ticket closes, someone has to manually find the contract, read the SLA clause, pull timestamps, calculate downtime in Excel, check the penalty table, and write an escalation email. That takes ~47 minutes per ticket. Most breaches go undetected and unrecovered.

## What SLA Sentinel Does

SLA Sentinel automates the entire investigation. Click one button — the agent runs 8 tools, produces a verdict, and drafts an escalation memo with full evidence chain.

## Agent Architecture

```
Incident text → ① extract_incident()     [Vultr LLM]
              → ② retrieve_sla()         [Engine]
              → ③ retrieve_tickets()     [Engine]
              → ④ calculate_downtime()   [Engine]
              → ⑤ check_threshold()      [Engine]
              → ⑥ calculate_penalty()    [Engine]
              → ⑦ collect_evidence()     [Engine]
              → ⑧ generate_memo()        [Vultr LLM]
              → Verdict + Evidence + Memo
```

| Step | Engine | What It Does |
|------|--------|-------------|
| `extract_incident()` | **Vultr LLM** | Parses free-text incident → structured fields (vendor, ticket ID, timestamps) |
| `retrieve_sla()` | Deterministic | Matches vendor to contract across the document store (6 contracts) |
| `retrieve_tickets()` | Deterministic | Pulls timestamp data from ITSM ticket database |
| `calculate_downtime()` | Deterministic | Computes actual vs allowed downtime from ticket timestamps |
| `check_threshold()` | Deterministic | Classifies breach severity: NONE / MINOR / MAJOR / CRITICAL |
| `calculate_penalty()` | Deterministic | Computes service credit with ceiling rounding and contract-specific caps |
| `collect_evidence()` | Deterministic | Assembles 7-item auditable citation chain linking every finding to its source |
| `generate_memo()` | **Vultr LLM** | Drafts a professional escalation memo with recommendations |

**The LLM never touches money.** All financial calculations are deterministic TypeScript functions with full audit trail. Every verdict cites the specific SLA clause, ticket timestamp, and calculation method used.

## Vultr Integration

Uses **Vultr Serverless Inference** with **NVIDIA Nemotron Cascade 2** for two steps only:

- **Incident extraction** — parses unstructured text into structured JSON (vendor, ticket ID, timestamps, severity)
- **Memo generation** — drafts professional escalation memo from structured findings

The remaining 6 steps are deterministic TypeScript functions. Math and money calculations never pass through an LLM.

## Multi-Vendor Capability

The agent works across any contract. The demo includes 6 contracts across 2 companies and 2 industries:

| Company | Industry | Vendors |
|---------|----------|---------|
| Acme Logistics SA | Logistics | CoolTech (HVAC), SecureNet (Security), DataStream (WAN) |
| Hôpital Saint-Exupéry | Healthcare | MediTech (MRI), SteriClave (Sterilization), VitalSync (Patient Monitoring) |

Each contract has different SLA terms — penalty rates range from €800/h to €3,000/h, caps from €6,000 to €50,000, and response times from 5 minutes to 2 hours. The agent extracts the correct terms from whichever contract is matched.

## Key Features

- **8-step agent trace** — every tool call visible with timing, status, and inline results
- **Two Vultr LLM calls, six deterministic tools** — language vs math clearly separated
- **Contract-aware penalty calculation** — extracts rates, caps, and response penalties from actual contract data
- **Evidence chain** — 7 traceable citations linking verdict to contract clauses and ticket timestamps
- **Human override** — agent recommends, humans decide. Override with audit trail
- **Control case** — proves the agent correctly identifies non-breaches
- **Export memo** — downloadable .md report and printable PDF
- **Multi-company** — toggle between logistics and healthcare companies

## Demo

The app is deployed at **[sla-sentinel-orcin.vercel.app](https://sla-sentinel-orcin.vercel.app)**

Click **Run Judge Demo** to watch the full investigation, or click **Check SLA** on any individual ticket.

[![Demo Video](https://img.youtube.com/vi/wXJJA3gndX4/0.jpg)](https://youtu.be/wXJJA3gndX4)

## Tech Stack

- **Frontend:** Next.js 16 (App Router), Tailwind CSS 4, TypeScript
- **LLM:** Vultr Serverless Inference — NVIDIA Nemotron Cascade 2 (OpenAI-compatible API)
- **Document Store:** JSON contract registry with field-based + keyword clause matching
- **Deployment:** Vercel

## Built During the Hackathon

All code written **July 4–5, 2026** during RAISE Summit Hackathon. No prior work. All 6 synthetic contracts, 9 incident tickets, and penalty tables were authored during the event. Vultr inference credits were activated with hackathon-provided access.

## Local Development

```bash
npm install
# Add your Vultr inference API key to .env: vultr_key='your-key'
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Submission

- **Live demo:** [sla-sentinel-orcin.vercel.app](https://sla-sentinel-orcin.vercel.app)
- **Video:** [youtu.be/wXJJA3gndX4](https://youtu.be/wXJJA3gndX4)
- **Track:** Vultr — Enterprise Agent
- **Team:** Solo remote
