# Antigravity AI Market Operations Suite

> A polished AI-powered portfolio dashboard for institutional market intelligence, risk review, and automated report generation.

## 🚀 Product Overview
Antigravity is a data-driven SaaS portfolio prototype built to turn market flow data and internal risk signals into actionable AI-style intelligence reports. It combines a modern React dashboard with Supabase-powered authentication and data storage, designed for capital markets teams, risk committees, and research desks.

## 🎯 Problem Solved
Financial and risk teams struggle with:
- fragmented market signals across cash, derivatives, and macro sources
- time-consuming manual report preparation
- lack of a unified intelligence review workflow
- limited visibility into risk status, signal severity, and report quality

Antigravity addresses these problems with a single intelligent portal for structured market insights, review workflows, and AI-assisted reporting.

## 🧠 Solution Architecture
The project architecture is a lightweight front-end-first SaaS stack with cloud data integration and webhook-driven report generation.

```mermaid
flowchart TD
  A[User Browser] -->|Interact| B[React + Vite Frontend]
  B -->|Read/Write| C[Supabase Auth & Database]
  B -->|Trigger| D[Make.com Webhook]
  D -->|Ingest & Enrich| E[Market Data + AI Report Pipeline]
  E -->|Publish| C
  C -->|Sync| B
```

### Architecture Components
- **React + Vite**: fast UI rendering and developer experience
- **TypeScript**: compile-time safety and clean data modeling
- **Supabase**: auth, realtime database, and secure data store
- **Make.com webhook**: simulated pipeline trigger for report synthesis
- **Custom dashboards**: KPI cards, signal panels, review queue, archive view

## ✨ Features
- Secure role-based login simulation
- Market pulse intelligence with risk, flow, and volatility insights
- High-fidelity report archive and interactive report viewer
- Review queue for operational sign-off and escalation tracking
- AI-style report compiler modal with progress stages
- Demo + fallback mock mode for offline preview
- Custom charts: risk score, report volume, historical trends, matrix analytics

## ⚙️ Workflow Explanation
1. **Login**: sign in with a corporate role and access the portal.
2. **Dashboard**: view the latest market pulse, risk indicators, and signal severity.
3. **Compile Report**: trigger the AI Report Compiler to synthesize executive summaries, flow reviews, and volatility analysis.
4. **Review Queue**: inspect pending reports, approve items, and manage escalation tasks.
5. **Archive**: browse historic intelligence reports and retrieve structured market analysis.

## 🧩 Tech Stack
- **React 19**
- **TypeScript**
- **Vite**
- **Supabase JS**
- **React Router DOM**
- **Lucide React**
- **ESLint**

## 🛠 Installation Steps
```bash
# Clone the project
git clone <your-repo-url>
cd Antigravity/Frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

Then open the local URL shown by Vite (usually `http://localhost:5173`).

## 🔑 Environment Variables
Create a `.env` file under `Frontend/` with the following values:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_MAKE_WEBHOOK_URL=https://hook.eu1.make.com/your-webhook-id
```

> Note: `.env` is ignored by Git and should stay private.

## 🖼 Project Explainer Images
These visuals showcase the Antigravity portfolio concept and architecture in a polished, GitHub-friendly format.

![Project Explainer Image 1](Project%20Explainer%20Image-1.png)

![Project Explainer Image 2](Project%20Explainer%20Image-2.png)

## 🖼 Additional Screenshots
> Add your actual dashboard screenshots under `Screenshot/` and update these paths.

![Dashboard Overview](Screenshot/dashboard-overview.png)

![Report Compiler](Screenshot/report-compiler.png)

## 🎬 GIF Demo
> Replace these URLs with your own recorded GIFs for the public portfolio.

![Live Demo](https://example.com/demo.gif)

## 🌍 Deployment
- Local: `http://localhost:5173`
- Example production URL: `https://your-deployment-url.com`
- Source code: `https://github.com/<your-username>/antigravity`

## 🚀 Future Roadmap
- [ ] Server-side market ingestion and secure API layer
- [ ] Real-time Supabase subscriptions for live updates
- [ ] AI-driven alert rules and automated escalation workflows
- [ ] Role-based access controls for managers, analysts, and compliance
- [ ] Mobile-friendly responsive dashboard
- [ ] Exportable PDF intelligence reports and email delivery

## 👤 Creator Information
**Antigravity AI Market Operations Suite**

Built as a portfolio showcase for modern finance and AI-enabled workflow design.

## 📄 License
MIT License. See `LICENSE` for details.
