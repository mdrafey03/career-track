/**
 * The 12-week plan for a QA lead moving to a QA Lead / Senior SDET role at a top
 * Bangalore company. Built for someone with a full-time job: about an hour on
 * weekdays and 2–3 hours on Saturday and Sunday. Applying starts in week 3,
 * not after the plan: interviews are part of the preparation.
 */

export interface Resource {
  label: string
  url: string
}

export interface Topic {
  id: string
  title: string
  /** Why it matters for the target role, in one line. */
  why: string
  tasks: { id: string; text: string }[]
  resources: Resource[]
  /** Question-bank categories this topic prepares you for. */
  categories: string[]
}

export interface Week {
  n: number
  theme: string
  goal: string
  topics: Topic[]
  /** The job-search action for the week, alongside learning. */
  jobAction: string
}

const t = (id: string, list: string[]) => list.map((text, i) => ({ id: `${id}.${i + 1}`, text }))

export const ROADMAP: Week[] = [
  {
    n: 1,
    theme: 'Reset and position',
    goal: 'Know exactly what you are aiming for, and get your CV and profiles ready to be found.',
    jobAction: 'Update your CV with Career Track wins; refresh LinkedIn and Naukri headlines to "QA Lead | SQL & PL/SQL | Test Data Management (Delphix) | Test Strategy".',
    topics: [
      {
        id: 'w1-target',
        title: 'Choose your target role',
        why: 'Recruiters search by title. One clear title gets more calls than a mixed profile.',
        categories: ['Behavioural'],
        tasks: t('w1-target', [
          'Read 10 "QA Lead" and 10 "Senior SDET" job posts in Bangalore; note the skills that repeat',
          'Write your 2-line pitch: who you are, what you are great at, what you want next',
          'Pick a primary title and one backup (e.g. QA Lead, then Test Data Management Lead)',
        ]),
        resources: [
          { label: 'LinkedIn: QA Lead jobs in Bengaluru', url: 'https://www.linkedin.com/jobs/search/?keywords=QA%20Lead&location=Bengaluru' },
          { label: 'Naukri: QA Lead jobs in Bangalore', url: 'https://www.naukri.com/qa-lead-jobs-in-bangalore' },
        ],
      },
      {
        id: 'w1-sql',
        title: 'SQL refresh: the everyday 80%',
        why: 'Almost every QA interview at a product company or bank has a live SQL round.',
        categories: ['SQL'],
        tasks: t('w1-sql', [
          'SELECT, WHERE, ORDER BY, DISTINCT, LIKE, IN, BETWEEN',
          'INNER / LEFT / RIGHT / FULL / SELF joins, with one example each',
          'GROUP BY, HAVING, COUNT/SUM/AVG; the difference between WHERE and HAVING',
          'Solve 10 easy problems from the SQL 50 list',
        ]),
        resources: [
          { label: 'SQLBolt (interactive lessons)', url: 'https://sqlbolt.com/' },
          { label: 'LeetCode SQL 50', url: 'https://leetcode.com/studyplan/top-sql-50/' },
        ],
      },
    ],
  },
  {
    n: 2,
    theme: 'Advanced SQL and PL/SQL',
    goal: 'Answer the "tricky" SQL questions and talk confidently about PL/SQL you have used.',
    jobAction: 'Shortlist 15 companies on the Companies page and rate at least 5 of them.',
    topics: [
      {
        id: 'w2-sql-adv',
        title: 'Advanced SQL',
        why: 'Window functions and "Nth highest salary" style questions separate seniors from juniors.',
        categories: ['SQL'],
        tasks: t('w2-sql-adv', [
          'Subqueries vs joins; correlated subqueries; EXISTS vs IN',
          'CTEs (WITH), including one recursive CTE',
          'Window functions: ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, running totals',
          'Classic questions: Nth highest salary, duplicates, delete duplicates, employees earning more than their manager',
          'Indexes, execution plans, and why a query is slow',
          'Solve 10 medium problems from the SQL 50 list',
        ]),
        resources: [
          { label: 'LeetCode SQL 50', url: 'https://leetcode.com/studyplan/top-sql-50/' },
          { label: 'Window functions (Mode SQL tutorial)', url: 'https://mode.com/sql-tutorial/sql-window-functions' },
        ],
      },
      {
        id: 'w2-plsql',
        title: 'PL/SQL refresh',
        why: 'Your PL/SQL background is a differentiator for banks and data-heavy teams. Make it sound current.',
        categories: ['PL/SQL'],
        tasks: t('w2-plsql', [
          'Blocks, variables, %TYPE and %ROWTYPE',
          'Procedures vs functions vs packages',
          'Cursors: implicit, explicit, cursor FOR loops, BULK COLLECT and FORALL',
          'Exceptions: predefined, user-defined, RAISE_APPLICATION_ERROR',
          'Triggers (row vs statement) and when not to use them',
          'Write one procedure that validates data and logs failures: talk about it in interviews',
        ]),
        resources: [{ label: 'Oracle PL/SQL language reference', url: 'https://docs.oracle.com/en/database/oracle/oracle-database/19/lnpls/' }],
      },
    ],
  },
  {
    n: 3,
    theme: 'Testing fundamentals, the lead way',
    goal: 'Explain test strategy and design like someone who owns quality, not someone who writes test cases.',
    jobAction: 'Start applying: 3 applications this week to companies rated 4 or more. Log each one.',
    topics: [
      {
        id: 'w3-design',
        title: 'Test design techniques',
        why: 'Asked in every QA round, and the base of good automation.',
        categories: ['Testing fundamentals'],
        tasks: t('w3-design', [
          'Equivalence partitioning and boundary value analysis, with one worked example',
          'Decision tables and state-transition testing',
          'Pairwise testing; error guessing; exploratory testing charters',
          'Verification vs validation; severity vs priority; retesting vs regression',
          'Defect life cycle and a good bug report',
        ]),
        resources: [{ label: 'ISTQB Foundation syllabus (free PDF)', url: 'https://www.istqb.org/certifications/certified-tester-foundation-level' }],
      },
      {
        id: 'w3-strategy',
        title: 'Test strategy, planning and metrics',
        why: 'Lead interviews test whether you can plan and defend quality for a release.',
        categories: ['QA leadership'],
        tasks: t('w3-strategy', [
          'Test strategy vs test plan; what goes in each',
          'Risk-based testing: how you choose what not to test',
          'Entry/exit criteria and release sign-off',
          'Metrics that matter: defect leakage, escape rate, automation coverage, cycle time',
          'Shift-left: how QA joins refinement and design reviews',
        ]),
        resources: [{ label: 'Martin Fowler: The Practical Test Pyramid', url: 'https://martinfowler.com/articles/practical-test-pyramid.html' }],
      },
    ],
  },
  {
    n: 4,
    theme: 'Programming for automation',
    goal: 'Write simple programs live without freezing. This is the biggest gap for most manual-heavy QA leads.',
    jobAction: '3 more applications. Follow up on anything older than 7 days.',
    topics: [
      {
        id: 'w4-java',
        title: 'Java core for testers',
        why: 'Most Bangalore automation roles use Java with Selenium or Rest Assured; coding rounds are common.',
        categories: ['Coding'],
        tasks: t('w4-java', [
          'OOP: class, object, inheritance, polymorphism, abstraction, encapsulation, with examples',
          'Strings: reverse, palindrome, count characters, remove duplicates',
          'Arrays and collections: ArrayList, HashMap, HashSet; find duplicates, second largest',
          'Exceptions, try-with-resources, reading a file',
          'Write 20 small programs and keep them in a GitHub repo',
        ]),
        resources: [
          { label: 'Dev.java (official Java tutorials)', url: 'https://dev.java/learn/' },
          { label: 'Exercism Java track', url: 'https://exercism.org/tracks/java' },
        ],
      },
    ],
  },
  {
    n: 5,
    theme: 'UI automation',
    goal: 'Build and explain a small UI automation suite end to end.',
    jobAction: '3 applications. Do one mock interview on testing fundamentals.',
    topics: [
      {
        id: 'w5-selenium',
        title: 'Selenium WebDriver or Playwright',
        why: 'Every QA Lead / SDET JD asks for one of them. Selenium is still most common; Playwright is rising fast.',
        categories: ['Automation'],
        tasks: t('w5-selenium', [
          'Locators: id, name, CSS, XPath (relative, axes); which to prefer and why',
          'Waits: implicit, explicit, fluent; why Thread.sleep is wrong',
          'Handling alerts, frames, windows, dropdowns, file upload',
          'TestNG or JUnit: annotations, groups, data providers, parallel runs',
          'Automate login + 3 flows on a practice site',
        ]),
        resources: [
          { label: 'Selenium documentation', url: 'https://www.selenium.dev/documentation/' },
          { label: 'Playwright (Java) docs', url: 'https://playwright.dev/java/docs/intro' },
          { label: 'Practice site: the-internet', url: 'https://the-internet.herokuapp.com/' },
        ],
      },
    ],
  },
  {
    n: 6,
    theme: 'Framework and CI',
    goal: 'Talk about framework design like an owner: structure, reporting, CI, flakiness.',
    jobAction: '3 applications. Ask 2 ex-colleagues at target companies for referrals.',
    topics: [
      {
        id: 'w6-framework',
        title: 'Framework design',
        why: '"Explain your framework" is the most common lead-level automation question.',
        categories: ['Automation'],
        tasks: t('w6-framework', [
          'Page Object Model and Page Factory; why POM',
          'Data-driven and keyword-driven; config and environments',
          'Reporting (Extent / Allure), screenshots on failure, logs',
          'Maven or Gradle basics; Git branching and pull requests',
          'Run your suite in CI (GitHub Actions or Jenkins) on every push',
          'Flaky tests: causes and how you fix them',
        ]),
        resources: [
          { label: 'Allure Report docs', url: 'https://allurereport.org/docs/' },
          { label: 'GitHub Actions quickstart', url: 'https://docs.github.com/en/actions/writing-workflows/quickstart' },
        ],
      },
    ],
  },
  {
    n: 7,
    theme: 'API testing',
    goal: 'Test an API manually and in code, and explain HTTP clearly.',
    jobAction: '3 applications. Prepare 4 STAR stories in Interview prep.',
    topics: [
      {
        id: 'w7-api',
        title: 'REST API testing',
        why: 'API testing is now expected of every QA lead; it is quick to learn with your SQL background.',
        categories: ['API testing'],
        tasks: t('w7-api', [
          'HTTP methods, status codes, headers, idempotency, auth (Basic, Bearer, OAuth 2.0)',
          'Postman: collections, environments, variables, pre-request scripts, tests, Newman in CI',
          'Rest Assured: given/when/then, JSON path, schema validation',
          'Contract and negative testing; what you check besides the status code',
          'Automate 10 checks against a public practice API',
        ]),
        resources: [
          { label: 'Postman Learning Center', url: 'https://learning.postman.com/' },
          { label: 'Rest Assured usage guide', url: 'https://github.com/rest-assured/rest-assured/wiki/Usage' },
          { label: 'Practice API: Restful Booker', url: 'https://restful-booker.herokuapp.com/apidoc/index.html' },
        ],
      },
    ],
  },
  {
    n: 8,
    theme: 'Test data management (your edge)',
    goal: 'Turn your Delphix and masking experience into a strong, current story: rare in QA leads, valued by banks.',
    jobAction: '3 applications, prioritising finance GCCs where TDM matters. Mock interview on SQL.',
    topics: [
      {
        id: 'w8-tdm',
        title: 'TDM, Delphix and data masking',
        why: 'Banks, insurers and healthcare GCCs must mask production data for testing. Few candidates can explain it well.',
        categories: ['TDM & data'],
        tasks: t('w8-tdm', [
          'Why TDM: privacy laws (GDPR, India’s DPDP Act 2023), realistic data, refresh speed',
          'Delphix virtualisation: dSource, VDB, snapshots, refresh, rewind, bookmarks',
          'Masking: profiling, inventory, sensitive-data discovery, masking jobs',
          'Masking algorithms: secure lookup, segment mapping, mapping, binary lookup, tokenisation, min-max, redaction; when to use which',
          'Referential integrity and consistent masking across databases',
          'Synthetic data vs masked production data; subsetting',
          'Write one 2-minute story: the TDM problem you solved, with numbers (volume masked, time saved)',
        ]),
        resources: [
          { label: 'Delphix documentation (search)', url: 'https://www.google.com/search?q=Delphix+continuous+compliance+masking+algorithms+documentation' },
          { label: 'India DPDP Act 2023 (MeitY)', url: 'https://www.meity.gov.in/data-protection-framework' },
        ],
      },
      {
        id: 'w8-etl',
        title: 'Data and ETL testing',
        why: 'Opens a second door: data-quality and ETL QA roles pay well and use your SQL strength.',
        categories: ['TDM & data'],
        tasks: t('w8-etl', [
          'Source-to-target checks: counts, sums, duplicates, nulls, transformations',
          'SCD types 1 and 2; reconciliation queries',
          'Data quality dimensions: accuracy, completeness, consistency, timeliness',
        ]),
        resources: [{ label: 'Great Expectations (data quality) docs', url: 'https://docs.greatexpectations.io/' }],
      },
    ],
  },
  {
    n: 9,
    theme: 'Leading quality',
    goal: 'Answer manager-round questions with calm, specific examples.',
    jobAction: '3 applications. Mock interview: behavioural + leadership.',
    topics: [
      {
        id: 'w9-lead',
        title: 'QA leadership and Agile',
        why: 'At 10 years, the hiring manager round decides the level and the pay.',
        categories: ['QA leadership', 'Behavioural'],
        tasks: t('w9-lead', [
          'Scrum and Kanban: ceremonies, QA’s role in each, Definition of Done',
          'Estimation for testing; handling a release with too little time',
          'Mentoring, reviewing test cases, growing juniors into automation',
          'Stakeholder management: saying no to a release with data',
          'Automation ROI and how you would build an automation roadmap for a new team',
          'Production incident: how you ran the root-cause analysis',
        ]),
        resources: [{ label: 'The Scrum Guide', url: 'https://scrumguides.org/scrum-guide.html' }],
      },
    ],
  },
  {
    n: 10,
    theme: 'Modern QA toolkit',
    goal: 'Show you are current: CI/CD, containers, performance and AI in testing.',
    jobAction: '3 applications. Re-run Career Ops scan; tailor CVs for the top 3.',
    topics: [
      {
        id: 'w10-modern',
        title: 'CI/CD, Docker, performance, AI',
        why: 'These come up as "do you have exposure to…" questions; a working answer is enough.',
        categories: ['Modern QA'],
        tasks: t('w10-modern', [
          'CI/CD pipeline stages and where tests run (unit, API, UI, smoke)',
          'Docker basics: image, container, running Selenium Grid in Docker',
          'Performance testing with JMeter: thread groups, assertions, reading results',
          'Cloud basics: what AWS or Azure services a QA touches',
          'AI in testing: test-case generation, self-healing locators; where it helps and where it fails',
        ]),
        resources: [
          { label: 'Docker: get started', url: 'https://docs.docker.com/get-started/' },
          { label: 'Apache JMeter user manual', url: 'https://jmeter.apache.org/usermanual/get-started.html' },
        ],
      },
    ],
  },
  {
    n: 11,
    theme: 'Interview drills',
    goal: 'Practise out loud until answers are short, structured and specific.',
    jobAction: 'Keep 3 applications a week going. Two mock interviews.',
    topics: [
      {
        id: 'w11-drills',
        title: 'Mock interviews and stories',
        why: 'Knowing the answer is not the same as saying it well under pressure.',
        categories: ['Behavioural', 'Coding', 'SQL'],
        tasks: t('w11-drills', [
          '8 STAR stories written (conflict, failure, leadership, process improvement, tight deadline, production bug, mentoring, automation win)',
          'Two timed mock interviews (Career Ops interview practice, or a friend)',
          '10 coding questions in 30 minutes each, out loud',
          '10 SQL questions in 10 minutes each',
          'Your answers to: why are you leaving, why this company, expected salary',
        ]),
        resources: [{ label: 'LeetCode SQL 50', url: 'https://leetcode.com/studyplan/top-sql-50/' }],
      },
    ],
  },
  {
    n: 12,
    theme: 'Close strong',
    goal: 'Company-specific prep for live interviews, and negotiate well.',
    jobAction: 'Prep each interview from the company brief; negotiate every offer.',
    topics: [
      {
        id: 'w12-close',
        title: 'Company prep and negotiation',
        why: 'The offer stage is where most candidates leave money on the table.',
        categories: ['Behavioural'],
        tasks: t('w12-close', [
          'For each interview: what the company builds, the team, recent news, their interview pattern',
          'Check salary data for the role on AmbitionBox, Glassdoor and Levels.fyi',
          'Negotiation: anchor on market data, not your current CTC; ask for the breakdown (fixed, variable, joining bonus, ESOPs)',
          'Notice period plan: buyout, early release, or serve it',
        ]),
        resources: [
          { label: 'AmbitionBox salaries', url: 'https://www.ambitionbox.com/salaries' },
          { label: 'Levels.fyi (India)', url: 'https://www.levels.fyi/' },
        ],
      },
    ],
  },
]

export const ALL_TOPICS = ROADMAP.flatMap((w) => w.topics.map((topic) => ({ ...topic, week: w.n })))
