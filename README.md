<div align="center">

<img src="docs/assets/banner.svg" alt="ApplyTrack AI: one intelligent workspace for every career opportunity" width="100%" />

<a href="#-quick-start"><img src="https://readme-typing-svg.demolab.com?font=Inter&weight=600&size=22&duration=2800&pause=900&color=A5B4FC&center=true&vCenter=true&width=760&height=40&lines=Track+every+application+in+one+place;Paste+a+job+link.+AI+fills+in+the+rest.;Ask+the+copilot+what+to+do+next;AI+job+fit%2C+cover+letters+and+interview+prep;Kanban+board+%E2%80%A2+exact+analytics+%E2%80%A2+calendar+sync;Secure+by+default.+Installable+anywhere." alt="Track every application. AI job fit, cover letters and interview prep. Kanban board, exact analytics, calendar sync. Secure by default." /></a>

[![CI](https://img.shields.io/github/actions/workflow/status/upendra8690/applytrack-ai/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI)](https://github.com/upendra8690/applytrack-ai/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/upendra8690/applytrack-ai/codeql.yml?branch=main&style=for-the-badge&logo=github&label=CodeQL)](https://github.com/upendra8690/applytrack-ai/actions/workflows/codeql.yml)
[![Tests](https://img.shields.io/badge/tests-179_passing-22c55e?style=for-the-badge&logo=checkmarx&logoColor=white)](#testing)
[![License: MIT](https://img.shields.io/badge/license-MIT-6366f1?style=for-the-badge)](LICENSE)

[![Stars](https://img.shields.io/github/stars/upendra8690/applytrack-ai?style=flat-square&logo=github&color=fbbf24)](https://github.com/upendra8690/applytrack-ai/stargazers)
[![Forks](https://img.shields.io/github/forks/upendra8690/applytrack-ai?style=flat-square&logo=github&color=60a5fa)](https://github.com/upendra8690/applytrack-ai/network/members)
[![Last commit](https://img.shields.io/github/last-commit/upendra8690/applytrack-ai?style=flat-square&color=a78bfa)](https://github.com/upendra8690/applytrack-ai/commits/main)
[![Issues](https://img.shields.io/github/issues/upendra8690/applytrack-ai?style=flat-square&color=f472b6)](https://github.com/upendra8690/applytrack-ai/issues)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-34d399?style=flat-square)](CONTRIBUTING.md)

<h3>
  <a href="#-highlights">✨ Highlights</a>
  <span> · </span>
  <a href="#-product-tour">🎬 Tour</a>
  <span> · </span>
  <a href="#-quick-start">🚀 Quick start</a>
  <span> · </span>
  <a href="#architecture">🏗️ Architecture</a>
  <span> · </span>
  <a href="#api-documentation">📡 API</a>
  <span> · </span>
  <a href="SECURITY.md">🔐 Security</a>
</h3>

</div>

<br />

> [!TIP]
> **Track every application. Let AI agents do the busywork. See exactly where your search stands.**
> ApplyTrack AI is a full-stack job tracker: paste a job link and an AI agent fills in the application, ask the copilot what to do next, move roles across a Kanban board, sync interviews to your calendar, and get fit scores, cover letters and interview prep from Claude. Every number comes from your own records; the app ships with no sample data.

## 🎬 Product tour

<div align="center">
  <img src="docs/assets/demo.gif" alt="Animated tour: dashboard, board, application page, applications, interviews, light theme and security settings" width="92%" />
  <br />
  <sub>A loop through the real app, recorded from a local demo account with fictional companies.</sub>
</div>

## ✨ Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🤖 AI agents, powered by Claude</h3>
      <b>Job import agent:</b> paste a job link and it fills in the whole application. <b>Copilot:</b> ask "what should I follow up on?" and it reads your records and proposes moves and interviews you confirm with one click. Plus fit scores, cover letters and interview prep.
    </td>
    <td width="50%" valign="top">
      <h3>📋 Kanban board</h3>
      Drag roles across <b>Wishlist → Applied → Assessment → Interview → Offer</b>. Optimistic updates, plus a keyboard and touch friendly "Move to" menu on every card.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>📈 Exact analytics</h3>
      Every status change is recorded, so conversion rates and the pipeline funnel count where each role has <i>been</i>, not just where it is now. Weekly and monthly trends in your own time zone.
    </td>
    <td valign="top">
      <h3>📅 Calendar and exports</h3>
      One click adds interviews to Google Calendar, Outlook or Apple Calendar (<code>.ics</code> with reminders). Export every application to CSV, safe against spreadsheet formula injection.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>🔐 Security first</h3>
      Revocable JWT sessions, "sign out other devices", password-confirmed account changes, layered rate limits, strict CSP, one-click data export and account deletion.
    </td>
    <td valign="top">
      <h3>⌨️ Power-user UX</h3>
      <kbd>Ctrl</kbd> + <kbd>K</kbd> command palette, light and dark themes, installable PWA, responsive from phone to ultrawide, and accessible forms and dialogs.
    </td>
  </tr>
</table>

## 🧰 Tech stack

<div align="center">

[![Tech stack](https://skillicons.dev/icons?i=react,vite,tailwind,js,nodejs,express,mongodb,githubactions,vercel&perline=9)](#technologies)

![Claude](https://img.shields.io/badge/Claude-Opus_5.5-D97757?style=for-the-badge&logo=anthropic&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-schemas-3E67B1?style=for-the-badge&logo=zod&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-revocable-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-3-22b5bf?style=for-the-badge)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)

</div>

## 📸 Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/dashboard-dark.png" alt="Dashboard in dark mode" /><p align="center"><sub><b>Dashboard</b> · totals, trends, pipeline</sub></p></td>
    <td width="50%"><img src="docs/screenshots/dashboard-light.png" alt="Dashboard in light mode" /><p align="center"><sub><b>Light theme</b> · follows your system</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/board.png" alt="Kanban board" /><p align="center"><sub><b>Board</b> · drag roles between stages</sub></p></td>
    <td><img src="docs/screenshots/application-detail.png" alt="Application page with AI assistant, skill match and timeline" /><p align="center"><sub><b>Application</b> · AI coach, skill match, timeline</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/applications.png" alt="Applications list" /><p align="center"><sub><b>Applications</b> · search, filter, export</sub></p></td>
    <td><img src="docs/screenshots/interviews.png" alt="Interviews list" /><p align="center"><sub><b>Interviews</b> · outcomes, notes, calendar</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/profile-security.png" alt="Security and privacy settings" /><p align="center"><sub><b>Security</b> · sessions, password, your data</sub></p></td>
    <td align="center"><img src="docs/screenshots/mobile.png" alt="Dashboard on a phone-sized screen" width="62%" /><p align="center"><sub><b>Mobile</b> · responsive and installable</sub></p></td>
  </tr>
</table>

<sub>The AI panel appears switched off in the screenshots, as it does when the server has no API key.</sub>

## 🚀 Quick start

```bash
git clone https://github.com/upendra8690/applytrack-ai.git
cd applytrack-ai

# 1 · API  (set MONGODB_URI and JWT_SECRET in server/.env; ANTHROPIC_API_KEY is optional)
cd server && npm install && cp .env.example .env && npm run dev

# 2 · Web app  (in a second terminal)
cd client && npm install && cp .env.example .env && npm run dev
```

Then open **<http://localhost:5173>** and create an account. Windows steps and fixes for common problems are in [Installation](#installation).

<p align="right"><a href="#readme">⬆ back to top</a></p>

## 📚 Documentation

<details>
<summary><b>Table of contents</b> (click to expand)</summary>

- [Problem statement](#problem-statement)
- [Features](#features)
- [Technologies](#technologies)
- [Architecture](#architecture)
- [Folder structure](#folder-structure)
- [Installation](#installation)
- [Environment variables](#environment-variables)
- [API documentation](#api-documentation)
- [Live demo](#live-demo)
- [Testing](#testing)
- [Code0 development documentation](#code0-development-documentation)
- [AI assistance](#ai-assistance)
- [Deployment](#deployment)
- [Known limitations](#known-limitations)
- [Future improvements](#future-improvements)
- [Roadmap](#-roadmap)
- [Contributing and security](#contributing-and-security)
- [License](#license)

</details>

## Problem statement

When you apply to many jobs at once, the details spread across email threads, spreadsheets and memory. It is easy to lose track of which company asked for a second round, when the next interview is, or which recruiter to follow up with. ApplyTrack AI keeps every application, interview and detail in one place. Each person sees only their own records.

## Features

### Accounts and security

- Register, log in and log out with an email address and password.
- Passwords are stored only as bcrypt hashes. The password field is hidden from normal queries.
- Password rules: at least 8 characters with a letter and a number, at most 72 bytes (bcrypt ignores anything longer, so the limit is counted in bytes, not characters), and not one of the most common passwords.
- Sign-in uses a JSON Web Token (JWT). Pages that need a signed-in user redirect to the sign-in page when there is no valid session.
- **Real sign-out.** Each token has a unique id. Signing out revokes that token on the server, so a copied token stops working too.
- **Change password** (needs the current one). It signs out every other device and keeps this one signed in.
- **Sign out other devices** with one button, for a lost phone or a shared computer.
- **Changing the sign-in email needs the current password,** so a stolen session alone cannot take over the account.
- **Download my data:** everything stored about you as one JSON file.
- **Delete my account:** needs the password, removes the account and every record that belongs to it, and ends all sessions.
- Every application and interview is checked against the signed-in user. Another user's record returns 404, the same as a record that does not exist.
- Rate limits, per IP address unless noted: 10 failed logins per 15 minutes; 10 wrong current-password attempts per 15 minutes per user; 20 new accounts per hour; 20 AI requests per hour per user; and 1,000 API requests per 15 minutes overall.
- The frontend is served with a strict Content-Security-Policy (no inline or third-party scripts), HSTS, and headers that block framing and MIME sniffing. The API uses Helmet's security headers and accepts browser requests only from the frontend's own address.
- Dependencies are checked for known vulnerabilities on every CI run (`npm audit`), and Dependabot opens weekly update pull requests.

### Applications

- Add, view, edit and delete applications.
- Fields: company name, job title, job description, location, employment type (Full-time, Part-time, Internship or Contract), salary range with currency, applied date, recruiter name, email and phone, job posting URL, and status.
- Six statuses: Wishlist, Applied, Assessment, Interview, Offer and Rejected. When an application moves past Wishlist and has no applied date, the applied date is set to the current date and time.
- Search by company or job title. Filter by status and location. Sort by applied date, newest or oldest. Results are shown 10 per page.
- A skill match on each application compares your profile skills with the job title and description. It is keyword matching and works without any AI key.
- Every status change is recorded with its date. Each application shows a status timeline.
- A Kanban board shows one column per status. Drag a card to another column, or use its "Move to" menu, to change the status.
- Export every application to a CSV file that opens in Excel or Google Sheets. Values that a spreadsheet would run as formulas are neutralised.

### AI career assistant

An optional assistant powered by Claude (Anthropic). It is switched on when the server has an `ANTHROPIC_API_KEY`. Without a key, the app works normally and the panel explains how to switch it on.

On each application, it reads the job details and your profile (name, education, skills and preferred roles) and offers three tools:

- **Job fit:** a score from 0 to 100, a short verdict, strengths, gaps, next steps and keywords for your CV.
- **Cover letter:** a tailored draft, with optional notes on what to emphasise. It uses only facts from your profile and marks missing details as `[placeholders]`. One click copies it.
- **Interview prep:** likely questions with why they are asked and how to answer, questions to ask the interviewer, and what to research.

Results are saved, so opening the application again costs nothing.

**AI agents** (same API key):

- **Job import agent.** On the New application page, paste a job link (or the posting text) and press **Import**. Claude reads the page with Anthropic's web-fetch tool and fills in company, title, location, type, description, salary and recruiter. Nothing is saved until you review the form and press save. The page is fetched on Anthropic's side, never by your server, so a pasted link cannot make the server reach internal addresses. Sites that need a sign-in, such as LinkedIn, cannot be read; paste the text instead.
- **Job-search copilot.** The **Copilot** button (or <kbd>Ctrl</kbd>+<kbd>K</kbd> → "Ask the AI copilot") opens a chat that can read your own applications, interviews and pipeline numbers: "What should I follow up on this week?", "Which applications have gone quiet?", "Move Lumen to Interview and schedule a technical round Tuesday at 3 pm". It never changes anything by itself. Each suggested change appears as a card with **Confirm** and **Dismiss**, and only a confirmed change is made, through the normal validated API. Dates are worked out in your own time zone. The conversation lives in your browser tab and is not stored on the server. Generating again replaces the saved result. Each user can make 20 AI requests per hour by default (`AI_RATE_LIMIT_MAX`); insights, imports and copilot messages share that limit. Answers are structured JSON checked against a schema, and if a safety check declines a request, the API retries on a fallback model in the same call.

### Interviews

- Schedule an interview with a date and time, a type (Phone, Video, Technical, HR or On-site), a meeting link and preparation notes.
- Record the outcome as Pending, Passed, Failed or Cancelled.
- Upcoming pending interviews appear on the dashboard, up to five at a time.
- **Add to calendar** downloads an `.ics` file of pending interviews (from 30 days ago onwards), with a reminder one hour before each. It imports into Google Calendar, Outlook and Apple Calendar.

### Dashboard

- Totals for all applications, applied roles, interviews scheduled, offers and rejections.
- Success rate, interview conversion rate and offer conversion rate. Each shows a dash when there is nothing to divide by yet. The rates use status history, so they are exact: a role that reached interview and was later rejected still counts as interviewed.
- A pipeline funnel: how many applications reached Applied, Assessment, Interview and Offer.
- A status chart and a trend chart that counts applications by week or by month, in your own time zone.
- Recent activity, the latest changed applications.

### Profile

- Name, email, education, skills, resume link and preferred roles.

### Interface

- A sidebar on desktop and a slide-out menu on phones.
- Loading skeletons, empty states, and success and error notifications.
- Light and dark theme, which follows your system setting until you choose one.
- A command palette: press **Ctrl+K** (**Cmd+K** on a Mac) to jump to any page, run an action such as an export, or open an application by name.
- Installable as an app (a Progressive Web App). In Chrome or Edge, use **Install app** in the address bar; on a phone, use **Add to Home screen**. The app shell opens offline; your records always come fresh from the server.

## Technologies

| Layer | Technology | Version used in this project |
|---|---|---|
| Frontend | React, with JavaScript (not TypeScript) | 19.3.1 |
| Frontend | Vite | 8.4.2 |
| Frontend | Tailwind CSS, with the `@tailwindcss/vite` plugin | 4.3.5 |
| Frontend | React Router | 8.5.4 |
| Frontend | Axios | 1.22.0 |
| Frontend | Recharts | 3.11.3 |
| Frontend | Lucide React (icons) | 1.91.0 |
| Backend | Node.js | 22.12 or newer for the server; 22.22 or newer for the client tools |
| Backend | Express (REST API) | 5.3.0 |
| Backend | Mongoose (MongoDB models) | 9.13.4 |
| Backend | jsonwebtoken (JWT) | 9.0.3 |
| Backend | bcrypt (password hashing) | 6.0.0 |
| Backend | express-validator | 7.3.2 |
| Backend | helmet, cors, express-rate-limit, dotenv | 9.0.0, 2.8.6, 8.7.6, 18.0.10 |
| Backend | Anthropic TypeScript SDK (`@anthropic-ai/sdk`) for the AI assistant | 1.20.0 |
| Backend | Zod (schemas for structured AI output) | 4.6.7 |
| Database | MongoDB Atlas | Cloud service |
| Testing | Node's built-in test runner with supertest (server) | 7.3.2 for supertest |
| Testing | Vitest with Testing Library (client) | 5.1.2 for Vitest |
| CI and security | GitHub Actions, CodeQL, npm audit, Dependabot | |

The version numbers are the ones installed in this repository. They were checked on 13 December 2026.

## Architecture

```mermaid
flowchart LR
    subgraph Client["client/ · React 19 + Vite + Tailwind CSS 4"]
        UI["Pages and components"] --> SVC["Service layer (Axios)"]
    end

    subgraph Server["server/ · Express 5 REST API"]
        RL["Rate limits, Helmet, CORS"] --> AUTH["Auth: JWT, revocation, session version"]
        AUTH --> VAL["Validators"]
        VAL --> CTRL["Controllers"]
    end

    USER(["Browser or installed PWA"]) --> UI
    SVC -- "HTTPS, JSON, Bearer token" --> RL
    CTRL --> DB[("MongoDB: users, jobapplications, interviews, aiinsights, revokedtokens")]
    CTRL -. "optional, structured JSON" .-> AI[["Claude API"]]
```

In plain English, here is how one request moves through the server:

1. The **route** file matches the method and the address, for example `PATCH /api/applications/:id`.
2. The **auth middleware** reads the token, checks its signature and expiry, and records who is asking. Requests without a valid token stop here with status 401.
3. The **validator** checks the body, the id and the query. Bad input stops here with status 400.
4. The **controller** does the work. Every query includes the signed-in user's id, so one user cannot reach another user's records.
5. The **model** reads or writes MongoDB and applies its schema rules.
6. The response is JSON with a proper status code. Every error uses the same shape, and a single error handler produces it.

The React app never talks to MongoDB. It only calls the API.

## Folder structure

```
applytrack-ai/
├── .gitignore
├── LICENSE
├── README.md
├── .github/workflows/ci.yml     Runs every test, lint and build on push and pull request
├── docs/
│   ├── CODE0_LOG.md             Code0 activities (real activities only)
│   ├── DEPLOYMENT.md            Atlas, Render and Vercel steps
│   ├── TESTING.md              The 12 test areas, how to run them, and the results
│   └── screenshots/             Screenshots for this README
├── client/                      React frontend (deployed to Vercel, root folder: client)
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── public/                  favicon, manifest.webmanifest and sw.js (installable app)
│   ├── package.json
│   ├── vercel.json              Rewrites every path to index.html, so refreshing a page works
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx              Route table
│       ├── main.jsx             Starts the app and wraps it in providers
│       ├── index.css            Tailwind import and theme styles
│       ├── components/          Shared pieces: tables, forms, charts, dialogs, skeletons,
│       │                        AI assistant panel, status timeline, command palette
│       ├── context/             AuthContext, ToastContext, ThemeContext
│       ├── hooks/               useAuth, useToast, useTheme, useAsync, useDebounce, usePageTitle
│       ├── layouts/             AppLayout (sidebar) and AuthLayout
│       ├── pages/               Sign in, register, dashboard, board, applications,
│       │                        application form, interviews, profile, not found
│       ├── services/            API calls. api.js sets up Axios and the token handling.
│       ├── test/setup.js        Test setup
│       └── utils/               Validators, formatters, data mappers, constants
└── server/                      Express REST API (deployed to Render, root folder: server)
    ├── .env.example
    ├── app.js                   Builds the Express app (tests import it without starting a port)
    ├── server.js                Connects to MongoDB and starts listening
    ├── package.json
    ├── config/                  env.js checks the settings. db.js connects to MongoDB.
    ├── controllers/             auth, profile, applications, interviews, dashboard, ai
    ├── middleware/              auth, database, validate, error, notFound, rateLimit
    ├── models/                  User, JobApplication, Interview, AiInsight
    ├── routes/                  One router per area, all mounted under /api
    ├── tests/
    │   ├── helpers/             Test database helper and test data
    │   ├── integration/         API tests that need a test database
    │   └── unit/                Tests that run without a database
    ├── utils/                   AppError, JWT, password hashing, analytics, skill match, constants,
    │                            aiAssistant (Claude), csv and ical exports
    └── validators/              Input rules for each area
```

## Installation

You need Windows with PowerShell, Git, Node.js 22.22.0 or newer, and a MongoDB Atlas cluster. Check your Node.js version with `node -v`. If it is older than 22.22.0, install a current Node.js release from nodejs.org.

The commands below assume you have already cloned the repository. Replace `<your-username>` with your GitHub username.

```powershell
# 1. Get the code
git clone https://github.com/<your-username>/applytrack-ai.git
cd applytrack-ai

# 2. Backend: install packages and create your local settings file
cd server
npm install
Copy-Item .env.example .env
```

Open `server\.env` in VS Code. Set `MONGODB_URI` to your Atlas connection string, and set `JWT_SECRET` to a value you generate with this command:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the output into `JWT_SECRET`. Keep the real `.env` file private. It is ignored by Git.

```powershell
# 3. Start the backend (keep this window open)
npm run dev
```

Open a second PowerShell window for the frontend:

```powershell
# 4. Frontend: install packages and create your local settings file
cd ..\client
npm install
Copy-Item .env.example .env

# 5. Start the frontend
npm run dev
```

Open http://localhost:5173 in your browser and create an account.

### Common setup problems

| Problem | What to do |
|---|---|
| `running scripts is disabled on this system` | Run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`, then open a new window. |
| The server stops with `Missing required environment variable(s)` | Fill in every value named in the message in `server\.env`. |
| The server stops with `JWT_SECRET must be at least 32 characters long` | Generate a new secret with the command above. |
| The server stops with `Startup failed` and a database message | Check the Atlas user, password, network access and connection string. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). |
| `npm install` fails while building `bcrypt` | Install the current Node.js LTS release and run `npm install` again. If it still fails, you can switch to bcryptjs, a pure JavaScript package with the same `hash` and `compare` functions. The password code is in `server/utils/password.js`. |

## Environment variables

Each package has an example file. Copy it to a file named `.env` in the same folder and fill in your own values. Never commit the real `.env` file or paste real values into the README, a commit message or a chat.

`server/.env.example`:

```
PORT=5000
NODE_ENV=development

# MongoDB Atlas connection string. URL-encode special characters in the password.
MONGODB_URI=mongodb+srv://<db-user>:<url-encoded-password>@<cluster-host>/applytrack?retryWrites=true&w=majority

# At least 32 random characters. The README shows how to generate one.
JWT_SECRET=replace-with-at-least-32-random-characters
JWT_EXPIRES_IN=1d

# Exact origin of the frontend, with no trailing slash.
CLIENT_URL=http://localhost:5173

# Failed login attempts allowed per 15 minutes, per IP address.
LOGIN_RATE_LIMIT_MAX=10

# New accounts allowed per hour, per IP address.
REGISTER_RATE_LIMIT_MAX=20

# All API requests allowed per 15 minutes, per IP address (a guard against floods).
API_RATE_LIMIT_MAX=1000

# Used only by "npm test" for the database tests. The database name must contain "test".
TEST_MONGODB_URI=

# Optional: the AI career assistant (job fit, cover letters, interview prep), powered by Claude.
# Leave ANTHROPIC_API_KEY empty to switch it off; everything else still works.
# Get a key at https://console.anthropic.com. Each AI request is billed to that key.
ANTHROPIC_API_KEY=
AI_MODEL=claude-opus-5-5
# AI requests allowed per signed-in user per hour.
AI_RATE_LIMIT_MAX=20
```

`client/.env.example`:

```
# Copy this file to client/.env. Vite reads only variables that start with VITE_.
# Use the full address of the API, including /api at the end.
# On Vercel, set this same variable in Project Settings > Environment Variables, then redeploy.
VITE_API_BASE_URL=http://localhost:5000/api
```

| Variable | Used by | Required | Meaning |
|---|---|---|---|
| `PORT` | Server | No (default 5000) | The port the API listens on. Render sets this for you, so leave it out there. |
| `NODE_ENV` | Server | No | `development` locally, `production` when deployed. |
| `MONGODB_URI` | Server | Yes | Your MongoDB Atlas connection string. |
| `JWT_SECRET` | Server | Yes | Secret used to sign tokens. At least 32 characters. |
| `JWT_EXPIRES_IN` | Server | No (default `1d`) | How long a sign-in lasts. |
| `CLIENT_URL` | Server | No (default `http://localhost:5173`) | The only browser origin the API accepts. |
| `LOGIN_RATE_LIMIT_MAX` | Server | No (default 10) | Failed sign-in attempts allowed per 15 minutes. The same number limits wrong current-password attempts per user. |
| `REGISTER_RATE_LIMIT_MAX` | Server | No (default 20) | New accounts allowed per hour from one address. |
| `API_RATE_LIMIT_MAX` | Server | No (default 1000) | All API requests allowed per 15 minutes from one address. |
| `TEST_MONGODB_URI` | Server tests | No | A test database for the database tests. Its name must contain `test`. The tests delete data in it. |
| `ANTHROPIC_API_KEY` | Server | No | Switches on the AI career assistant. Without it, the AI panel explains that the feature is off. Keep it secret; requests are billed to it. |
| `AI_MODEL` | Server | No (default `claude-opus-5-5`) | The Claude model the assistant uses. |
| `AI_RATE_LIMIT_MAX` | Server | No (default 20) | AI requests allowed per signed-in user per hour. |
| `VITE_API_BASE_URL` | Client | Yes for a deployed build | The API address the browser calls. Vite fixes this value when the app is built, so redeploy after you change it. |

## API documentation

The base address is `http://localhost:5000/api` on your computer. Every request and response uses JSON.

Routes marked **Yes** in the Signed in column need this header:

```
Authorization: Bearer <token>
```

The token comes from the register or login response.

### Health

| Method | Path | Signed in | Response |
|---|---|---|---|
| GET | `/api/health` | No | `200 {"status":"ok","database":"connected","uptimeSeconds":...}`, or `503` with `"status":"degraded"` and `"database":"disconnected"` |

### Authentication

| Method | Path | Signed in | Body | Response |
|---|---|---|---|---|
| POST | `/api/auth/register` | No | `name`, `email`, `password` | `201 {"token", "user"}`. Too many sign-ups from one address return `429`. |
| POST | `/api/auth/login` | No | `email`, `password` | `200 {"token", "user"}`. Wrong details return `401`. Too many failures return `429`. |
| POST | `/api/auth/logout` | Token optional | none | `204`. When a valid token is sent, it is revoked: it stops working everywhere, until it would have expired anyway. |
| GET | `/api/auth/me` | Yes | none | `200 {"user"}` |

Password rules: at least 8 characters and at most 72 bytes, with at least one letter and one number, and not a common password. Name: 2 to 80 characters.

A token is accepted only while its account exists, it has not been signed out, and it was issued after the latest password change or "sign out other devices". Otherwise the API answers `401`.

### Profile

| Method | Path | Signed in | Body | Response |
|---|---|---|---|---|
| GET | `/api/profile` | Yes | none | `200 {"user"}` |
| PATCH | `/api/profile` | Yes | Any of `name`, `email`, `education`, `skills` (list), `resumeUrl`, `preferredRoles` (list). A new `email` also needs `currentPassword`. | `200 {"user"}`. A wrong or missing `currentPassword` for an email change returns `403`. A new email already used by another account returns `409`. |
| PATCH | `/api/profile/password` | Yes | `currentPassword`, `newPassword` | `200 {"token", "user"}`. Other devices are signed out; use the new token on this one. A wrong current password returns `403`. |
| POST | `/api/profile/sessions/revoke` | Yes | none | `200 {"token", "user"}`. Signs out every other device. |
| GET | `/api/profile/export` | Yes | none | `200` JSON file with your profile, applications, interviews and AI results, sent as a download. It never contains the password hash. |
| DELETE | `/api/profile` | Yes | `password` | `204`. Deletes the account and all of its records. A wrong password returns `403`. |

Wrong current-password attempts on these routes are limited per user (`LOGIN_RATE_LIMIT_MAX` per 15 minutes) and then return `429`.

### Applications

| Method | Path | Signed in | Body or query | Response |
|---|---|---|---|---|
| GET | `/api/applications` | Yes | Query: `search`, `status`, `location`, `sort` (`newest` or `oldest`), `page`, `limit` (1 to 100, default 10) | `200 {"data": [...], "pagination": {"page", "limit", "total", "totalPages"}}` |
| POST | `/api/applications` | Yes | `companyName`, `jobTitle` (required), and any other application field | `201` with the new application |
| GET | `/api/applications/:id` | Yes | none | `200` with the application, or `404` |
| PATCH | `/api/applications/:id` | Yes | Any application field. Only the fields you send change. | `200` with the updated application |
| DELETE | `/api/applications/:id` | Yes | none | `204`. The application's interviews and saved AI results are deleted too. |
| GET | `/api/applications/export.csv` | Yes | none | `200` CSV file of all your applications (up to 5,000), newest first, sent as a download |
| GET | `/api/applications/:id/match` | Yes | none | `200 {"applicationId", "score", "matchedSkills", "missingSkills", "note"}`. `score` is a number from 0 to 100, or `null` when your profile has no skills. |

Application fields: `companyName`, `jobTitle`, `jobDescription`, `location`, `employmentType`, `status`, `appliedDate`, `salary` (`min`, `max`, `currency`), `recruiter` (`name`, `email`, `phone`) and `jobUrl`. The server ignores any `owner` or `statusHistory` value sent by the client.

Responses also include `statusHistory`: a list of `{"status", "changedAt"}`, oldest first, written by the server whenever the status changes (up to the latest 50 changes).

### AI assistant

| Method | Path | Signed in | Body | Response |
|---|---|---|---|---|
| GET | `/api/ai/status` | Yes | none | `200 {"enabled", "model"}`. `enabled` is false when the server has no `ANTHROPIC_API_KEY`. |
| GET | `/api/applications/:id/ai` | Yes | none | `200 {"data": {"fit"?, "cover-letter"?, "interview-prep"?}}`, the saved result of each tool that has been run |
| POST | `/api/ai/import-job` | Yes | Exactly one of `url` (http or https link) or `text` (40 to 20,000 characters) | `200 {"application"}` with form fields (`companyName`, `jobTitle`, `location`, `employmentType`, `jobDescription`, `jobUrl`, `salary`, `recruiter`). Nothing is saved. `422` when the page cannot be read or is not a job posting. |
| POST | `/api/ai/copilot` | Yes | `messages`: 1 to 20 turns of `{"role": "user" \| "assistant", "content"}` (up to 4,000 characters each, 24,000 in total), starting and ending with the user; optional `timeZone` | `200 {"reply", "proposals"}`. Each proposal is `update_status` or `schedule_interview` with the application, the change and a reason. Proposals are not applied; the client applies a confirmed one through the normal endpoints. |
| POST | `/api/applications/:id/ai/:tool` | Yes | `tool` is `fit`, `cover-letter` or `interview-prep`. Optional body: `instructions` (up to 500 characters) | `201` with `{"tool", "model", "result", "updatedAt"}`. `503` when AI is off, `429` over the hourly limit, `422` when the AI declines, `502` when the AI service fails. |

Result shapes: `fit` is `{"score", "verdict", "strengths", "gaps", "suggestions", "keywordsToAdd"}`; `cover-letter` is `{"subject", "body"}`; `interview-prep` is `{"questions": [{"question", "category", "whyTheyAsk", "answerTips"}], "questionsToAsk", "researchTopics"}`.

### Interviews

| Method | Path | Signed in | Body or query | Response |
|---|---|---|---|---|
| GET | `/api/interviews` | Yes | Query: `upcoming=true` shows only pending interviews dated now or later | `200 {"data": [...]}`, earliest first, up to 200 |
| POST | `/api/interviews` | Yes | `application` (the id of one of your applications), `scheduledAt` (ISO date and time), and optionally `interviewType`, `outcome`, `meetingLink`, `prepNotes` | `201` with the interview. Its `application` field holds the company, job title and status. |
| PATCH | `/api/interviews/:id` | Yes | Any interview field | `200` with the updated interview |
| DELETE | `/api/interviews/:id` | Yes | none | `204` |
| GET | `/api/interviews/calendar.ics` | Yes | none | `200` iCalendar file of pending interviews from 30 days ago onwards, sent as a download |

### Dashboard

| Method | Path | Signed in | Query | Response |
|---|---|---|---|---|
| GET | `/api/dashboard/summary` | Yes | none | `200` with `totals`, `statusBreakdown`, `rates`, `funnel` (`[{"stage", "count"}]` for Applied, Assessment, Interview and Offer), `upcomingInterviews` (up to 5) and `recentActivity` (up to 8) |
| GET | `/api/dashboard/trends` | Yes | `period` (`weekly` or `monthly`, default `weekly`) and `tz` (an IANA time zone such as `Asia/Kolkata`, default `UTC`) | `200 {"period", "timeZone", "points": [{"label", "count"}]}`, with 12 points, oldest first |

A rate is `null` when there is nothing to divide by yet. Rates use each application's status history, so a stage counts as reached if the application was ever at that stage or a later one. Success rate is applications that reached Offer divided by applications that left Wishlist. Interview conversion is applications that reached Interview or Offer divided by applications that left Wishlist. Offer conversion is applications that reached Offer divided by those that reached Interview or Offer. Records saved before history existed count only their current status.

### Errors

Every error has the same shape:

```json
{
  "error": {
    "message": "Validation failed",
    "details": [
      { "field": "companyName", "message": "Company name is required" }
    ]
  }
}
```

`details` appears only with status 400, and it lists each invalid field.

| Status | Meaning |
|---|---|
| 200 | Read or update succeeded |
| 201 | Record created |
| 204 | Deleted, or signed out. No body is sent. |
| 400 | Invalid input, invalid JSON, or an invalid id |
| 401 | Missing, invalid or expired token, or a wrong email or password |
| 404 | Record not found, or it belongs to another user. Unknown routes also return 404. |
| 409 | Email already registered |
| 413 | Request body larger than 100 kB |
| 429 | Too many failed login attempts |
| 500 | Unexpected server error. The message is generic, and the details are written to the server log only. |
| 503 | Database not connected |

## Live demo

**Not deployed yet.** Add the frontend and backend links here after the deployment checks in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) pass. The free hosting plan may pause the backend when it is idle, so the first request can take up to about a minute.

## Testing

Full instructions, the 12 test areas and the recorded results are in [docs/TESTING.md](docs/TESTING.md).

Short version, run in PowerShell:

```powershell
# Backend unit tests. These need no database.
cd server
npm test

# Backend database tests. Use a separate test database, never your real one.
$env:TEST_MONGODB_URI = "mongodb+srv://<test-user>:<password>@<cluster-host>/applytrack_test?retryWrites=true&w=majority"
npm test
Remove-Item Env:TEST_MONGODB_URI

# Frontend checks
cd ..\client
npm run lint
npm test
npm run build
```

Current status (13 December 2026): all 129 backend tests pass, including the database tests, run against a local MongoDB 8.3 test database. All 50 frontend tests pass, and the frontend lint and build pass. The AI tests use a stand-in for the Claude client, so they check the request and the handling of answers without calling the real API. The GitHub Actions workflow in `.github/workflows/ci.yml` runs all of these on every push to `main` and every pull request. Earlier results are recorded in `docs/TESTING.md`.

## Code0 development documentation

This assessment asks for Code0 use during development. The log is in [docs/CODE0_LOG.md](docs/CODE0_LOG.md). It records each real Code0 activity: the task, the prompt, the help received, the changes made, what was checked independently, and the outcome.

## AI assistance

Parts of this codebase were written with help from Claude, an AI assistant made by Anthropic. The author is responsible for every file in the repository and for being able to explain it.

## Deployment

The planned hosting is Vercel for the frontend, Render for the backend and MongoDB Atlas for the database. The step-by-step guide, the environment variables for each service and the checks to run afterwards are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Known limitations

- **Skill match is keyword matching.** It counts how many of your profile skills appear as whole words in the job title or description. For an analysis that understands meaning, use the AI assistant's Job fit tool.
- **The copilot and the import agent also send data to Anthropic.** A copilot message sends the conversation plus the records the copilot reads to answer it (applications, interviews and pipeline numbers). An import sends the link or the pasted text. Each copilot message can take several model calls, so it costs more than a single insight. The copilot's conversation is kept only in the browser tab.
- **The AI assistant sends data to Anthropic and costs money.** When you run an AI tool, the job details and your name, education, skills and preferred roles are sent to the Claude API, and the request is billed to the server's API key. AI answers can be wrong. It does not read your resume, which is only a link.
- **The board shows the 100 most recent applications.** Older ones stay in the Applications list.
- **Status history starts with this version.** For an application saved earlier, the first change records its old status, dated from its applied date (or creation date), so earlier intermediate stages are not known.
- **The interview form lists only the 100 newest applications.** When you edit an older interview, its own application is still shown. The interview list shows up to 200 interviews.
- **The rate limits are kept in memory.** Each running copy of the server keeps its own count, so several copies would allow more attempts in total.
- **Each request checks the session in the database.** Real sign-out and revocation need one small lookup of the user and the revoked-token list per request. This is fast with the indexes the app creates, but it is not free.
- **The token is stored in localStorage.** Scripts on the page could read it, so a cross-site scripting bug would be serious. The strict Content-Security-Policy (no inline or third-party scripts) and React's escaping reduce that risk, and a stolen token can be ended with sign-out, a password change or "sign out other devices". An httpOnly cookie would be safer still but needs more setup across two domains.
- **Registration reveals taken emails.** It returns 409 for an email that already has an account. This gives a clear message, at the cost of revealing which emails are registered. Sign-in does not reveal this.
- **There is no email verification and no "forgot password" reset.** Both need an email-sending service. A signed-in user can change their password from the profile page.
- **The resume is a link.** The app does not upload or store resume files.
- **Reminders appear on the dashboard and in the calendar file.** The `.ics` export adds a reminder one hour before each interview, but the app sends no email or push reminders itself. A calendar file is a snapshot: download it again after you change interviews.
- **Free hosting may pause.** The first request after a pause can take up to about a minute.
- **Database tests need a separate test database.** Locally they run only when `TEST_MONGODB_URI` is set. The GitHub Actions workflow runs them against a MongoDB container on every push to `main` and every pull request.
- **Search is a case-insensitive text match.** It is not a full-text search index, so it is fine for a personal list but would be slow for very large data sets.
- **Deleting an application removes its interviews in two steps.** A database transaction would make this all-or-nothing.

## Future improvements

- Email reminders for upcoming interviews, sent by a scheduled job.
- Letting the AI assistant read an uploaded resume, so the fit analysis and cover letter can use your real experience.
- A live calendar subscription link instead of a downloaded file, so calendar apps stay up to date.
- Resume upload, with file storage in a cloud bucket.
- httpOnly cookies and refresh tokens, instead of a token in localStorage.
- A MongoDB text index for search, and a transaction when an application is deleted.
- End-to-end browser tests, for example with Playwright.
- Pagination for the interview list and a searchable application picker in the interview form.

## Contributing and security

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow and checks, and use the issue templates for bugs and ideas. Please report security problems privately as described in [SECURITY.md](SECURITY.md), not in a public issue.

## License

This project is released under the MIT License. See [LICENSE](LICENSE).

## 🧭 Roadmap

- [x] Applications, interviews, profile and dashboard
- [x] AI career coach: job fit, cover letter, interview prep
- [x] AI agents: job import from a link, and a job-search copilot with confirm-before-change
- [x] Status history, exact conversion rates and pipeline funnel
- [x] Kanban board, CSV export and calendar export
- [x] Command palette and installable PWA
- [x] Revocable sessions, account security, data export and deletion
- [x] CI with tests, lint, `npm audit` and CodeQL; Dependabot updates
- [ ] AI reads an uploaded resume for richer fit analysis
- [ ] Email reminders and "forgot password" via an email service
- [ ] Live calendar subscription link
- [ ] httpOnly cookie sessions with refresh tokens
- [ ] End-to-end browser tests with Playwright

## ⭐ Star history

<a href="https://star-history.com/#upendra8690/applytrack-ai&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=upendra8690/applytrack-ai&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=upendra8690/applytrack-ai&type=Date" />
    <img alt="Star history chart" src="https://api.star-history.com/svg?repos=upendra8690/applytrack-ai&type=Date" width="70%" />
  </picture>
</a>

---

<div align="center">

**If ApplyTrack AI helps your job search, give it a ⭐. It helps others find it too.**

Built with ❤️ for job seekers everywhere · [Report a bug](https://github.com/upendra8690/applytrack-ai/issues/new?template=bug_report.yml) · [Request a feature](https://github.com/upendra8690/applytrack-ai/issues/new?template=feature_request.yml)

<a href="#readme">⬆ Back to top</a>

</div>
