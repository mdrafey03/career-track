# Career Track: plan for approval

Status: **draft, nothing built or installed yet.** Mockup: [mockup/index.html](../mockup/index.html).

## 1. The idea in one line

Fit Track for the job switch: one private app that holds your profile, the Bangalore roles worth applying to (scored against you), a tailored CV per role, interview prep per company, every application's stage, and a daily log of office work and learning.

## 2. How it fits together

There are two parts, because finding and scoring jobs needs an AI, and a public web page can't call Claude without a paid API key sitting on a server.

| Part | What it is | Where it runs |
| --- | --- | --- |
| **Career Track app** | The site you open every day: dashboard, jobs inbox, applications board, prep notes, daily log, weekly report. Same stack and feel as Fit Track. | GitHub Pages, its own repo, phone + laptop (PWA, works offline) |
| **The engine: Career Ops** | Open-source job-search agent (MIT, 89k stars). Scans company job boards, scores each role 1–5 against your CV, writes a tailored ATS CV (PDF) and cover letter, runs company research, interview prep and mock interviews. It never submits an application: you press Submit. | Locally, inside Claude Code, in `D:\Projects\career-track\engine` |

The app reads what the engine produces (its reports, scored inbox and tracker files) through an **Import** button, so every score, tailored CV and prep doc shows up in the app. Your resume stays on your PC and goes only to Claude when the engine runs.

**Later, optional (phase 3):** AI inside the app itself (tailor a CV or run a mock interview from your phone) through a small Cloudflare Worker, like Fit Track's sync service, using an Anthropic API key. That costs per use and needs a key, so it waits for your OK.

## 3. Screens (see the mockup)

1. **Today**: office work and learning logged today, learning streak, pipeline counts, top three new matches, next interview.
2. **Jobs**: scored roles in Bangalore at top companies. Filters: score, company tier, role, posted date. Each card says why it fits and what's missing.
3. **Role detail + CV tailoring**: the job's requirements beside your evidence, gaps, and the tailored CV bullets for this role (download the PDF).
4. **Interview prep**: company brief (what they build, recent news, culture, interview process), likely questions by round, your STAR story bank, and a mock-interview log with scores.
5. **Applications**: board with Saved → Applied → Screening → Interview → Offer → Closed, dates, follow-up reminders, outcome.
6. **Daily log** (the Fit Track part): office tasks and wins (they become CV bullets later), learning sessions (topic, minutes, resource), weekly hours chart, streaks.
7. **Weekly report**: applications sent, interviews, learning hours, wins, next week's focus.
8. **Settings**: profile, target roles, salary floor, company list, backup/restore, sync.

## 4. Data and privacy

- Same as Fit Track: everything saves on the device first (IndexedDB), offline-first, Download backup.
- Cross-device sync reuses Fit Track's design (encrypted on the device, a sync code instead of a login) on a **separate** Worker and database, so career data never mixes with fitness data.
- Resume and CVs never go into the public repo. The repo holds code only.

## 5. Stack

Copied from Fit Track: React 19, TypeScript, Vite, Tailwind 4, shadcn/ui, Zustand, IndexedDB (idb), Recharts, PWA, Vitest, oxlint, deploy to GitHub Pages by GitHub Actions. Its own brand colours (navy → teal → gold) so it doesn't look like Fit Track.

## 6. Phases

| Phase | What you get | Needs your OK for |
| --- | --- | --- |
| **1. App shell** | Daily log, applications board, manual job entries, prep notes, weekly report. Useful from day one, no AI. | `npm install` of the Fit Track packages in the new folder; a new GitHub repo |
| **2. Engine** | Career Ops set up with your resume and a Bangalore company list; Import in the app. | Installing Career Ops (`npm install`, ~200 MB incl. a Playwright browser for PDFs) |
| **3. In-app AI + sync** | Tailor/mock-interview from the phone; sync across devices. | Anthropic API key (cost), Cloudflare deploy |

## 7. Honest limits

- Career Ops scans company career boards (Greenhouse, Lever, Ashby, Workday, SuccessFactors, plus dedicated readers for Google, Amazon, Atlassian and others, and its 50,000-company map), the Indian ATS platforms **Darwinbox** and **Keka**, and the Indian job boards **Instahyre** and **Internshala** (with a Bangalore filter), plus Wellfound for startups and LinkedIn job-alert emails you paste in. It has India-specific modes (`modes/in/`: pipeline, apply, offer). **Naukri and Foundit can't be scanned**: you paste a Naukri posting and it's scored like any other. We'll check the company list on day one.
- Its PDF step uses Playwright's Chromium. Your PC is Windows on ARM64, so we test that first; if it fails, the CV comes out as Markdown/DOCX instead.
- Scores are a guide. It rewrites your real CV, never invents experience, and you read every CV before sending.

## 8. Questions for you

1. Your current role, years of experience, and the roles you're targeting (title + level)?
2. "Top companies": a list you have in mind, or shall I propose one (product companies + GCCs in Bangalore)?
3. Where's your resume file (PDF/DOCX path)?
4. Salary floor and notice period (used for scoring and filtering; stays on your PC)?
5. New repo name (e.g. `mdrafey03/career-track`), and a domain or just the GitHub Pages link?
