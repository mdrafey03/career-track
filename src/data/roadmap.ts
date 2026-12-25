/**
 * The prep plan: 9 weeks, one 45-minute session each weekday, weekends free.
 * It goes deep on what a data / ETL QA lead is asked most (SQL, ETL, test data
 * management, leading a team) and only covers the basics of API and UI automation.
 * Fridays from week 3 are for applying, inside the same 45 minutes.
 */

/** Monday of week 1. Nine weeks from here end on Sunday 28 February 2027. */
export const PLAN_START = '2026-12-28'
/** Bump when the plan changes shape, so saved profiles pick up the new dates once. */
export const PLAN_VERSION = 2
export const SESSION_MINUTES = 45
export const APPLY_FROM_WEEK = 3

export interface Session {
  id: string
  title: string
  /** Three steps that add up to 45 minutes. */
  steps: [string, string, string]
  link?: { label: string; url: string }
  /** Question-bank category to practise with. */
  category?: string
  kind: 'learning' | 'prep' | 'apply'
}

export interface Week {
  n: number
  theme: string
  goal: string
  sessions: Session[]
}

type Draft = Omit<Session, 'id' | 'kind'> & { kind?: Session['kind'] }

const sql50 = { label: 'LeetCode SQL 50', url: 'https://leetcode.com/studyplan/top-sql-50/' }
const sqlbolt = { label: 'SQLBolt lessons', url: 'https://sqlbolt.com/' }
const plsql = { label: 'Oracle PL/SQL guide', url: 'https://docs.oracle.com/en/database/oracle/oracle-database/19/lnpls/' }
const postman = { label: 'Postman Learning Center', url: 'https://learning.postman.com/' }
const selenium = { label: 'Selenium documentation', url: 'https://www.selenium.dev/documentation/' }

const apply = (extra: string): Draft => ({
  title: 'Apply to 3 jobs',
  kind: 'apply',
  steps: ['15 min: pick 3 good matches on the Jobs page', '20 min: apply with your latest resume', extra],
})

const WEEKS: { theme: string; goal: string; sessions: Draft[] }[] = [
  {
    theme: 'Introduction and SQL basics',
    goal: 'Introduce yourself well and write everyday SQL without looking it up.',
    sessions: [
      { title: 'Your 60-second introduction', kind: 'prep', category: 'Behavioural', steps: ['15 min: write who you are, your 2 best results, what you want next', '15 min: cut it to 60 seconds', '15 min: say it aloud 5 times and record the last one'] },
      { title: 'SQL joins', category: 'SQL', link: sqlbolt, steps: ['15 min: revise INNER, LEFT, RIGHT, FULL and SELF joins', '20 min: write one query for each', '10 min: explain LEFT vs INNER aloud'] },
      { title: 'GROUP BY and HAVING', category: 'SQL', link: sqlbolt, steps: ['15 min: revise COUNT, SUM, AVG with GROUP BY', '20 min: solve 3 easy problems', '10 min: explain WHERE vs HAVING aloud'] },
      { title: 'Subqueries and CTEs', category: 'SQL', link: sql50, steps: ['15 min: revise subqueries, EXISTS vs IN, and WITH', '20 min: solve 2 problems', '10 min: explain when you would use a CTE'] },
      { title: 'Update LinkedIn and Naukri', kind: 'apply', steps: ['15 min: upload the new resume to both', '20 min: update headline, skills and current job', '10 min: turn on job alerts for Bangalore'] },
    ],
  },
  {
    theme: 'SQL interview questions',
    goal: 'Solve the SQL questions that come up in almost every interview.',
    sessions: [
      { title: 'Second and Nth highest salary', category: 'SQL', link: sql50, steps: ['10 min: learn the MAX and DENSE_RANK ways', '25 min: write both from memory', '10 min: explain how ties are handled'] },
      { title: 'Find and delete duplicates', category: 'SQL', link: sql50, steps: ['10 min: learn GROUP BY and ROW_NUMBER ways', '25 min: write both from memory', '10 min: explain which row you keep, and why'] },
      { title: 'ROW_NUMBER, RANK, DENSE_RANK', category: 'SQL', link: sql50, steps: ['15 min: revise the three and how ties differ', '20 min: write "top 3 earners per department"', '10 min: explain the difference aloud'] },
      { title: 'LAG, LEAD and running totals', category: 'SQL', link: sql50, steps: ['15 min: revise LAG, LEAD and SUM OVER', '20 min: compare each month with the previous one', '10 min: link it to a check you do at work'] },
      { title: 'Timed SQL test', kind: 'prep', category: 'SQL', link: sql50, steps: ['35 min: solve 4 problems, no notes', '5 min: mark what you got wrong', '5 min: write down the 2 topics to repeat'] },
    ],
  },
  {
    theme: 'ETL and data testing',
    goal: 'Explain clearly how you test data from source to target.',
    sessions: [
      { title: 'Source-to-target checks', category: 'TDM & data', steps: ['15 min: list every check: counts, sums, nulls, duplicates, rules', '20 min: write SQL for 3 of them', '10 min: explain your approach aloud'] },
      { title: 'Full load vs incremental load', category: 'TDM & data', steps: ['15 min: revise both, and how new rows are picked', '20 min: write 6 test cases for an incremental load', '10 min: explain late and deleted records'] },
      { title: 'History tables (SCD type 1 and 2)', category: 'TDM & data', steps: ['15 min: revise type 1 and type 2', '20 min: write SQL that finds two current rows for one key', '10 min: explain type 2 with an example'] },
      { title: 'Finding a wrong total', category: 'TDM & data', steps: ['15 min: list reasons a total is wrong when counts match', '20 min: write your own real example as a story', '10 min: tell it aloud in 2 minutes'] },
      apply('10 min: add each one to the Applications board'),
    ],
  },
  {
    theme: 'Test data management',
    goal: 'Make Delphix and masking your strongest topic: few candidates know it.',
    sessions: [
      { title: 'Why companies need test data management', category: 'TDM & data', steps: ['15 min: revise privacy law, realistic data, fast refresh', '20 min: compare masked, synthetic and subset data', '10 min: explain it to a non-technical manager'] },
      { title: 'Delphix: dSource, VDB, snapshots', category: 'TDM & data', steps: ['20 min: revise each term, and refresh and rewind', '15 min: draw the flow from production to test', '10 min: explain the drawing aloud'] },
      { title: 'Masking algorithms', category: 'TDM & data', steps: ['20 min: revise secure lookup, segment mapping, tokenisation, min-max', '15 min: match each one to a column type', '10 min: explain which you used, and why'] },
      { title: 'Keeping masked data consistent', category: 'TDM & data', steps: ['15 min: revise keys that must match across tables and databases', '15 min: write SQL that finds broken keys after masking', '15 min: write your best Delphix story'] },
      apply('10 min: follow up on last week’s applications'),
    ],
  },
  {
    theme: 'PL/SQL and testing basics',
    goal: 'Refresh what you already know, so basic questions are quick wins.',
    sessions: [
      { title: 'Procedures, functions, packages', category: 'PL/SQL', link: plsql, steps: ['15 min: revise the three and how they differ', '20 min: write one small procedure', '10 min: explain it aloud'] },
      { title: 'Cursors, exceptions, triggers', category: 'PL/SQL', link: plsql, steps: ['20 min: revise all three, plus BULK COLLECT', '15 min: add exception handling to yesterday’s procedure', '10 min: answer 2 PL/SQL questions aloud'] },
      { title: 'Test design techniques', category: 'Testing fundamentals', steps: ['15 min: revise boundary values, partitions, decision tables', '20 min: apply all three to one form', '10 min: explain your cases aloud'] },
      { title: 'Defects and test types', category: 'Testing fundamentals', steps: ['15 min: revise severity vs priority, smoke, sanity, regression', '20 min: answer 4 questions aloud', '10 min: write one model bug report'] },
      apply('10 min: message 1 former colleague for a referral'),
    ],
  },
  {
    theme: 'Leading a QA team',
    goal: 'Answer the manager round with real, calm examples.',
    sessions: [
      { title: 'Test strategy for a new project', category: 'QA leadership', steps: ['15 min: list the parts of a strategy', '20 min: write one page for a project you know', '10 min: present it aloud'] },
      { title: 'Release date fixed, testing not finished', category: 'QA leadership', steps: ['15 min: revise risk-based testing', '20 min: write what you would say to the manager', '10 min: say it aloud'] },
      { title: 'Metrics and reporting', category: 'QA leadership', steps: ['15 min: revise defect leakage, coverage, cycle time', '20 min: pick 4 you would report, and why', '10 min: explain them aloud'] },
      { title: 'Mentoring and handling conflict', category: 'QA leadership', steps: ['20 min: write one mentoring story', '15 min: write one conflict story', '10 min: tell both aloud'] },
      apply('10 min: follow up on older applications'),
    ],
  },
  {
    theme: 'API and automation basics',
    goal: 'Give honest, clear answers on API and Selenium. You don’t need to be an expert.',
    sessions: [
      { title: 'API basics', category: 'API testing', link: postman, steps: ['15 min: revise GET, POST, PUT, PATCH, DELETE', '15 min: learn the 8 common status codes', '15 min: answer 3 API questions aloud'] },
      { title: 'Test an API in Postman', category: 'API testing', link: postman, steps: ['10 min: open a public practice API', '25 min: write 3 requests with checks', '10 min: explain what you check besides the status code'] },
      { title: 'Selenium: locators and waits', category: 'Automation', link: selenium, steps: ['20 min: revise locators and the 3 kinds of wait', '15 min: write locators for 5 elements', '10 min: explain why Thread.sleep is a bad idea'] },
      { title: 'Explain an automation framework', category: 'Automation', link: selenium, steps: ['20 min: revise Page Object Model and TestNG', '15 min: draw the parts of a framework', '10 min: explain it aloud in 2 minutes'] },
      apply('10 min: update the Applications board'),
    ],
  },
  {
    theme: 'Your stories and the hard questions',
    goal: 'Have ready answers for the personal questions.',
    sessions: [
      { title: 'Stories: your best result, a serious bug', kind: 'prep', category: 'Behavioural', steps: ['20 min: write story 1 on Interview practice', '15 min: write story 2', '10 min: tell both aloud'] },
      { title: 'Stories: a failure, a tight deadline', kind: 'prep', category: 'Behavioural', steps: ['20 min: write story 3', '15 min: write story 4', '10 min: tell both aloud'] },
      { title: 'Your AI learning, and AI in testing', kind: 'prep', category: 'Modern QA', steps: ['15 min: write what you learned about AI and agents', '20 min: write 2 ways AI helps testing, and 1 risk', '10 min: explain it aloud in 2 minutes'] },
      { title: 'Why leave, career gaps, salary', kind: 'prep', category: 'Behavioural', steps: ['15 min: write why you are leaving, kept positive', '15 min: write an honest line for any gap', '15 min: check pay for the role and set your range'] },
      apply('10 min: prepare for any interview you have'),
    ],
  },
  {
    theme: 'Mock interviews',
    goal: 'Practise full interviews and fix the last weak spots. Then you are ready.',
    sessions: [
      { title: 'Mock: SQL round', kind: 'prep', category: 'SQL', steps: ['30 min: 4 SQL questions, talking as you write', '10 min: check your answers', '5 min: log the score'] },
      { title: 'Mock: ETL and test data round', kind: 'prep', category: 'TDM & data', steps: ['30 min: 6 questions aloud, 5 minutes each', '10 min: compare with the key points', '5 min: log the score'] },
      { title: 'Mock: manager round', kind: 'prep', category: 'QA leadership', steps: ['30 min: introduction, 3 lead questions, 2 stories', '10 min: listen to your recording', '5 min: log the score'] },
      { title: 'Fix your 3 weakest answers', kind: 'prep', steps: ['10 min: pick the 3 lowest answers', '25 min: rewrite and practise them', '10 min: say all 3 again'] },
      { title: 'Offer and notice period plan', kind: 'prep', category: 'Behavioural', steps: ['15 min: set your lowest and target pay', '15 min: plan your notice period and handover', '15 min: apply to 2 more jobs'] },
    ],
  },
]

export const ROADMAP: Week[] = WEEKS.map((w, i) => ({
  n: i + 1,
  theme: w.theme,
  goal: w.goal,
  sessions: w.sessions.map((s, j) => ({ kind: 'learning', ...s, id: `p2-w${i + 1}-d${j + 1}` })),
}))

/** Every session in order. `day` is 1–5, Monday to Friday. */
export const ALL_SESSIONS = ROADMAP.flatMap((w) => w.sessions.map((s, j) => ({ ...s, week: w.n, day: j + 1 })))
export type PlannedSession = (typeof ALL_SESSIONS)[number]
