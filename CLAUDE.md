# Career Track: working rules

- Separate from Fit Track (`D:\Projects\fit-track`, repo mdrafey03/Sup). Never touch Fit Track from here.
- The owner's rules: plan, then mockup, then their approval, then build. Ask before installing or downloading anything new, and before anything that needs a password or API key.
- Never commit personal data. `private/` (resume, CVs, profile, exports) and `engine/` (Career Ops, with cv.md and job data) are git-ignored; keep it that way.

## Publishing

When a requested change is finished: `npm test`, `npm run build`, commit, `git push` to `main`, then watch the deploy (`gh run watch <id> -R mdrafey03/career-track --exit-status`). Report it live only when the run is green: https://mdrafey03.github.io/career-track/

## Facts

- Repo: https://github.com/mdrafey03/career-track (public: code only). Pages deploys from `.github/workflows/deploy.yml`.
- Node 24 is in `%LOCALAPPDATA%\Programs\nodejs`. `gh` is signed in as mdrafey03. Commit as `mdrafey03 <mdrafey03@users.noreply.github.com>`.
- Career Ops lives in `engine/` (cloned from career-ops-hq/career-ops). `npm run engine:export` writes `private/career-ops-export.json` for the app's Jobs → Import.
