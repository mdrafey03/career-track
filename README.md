# Career Track

A private hub for a job switch: a 9-week interview prep plan (45 minutes each weekday), a list of Bangalore companies to rate, scored jobs, an applications board, a question bank with STAR stories and mock interviews, and a daily log of office work and learning, with a weekly report.

It opens straight to your dashboard. There is no login and no server: everything is saved in the browser on the device you use (IndexedDB) and works offline. Download a backup from **Settings** now and then, and restore it to move to another device.

## Two parts

| Part | What it does | Where |
| --- | --- | --- |
| **The app** (this repo) | Plan, log, companies, jobs, applications, interview prep, report | GitHub Pages; on your phone and laptop |
| **The engine**: [Career Ops](https://github.com/career-ops-hq/career-ops) (MIT) | Scans company job boards, scores jobs 1–5 against your CV, tailors an ATS CV (PDF) and cover letter, company research, mock interviews | `engine/` on your PC, run inside Claude Code. Never committed |

Your resume goes in `private/resume/`. Both `private/` and `engine/` are in `.gitignore`: personal data never reaches GitHub.

### Using the engine

```powershell
cd D:\Projects\career-track\engine
claude
```

The first time, it asks for your CV and target roles. Then:

- **scan**: new jobs from the boards in `portals.yml` (Instahyre, Internshala, Darwinbox, Keka, Workday, Greenhouse, Lever, Ashby and more). Naukri can't be scanned; paste Naukri links instead.
- **paste a job link**: score, report, tailored CV PDF and a tracker row. It never applies for you.
- **deep research &lt;company&gt;**, **interview prep for &lt;role&gt; at &lt;company&gt;**, **practice interview**.

Bring the results into the app:

```powershell
cd D:\Projects\career-track
npm run engine:export
```

Then **Jobs → Import** and choose `private\career-ops-export.json`.

## Develop

```powershell
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests: plan logic, company fit, streaks, backups, the Career Ops import |
| `npm run lint` | Lint |
| `npm run build` | Type-check and build to `dist/` |

Every push to `main` runs the tests, builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## Stack

React, TypeScript, Vite, Tailwind CSS, Zustand, IndexedDB, Recharts, and a service worker for offline use.
