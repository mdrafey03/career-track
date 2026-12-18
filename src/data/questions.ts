/** Interview question bank for QA Lead / Senior SDET roles. `hint` is what a strong answer covers. */
export interface Question {
  id: string
  category: string
  q: string
  hint: string
  level: 'core' | 'senior'
}

export const CATEGORIES = [
  'SQL',
  'PL/SQL',
  'Testing fundamentals',
  'QA leadership',
  'Automation',
  'Coding',
  'API testing',
  'TDM & data',
  'Modern QA',
  'Behavioural',
] as const

const q = (category: string, level: Question['level'], list: [string, string][]): Question[] =>
  list.map(([text, hint], i) => ({ id: `${category.toLowerCase().replace(/[^a-z]+/g, '-')}-${level}-${i + 1}`, category, q: text, hint, level }))

export const QUESTIONS: Question[] = [
  ...q('SQL', 'core', [
    ['Find the second highest salary from an Employee table.', 'MAX with a subquery (WHERE salary < MAX), or DENSE_RANK() = 2; mention ties and NULLs.'],
    ['Find duplicate emails in a table, then delete the duplicates keeping one.', 'GROUP BY email HAVING COUNT(*) > 1; delete with ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) > 1.'],
    ['Difference between WHERE and HAVING?', 'WHERE filters rows before grouping; HAVING filters groups after aggregation.'],
    ['Explain the types of joins with an example.', 'INNER, LEFT, RIGHT, FULL, SELF, CROSS; draw two small tables and show the output rows.'],
    ['Employees who earn more than their managers.', 'Self join Employee e JOIN Employee m ON e.manager_id = m.id WHERE e.salary > m.salary.'],
    ['DELETE vs TRUNCATE vs DROP?', 'DML vs DDL, rollback, WHERE clause, triggers, identity reset, speed.'],
  ]),
  ...q('SQL', 'senior', [
    ['RANK vs DENSE_RANK vs ROW_NUMBER: when would each give different results?', 'Ties: RANK skips numbers, DENSE_RANK doesn’t, ROW_NUMBER is always unique.'],
    ['Department-wise top 3 earners.', 'DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) <= 3 in a CTE.'],
    ['A report query got slow overnight. How do you investigate?', 'Execution plan, missing/unused index, stats, data growth, parameter sniffing, locks; test with real volumes.'],
    ['How do you validate that data migrated correctly from source to target?', 'Counts, checksums/sums, MINUS/EXCEPT both ways, sampling, transformation rules, nulls, duplicates.'],
  ]),
  ...q('PL/SQL', 'core', [
    ['Procedure vs function?', 'Function returns a value and can be used in SQL; procedure may have OUT params and is called as a statement.'],
    ['What is a cursor? Implicit vs explicit?', 'Pointer to a result set; implicit for single DML/SELECT INTO, explicit for multi-row processing; attributes %FOUND, %ROWCOUNT.'],
    ['How do you handle exceptions in PL/SQL?', 'EXCEPTION block, NO_DATA_FOUND, TOO_MANY_ROWS, WHEN OTHERS with logging, RAISE_APPLICATION_ERROR.'],
  ]),
  ...q('PL/SQL', 'senior', [
    ['What are BULK COLLECT and FORALL, and why use them?', 'Reduce context switches between SQL and PL/SQL engines; LIMIT clause for memory; SAVE EXCEPTIONS.'],
    ['What is a mutating table error?', 'Row-level trigger querying the table it fires on; fixes: compound trigger, statement-level trigger, redesign.'],
  ]),
  ...q('Testing fundamentals', 'core', [
    ['Severity vs priority, with an example where they differ.', 'Logo misspelt on home page: low severity, high priority. Crash in a rare admin report: high severity, lower priority.'],
    ['Explain boundary value analysis and equivalence partitioning for an age field 18–60.', 'Partitions <18, 18–60, >60; boundaries 17, 18, 19, 59, 60, 61.'],
    ['Smoke vs sanity vs regression testing?', 'Smoke: build is testable; sanity: a fix works narrowly; regression: nothing else broke.'],
    ['How do you write a good bug report?', 'Title, steps, expected vs actual, environment, evidence, severity, logs; reproducible and one issue per bug.'],
    ['What is exploratory testing and when do you use it?', 'Simultaneous learning, design and execution with a charter and time box; new features, risky areas, after automation.'],
  ]),
  ...q('QA leadership', 'senior', [
    ['How do you create a test strategy for a new product?', 'Scope, risks, levels (unit/API/UI), environments, data, tools, automation plan, entry/exit, metrics, roles.'],
    ['The release date is fixed but testing isn’t finished. What do you do?', 'Risk-based prioritisation, show what’s untested and its risk, options to stakeholders, feature flags, decision is shared, documented.'],
    ['Which quality metrics do you report to management?', 'Defect leakage, escape rate, test coverage of critical flows, automation pass rate and flakiness, cycle time; trends, not vanity counts.'],
    ['How would you introduce automation to a team that only does manual testing?', 'Pick high-value regression, pilot, framework standards, training, pairing, measure time saved, grow gradually.'],
    ['How do you handle a developer who rejects your bug as “not a bug”?', 'Facts, requirement reference, user impact, involve PO if needed, stay on the problem not the person.'],
    ['How do you mentor junior testers?', 'Reviews, pairing, clear growth goals, ownership of small areas, feedback cadence; a concrete example.'],
  ]),
  ...q('Automation', 'core', [
    ['Explain the automation framework you built or used.', 'Language, tool, POM, test runner, data, config, reporting, CI, how a new test is added; one improvement you made.'],
    ['Implicit vs explicit vs fluent wait?', 'Implicit global for find; explicit for a condition on one element; fluent adds polling and ignored exceptions; avoid mixing.'],
    ['How do you handle dynamic elements?', 'Stable attributes, relative XPath/CSS with contains/starts-with, data-test ids agreed with devs, explicit waits.'],
    ['What is the Page Object Model and why use it?', 'Page classes hold locators and actions; tests read like steps; one place to change on UI change.'],
  ]),
  ...q('Automation', 'senior', [
    ['Your suite has 15% flaky tests. What do you do?', 'Quarantine, tag, find causes (waits, test data, order dependence, env), fix top offenders, track flakiness rate.'],
    ['Selenium vs Playwright: which would you pick for a new project?', 'Playwright: auto-wait, faster, tracing, multi-browser; Selenium: ecosystem, grid, language breadth; decide by team skills and needs.'],
    ['How do you run tests in parallel safely?', 'Thread-safe driver (ThreadLocal), independent test data, no shared state, grid or containers.'],
  ]),
  ...q('Coding', 'core', [
    ['Reverse a string without using reverse().', 'Loop from end or two-pointer swap on char array; mention StringBuilder.'],
    ['Check if a string is a palindrome.', 'Two pointers from both ends; normalise case and skip non-letters if asked.'],
    ['Count the occurrence of each character in a string.', 'HashMap<Character,Integer> with getOrDefault; LinkedHashMap to keep order.'],
    ['Find duplicates in an array.', 'HashSet add() returns false on duplicate; O(n).'],
    ['Find the second largest number in an array.', 'Single pass tracking largest and second; handle duplicates and arrays shorter than 2.'],
    ['Swap two numbers without a third variable.', 'a = a + b; b = a - b; a = a - b (or XOR); mention overflow.'],
  ]),
  ...q('API testing', 'core', [
    ['PUT vs PATCH vs POST?', 'POST creates; PUT replaces (idempotent); PATCH partial update.'],
    ['What do you validate in an API response besides the status code?', 'Body values, schema, headers, response time, error messages, side effects in DB.'],
    ['Explain 200, 201, 204, 400, 401, 403, 404, 409, 500, 503.', 'Give one line each, with when you’ve seen them in testing.'],
    ['How do you chain requests in Postman?', 'Save values to environment variables in Tests script, use {{var}} in the next request; run the collection with Newman in CI.'],
  ]),
  ...q('API testing', 'senior', [
    ['How do you test an API that needs OAuth 2.0?', 'Get token via the right grant, store and refresh, test expired/invalid tokens and scopes.'],
    ['What is contract testing?', 'Consumer and provider agree a contract (e.g. Pact); provider verifies it; catches breaking changes early.'],
  ]),
  ...q('TDM & data', 'senior', [
    ['What is test data management and why does a company need it?', 'Right data, right time, compliant: masking, subsetting, synthetic data, refresh; privacy laws and faster testing.'],
    ['Explain Delphix virtualisation: dSource, VDB, snapshot.', 'dSource is the linked copy of production; snapshots are points in time; VDBs are thin, writable copies provisioned in minutes.'],
    ['Which masking algorithms have you used and when?', 'Secure lookup for names, segment mapping for IDs keeping format, tokenisation when reversible, min-max for dates/numbers; keep consistency across DBs.'],
    ['How do you keep referential integrity after masking?', 'Same algorithm and key for the same column everywhere; mask parent and child consistently; validate joins after the job.'],
    ['How do you test a full load vs an incremental load?', 'Full: counts, sums, every rule on all rows. Incremental: only new/changed rows picked (watermark/CDC), no duplicates, updates applied, history preserved; test late-arriving and deleted records.'],
    ['What is an SCD Type 2 and how do you test it?', 'History kept with effective dates or a current flag; check old row closed, new row opened, only one current row per key, unchanged rows untouched.'],
    ['Source and target counts match but a report total is wrong. How do you find out why?', 'Compare sums by key and by period, check transformation and rounding rules, joins dropping or duplicating rows, filters, time-zone/period boundaries; narrow down with MINUS on aggregates.'],
    ['Masked production data vs synthetic data?', 'Masked: realistic, may still carry risk, needs prod access; synthetic: safe and edge-case friendly, may miss real patterns.'],
  ]),
  ...q('Modern QA', 'core', [
    ['Where do automated tests run in a CI/CD pipeline?', 'Unit on commit, API/integration after build, UI smoke on deploy to test, full regression nightly; fail fast.'],
    ['Have you used Docker in testing?', 'Selenium Grid or test DBs in containers, consistent environments, docker-compose for dependencies.'],
    ['How would you start performance testing for a login API?', 'Define goals (users, response time), JMeter thread group, ramp-up, assertions, monitor server, analyse percentiles.'],
    ['How are you using AI in testing?', 'Drafting test cases and data, reviewing coverage, self-healing locators; always reviewed by a human; one real example.'],
  ]),
  ...q('Behavioural', 'core', [
    ['Tell me about yourself.', '90 seconds: current role and scope, 2 strongest achievements with numbers, what you want next and why this role.'],
    ['Why do you want to leave your current company?', 'Positive: growth, scale, automation depth, product exposure. Never criticise the employer.'],
    ['Why this company?', 'Their product, engineering culture, something specific you read; how your skills fit their JD.'],
    ['Tell me about a time you found a critical bug late.', 'STAR: what you found, how you raised it, decision taken, what you changed so it doesn’t happen again.'],
    ['Tell me about a conflict with a teammate or manager.', 'STAR, calm tone, focus on outcome and what you learned.'],
    ['What is your expected CTC?', 'Give a researched range for the role, not a % hike on current; ask about their band first if possible.'],
  ]),
]
