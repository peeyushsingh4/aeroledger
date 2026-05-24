# AeroLedger — Carbon Accounting API & Compliance Sandbox

AeroLedger is a high-fidelity, interactive prototype of a production-grade, drop-in carbon accounting API and compliance cockpit. It is designed to automate GHG Protocol-compliant carbon reporting for companies facing international ESG mandates like the **European Union's CBAM (Carbon Border Adjustment Mechanism)** and **SEBI India's BRSR Core**.

This workspace hosts the interactive web application, built with modern web standard components, micro-animations, and dynamic data engines.

---

## Key Features

1. **Environmental Compliance Dashboard**:
   *   **Dynamic ESG Metrics**: Monitor total carbon emissions (CO2e), scope breakdowns, intensity indices, and PPA offsets.
   *   **PowerBI-style Slicers**: Slice the reporting matrix in real-time by Year (FY20 - FY24), Emissions Boundary (Scope 1/2/3), Grid Reporting Methods (Market-based vs Location-based), and Intensity vs Absolute units.
   *   **Carbon Scenario & Net Zero Simulator**: Interactive toggles to simulate key mitigation strategies (Renewable Energy transition, fleet electrification, green supply chain procurement) with direct, real-time trajectory curves and deficit/surplus path badges mapped on the SVG chart.
   *   **Regulatory Checklists**: Active tracker for EU CBAM readiness and SEBI BRSR Core milestones.

2. **AI NLP Classification Sandbox**:
   *   Simulate semantic, natural language processing that maps raw bookkeeper transactions (e.g. *"Generator backup diesel, 1500L"*) to exact GHG Protocol Scopes and EPA/DEFRA emission factor databases.
   *   Visualizes confidence scores and automatically flags transactions fallback to spend-based EEIO estimation when precise activity metrics are missing.

3. **Database Schema & RLS Auditor**:
   *   **Postgres Schema Viewer**: Explore the Supabase relational structures (`tenants`, `ledgers`, `transactions`, `calculations`, `audit_logs`).
   *   **Row-Level Security (RLS)**: Real-time PostgreSQL policy isolation demonstrating how JWT tenant claims isolate tenant boundaries.
   *   **Clickable Audit Trails**: Clicking transactions inspects their database metadata, tenant associations, and cryptographic calculation signature hashes.

4. **Idempotency API Sandbox**:
   *   Live developer terminal sandbox demonstrating POST request protection with `Idempotency-Key` headers.
   *   Verifies network retry protection: duplicate key attempts trigger a cached `200 OK` (with `x-cache: HIT`) to prevent duplicate carbon calculations, while new keys trigger a fresh `201 Created` record.

---

## Technical Stack

*   **Framework**: React 19 (TypeScript)
*   **Bundler**: Vite 8
*   **Styling**: Vanilla CSS (CSS Cascade Layers, CSS Variables, container queries, and HSL/OKLCH color models)
*   **Icons**: Lucide React

---

## How to Run the Project Locally

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18 or higher recommended) and `npm` installed on your machine.

### Step 1: Install Dependencies
Navigate to the project root directory and run the following command to download all package dependencies:
```bash
npm install
```

### Step 2: Boot the Development Server
Launch Vite's hot-reload local development server:
```bash
npm run dev
```

### Step 3: Open in Browser
Vite will output the local server URL in the terminal (usually [http://localhost:5173](http://localhost:5173)). Cmd+Click or copy-paste that link into your browser to explore the dashboard.

---

## Building for Production

To compile TypeScript and bundle static assets into the optimized production package (`dist/` directory):
```bash
npm run build
```

To preview the built production bundle locally:
```bash
npm run preview
```
