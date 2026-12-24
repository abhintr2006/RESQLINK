# RESQLINK: AI-Powered Citizen-Centric Emergency Assistance and Dispatch System

<div align="center">

![CI](https://github.com/abhintr2006/RESQLINK/actions/workflows/ci.yml/badge.svg)
![CodeQL](https://github.com/abhintr2006/RESQLINK/actions/workflows/codeql.yml/badge.svg)
![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_6-646CFF?logo=vite&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy_2-D71F00?logo=sqlalchemy&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Ready-4169E1?logo=postgresql&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![WebSockets](https://img.shields.io/badge/WebSockets-Real--Time-8A2BE2?logo=socketdotio&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-Map-199900?logo=leaflet&logoColor=white)
![Twilio](https://img.shields.io/badge/Twilio-SMS_Fallback-F22F46?logo=twilio&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Container_Package-2496ED?logo=docker&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-F69220?logo=pnpm&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

<br/>

**Evaluating Equity, Efficacy, and Governance in Urban Emergency Response**  
*Department of Computer Science and Business Systems*  
*K S School of Engineering and Management (KSSEM), Bengaluru, India*  

Aligned with **UN SDG 3: Good Health and Well-being** and **UN SDG 11: Sustainable Cities and Communities**

<br/>

![RESQLINK Command Center Dashboard](public/dashboard.png)

*Tactical command center dashboard featuring real-time GIS fleet tracking, multi-portal triage, and live emergency telemetry.*

<br/>

![RESQLINK Patient Portal and Medical ID](public/patient.png)

*Ultra-accessible citizen SOS interface with ABDM/ABHA medical profile integration, emergency contacts, and dual-reading GPS lock.*

<br/>

🌐 **Live Deployment**: [https://resqlink-nine.vercel.app](https://resqlink-nine.vercel.app)

</div>

---

## Overview

**RESQLINK** is an AI-powered emergency assistance and dispatch system designed to address systemic delays and geographic disparities in urban emergency response, with an operational benchmark in **Bengaluru, India**.

The platform enables citizens to trigger emergency requests through an ultra-accessible, single-tap interface designed for elderly individuals, differently-abled persons, and low digital-literacy users. RESQLINK integrates:
- **Dual-reading temporal GPS verification** to eliminate false triggers.
- **Multi-factor AI dispatch** considering ALS/BLS capabilities, live traffic, and peripheral ward equity.
- **Real-time WebSockets and Leaflet CAD monitoring** for emergency dispatchers and hospital trauma centers.
- **GSM/2G SMS fallback** with 160-character compressed payloads for zero-broadband resilience.
- **Cryptographically auditable governance ledger** aligned with India's DPDP Act, 2023.

---

## System Architecture and Capabilities

```mermaid
graph TD
    A[Citizen App / SMS] -->|Dual-Lock GPS / GSM Payload| B[FastAPI Gateway]
    B -->|Rate Limiter & X-Request-ID| C[Auth & Security Layer]
    C --> D[AI Dispatch Engine]
    D -->|Haversine + Traffic + ALS/BLS + Equity| E[(Async SQLAlchemy DB)]
    B <-->|Bidirectional WebSockets /api/ws| F[Dispatcher CAD Portal]
    B <-->|Live Admission Sync| G[Hospital Trauma Portal]
    B -->|Twilio Adapter| H[GSM SMS Fallback Gateway]
    E --> I[EEG Governance Dashboard]
```

### 1. Client Application Layer
- **One-Tap SOS Activation**: Instant trigger with audio-haptic feedback.
- **High-Contrast Accessibility Mode**: WCAG AAA compliant styling.
- **Voice Assistance and Text-to-Speech**: Hands-free guidance.
- **Multilingual Localization**: English, Kannada (ಕನ್ನಡ), and Hindi (हिन्दी).
- **Responsive Mobile-First PWA**: Zero latency on low-end mobile browsers.

### 2. Location-Lock Safety Protocol
- Implements a dual-reading temporal GPS verification algorithm.
- Validates consecutive coordinates within **≤ 25 metres** over a timed window.
- Distinguishes genuine panic triggers from pocket dials and GPS signal drift.

### 3. AI-Assisted Dispatch Engine
Evaluates live operational vectors to compute optimal responder allocation:
- **Proximity**: Haversine distance to incident epicenter.
- **Care Capability**: Advanced Life Support (ALS) vs. Basic Life Support (BLS) matching.
- **Hospital Capability**: Trauma-care capacity and ICU bed availability.
- **Live Traffic Factor**: Congestion multipliers for Bengaluru arterial corridors.
- **Peripheral Ward Equity Bonus**: Counteracts central-zone bias for underserved outer wards.

### 4. Dispatcher CAD and Hospital Portals
- **Real-Time Incident Queues**: Filtered by triage priority (Critical, Moderate, Minor).
- **Live Leaflet Fleet Tracking**: Dynamic route polylines, speed, and ETA calculations.
- **Hospital Bed Allocation**: Direct pre-hospital notification for incoming trauma admissions.
- **Real-time WebSocket Broadcasts**: Instant state sync across all active portals without polling.

### 5. Low-Connectivity SMS Fallback
When broadband or 4G/5G data is unavailable, RESQLINK triggers a GSM SMS payload compressed into standard 160-character format:
```text
RESQ#ID#LOC#ACC#TYPE#USR#TIME
```
Decoded server-side and routed directly into the CAD incident queue with high delivery reliability.

### 6. Equity, Efficacy, and Governance (EEG) Dashboard
- **2G vs. 5G Parity**: Verifies emergency response integrity across connectivity strata.
- **Latency Benchmarking**: Achieves **~8.4s** SOS-to-confirmation latency vs. **~195s** legacy voice CAD.
- **Auditability**: SHA-256 event chaining for DPDP Act, 2023 compliance.

---

## Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, TypeScript 5.7, Tailwind CSS v4, Lucide Icons |
| **Build and Tooling** | Vite 6, PostCSS, pnpm |
| **Backend Framework** | FastAPI (Async Python 3.11+), Uvicorn, SlowAPI Rate Limiting |
| **Database and ORM** | SQLAlchemy 2 (Async), aiosqlite (Dev) / asyncpg (Prod Ready) |
| **Real-time Comms** | WebSockets (`/api/ws`), ConnectionManager |
| **Observability** | structlog (Structured JSON), X-Request-ID Middleware |
| **Mapping and GIS** | Leaflet, OpenStreetMap |
| **SMS Gateway** | Twilio REST API (Adapter Pattern: Simulated / Live) |
| **CI / CD** | GitHub Actions (Matrix Python 3.11/3.12, Node 22, CodeQL SAST) |

---

## Getting Started

### Prerequisites
- **Node.js** 22+ and **pnpm**
- **Python** 3.11+ and `pip`
- **Git**

### 1. Clone Repository
```bash
git clone https://github.com/abhintr2006/RESQLINK.git
cd RESQLINK
```

### 2. Quick Start (Recommended)
If you have `make` installed, start the entire stack with a single command:
```bash
make demo
```
This automatically verifies runtime requirements (Python 3.11+, Node 20+, pnpm), sets up the Python virtual environment (`server/.venv`), copies default `.env` files if missing, installs all dependencies, and concurrently boots both the backend API (`http://127.0.0.1:8000`) and the frontend app (`http://localhost:3000`).

Useful targets:
- `make check-deps` — Verify environment runtimes and package dependencies
- `make test` — Execute backend pytest suite and frontend TypeScript/Vite builds
- `make lint` — Run `ruff` checks on backend code
- `make clean` — Remove temporary cache files and build artifacts

### 3. Manual Setup (Alternative)

#### Backend Setup
```bash
cd server

# Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate      # Windows
# source .venv/bin/activate # Linux / macOS

# Install dependencies
pip install -r requirements.txt

# Start backend server (auto-seeds Bengaluru hospital and responder data)
uvicorn app.main:app --reload --port 8000
```
- **API URL**: `http://localhost:8000`
- **Interactive Swagger Docs**: `http://localhost:8000/docs`
- **WebSocket Endpoint**: `ws://localhost:8000/api/ws`

The web and mobile apps send the access token as the first WebSocket text frame. Wait for {"event":"ready"} before processing live events. The server closes unauthenticated or expired connections with code 4401.

Public signup creates patient accounts. Patients can view and cancel their own alerts. Staff can still access earlier incidents that have no recorded owner. The server creates the alert_owners table at startup. The seeded staff accounts are for demos with synthetic data only.

#### Frontend Setup
In a new terminal from the project root:
```bash
# Install frontend packages
pnpm install

# Start Vite dev server
pnpm run dev
```
- **App URL**: `http://localhost:3000`

### 4. Or Run with Docker (All-in-One Container)
Run the entire platform (Frontend UI + FastAPI Backend + Real-time WebSockets) in one single container:
```bash
# Pull and run directly from GitHub Packages (GHCR)
docker run -d -p 8000:8000 \
  -e JWT_SECRET_KEY="$(openssl rand -hex 32)" \
  --name resqlink ghcr.io/abhintr2006/resqlink:latest

# Or run locally via Docker Compose:
export JWT_SECRET_KEY="$(openssl rand -hex 32)"
docker compose up --build
```
- **Unified App & Command Center**: `http://localhost:8000`
- **Interactive Swagger Docs**: `http://localhost:8000/docs`

The container runs as a non-root user and persists the SQLite database in the
`resqlink-data` volume. For production, set `DATABASE_URL` to PostgreSQL and
provide a unique secret through the deployment platform's secret manager.

### 5. Vercel Frontend Deployment
Vercel hosts the React frontend only; it does not run the FastAPI API or the
WebSocket endpoint. Set `VITE_API_BASE_URL` in the Vercel project to the public
URL of a separately deployed RESQLINK backend, for example
`https://api.example.com/api`, then redeploy. If this variable is omitted, the
frontend uses the Vercel origin (`/api`), which is only correct when a reverse
proxy routes that path to the backend. The Docker deployment is the simplest
way to run the frontend and backend together.

---

## Authentication & Access Control

RESQLINK enforces strict role-based access control and workspace isolation across three distinct operational portals:

- **Central Dispatch CAD (`admin`)**: Metropolitan incident triage, dynamic unit assignment, GIS fleet tracking, and EEG governance metrics.
- **Hospital Trauma Bay (`hospital`)**: Real-time inbound ambulance telemetry, pre-arrival patient vitals, and ICU/ER bed manager.
- **Citizen Lifeline (`patient`)**: One-tap SOS beacon, GPS lock, ABHA digital medical profile, and nearby emergency facility locator.

### Account Registration & Security
- **Signup & Role Selection**: New operators or citizens register via `/api/auth/signup`, selecting their designated role and facility affiliation.
- **Credential Storage**: Passwords are encrypted with `bcrypt` and stored in the database (`server/resqlink.db` in SQLite or managed PostgreSQL).
- **Session Tokens**: Stateless JSON Web Tokens (JWT, HS256) signed with server-side secrets enforce permission boundaries.
- **Dashboard Isolation**: Authenticated sessions strictly open only the portal corresponding to the user's role. Cross-portal switching is disallowed.

---

## Demo Credentials

The database is seeded on startup with the following demonstration accounts:

| Role | Username | Password | Access Level |
|---|---|---|---|
| **Dispatcher / Admin** | `admin` | `admin123` | CAD Portal, Fleet Control, EEG Metrics |
| **Hospital Staff** | `hospital` | `hospital123` | Trauma Intake, Bed Status Management |
| **Citizen / Patient** | `patient` | `patient123` | Mobile SOS, Profile and Medical Records |

---

## Releases

All published builds are available on the [GitHub Releases](https://github.com/abhintr2006/RESQLINK/releases) page.

| Release | Tag | Status | Platform / Artifacts |
|---|---|---|---|
| [v0.2.0-dev.2 - RESQLINK Citizen Lifeline (Developer Preview)](https://github.com/abhintr2006/RESQLINK/releases/tag/v0.2.0-dev.2) | `v0.2.0-dev.2` | Pre-release | Android Citizen Lifeline APK with 23-language localization, RTL layout, and persistent language settings (`resqlink-citizen-v0.2.0-dev.2-android.apk`, `arm64-v8a` / `armeabi-v7a`) and `.sha256` checksum |
| [(Android Pre-Release)](https://github.com/abhintr2006/RESQLINK/releases/tag/v0.2.0-dev.1) | `v0.2.0-dev.1` | Pre-release | Android Citizen Lifeline APK (`resqlink-citizen-v0.2.0-dev.1-android.apk`, `arm64-v8a` / `armeabi-v7a`) and `.sha256` checksum |
| [v0.1.0 - RESQLINK: AI-Powered Citizen Emergency Assistance & Dispatch Platform](https://github.com/abhintr2006/RESQLINK/releases/tag/v.0.1.0) | `v.0.1.0` | Latest | Full-stack web, FastAPI backend, and Docker platform release |

### Android Pre-Release Notes (`v0.2.0-dev.2`)
- **APK Download:** [`resqlink-citizen-v0.2.0-dev.2-android.apk`](https://github.com/abhintr2006/RESQLINK/releases/download/v0.2.0-dev.2/resqlink-citizen-v0.2.0-dev.2-android.apk) (62,720,574 bytes)
- **SHA-256 Checksum:** `b839ef1a97eab0ba322102bac8634b1ac140767a5a5cc6bc734e19eb9c1c0e59`
- **Scope & Signing:** Citizen Lifeline mobile app (`com.resqlink.citizen`, `@resqlink/mobile`) adding all 22 Indian scheduled languages + English, searchable language selector with `expo-secure-store` persistence, RTL layout support (`ur`, `sd`, `ks`), and 23-language dispatch voice summaries. Signed with the Android debug keystore for development testing only. On the Sign-In screen, open **Configure local backend URL** to point to your running FastAPI server. iOS build and testing remain deferred in [TODO.md](TODO.md).

---

## Testing and Quality Assurance

### Run Backend Tests (26 Async Tests)
```bash
cd server
pytest -q
```

### Run Frontend Typecheck and Build
```bash
pnpm exec tsc --noEmit
pnpm run build
```

---

## Academic Reference and Governance Grounding

- **Digital Personal Data Protection (DPDP) Act, 2023** – Government of India
- **MeitY AI Governance Guidelines (2025)** – Principles of *'Understandable by Design'* and *'People First'*
- **Jesus et al. (2024)** – Dual-channel resilience under common cause failures in public safety networks
- **Arora et al. (2026)** – Rural-urban digital divide and 2G equity mitigation frameworks

---

## UN Sustainable Development Goals

- **UN SDG 3: Good Health and Well-being** — Target 3.6 and 3.d: Halving urban emergency response delays and fortifying early warning/risk reduction.
- **UN SDG 11: Sustainable Cities and Communities** — Target 11.2 and 11.5: Expanding accessible, inclusive municipal safety infrastructure.

---

## Contributors

- **Pavan Kumar** ([@abhintr2006](https://github.com/abhintr2006))
- **Pranav Arun** ([@toxicbishop](https://github.com/toxicbishop))
- **Ajith.G** ([@guruemail125-sys](https://github.com/guruemail125-sys))
- **Mohammed** ([@Mohammed0572](https://github.com/Mohammed0572))

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
