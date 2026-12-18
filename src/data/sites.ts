/** Where to keep your resume current, and how. Steps describe each site's usual flow; menus move, so look for the same words. */
export interface Site {
  id: string
  name: string
  url: string
  why: string
  priority: 'Must' | 'High' | 'Useful'
  steps: string[]
  tip: string
}

export const SITES: Site[] = [
  {
    id: 'naukri',
    name: 'Naukri',
    url: 'https://www.naukri.com/mnjuser/profile',
    priority: 'Must',
    why: 'Most Indian recruiters search Naukri first, and they sort by "recently updated".',
    steps: ['Log in and open View profile', 'Under Resume, press Update resume and choose the new file', 'Edit the Resume headline to match your target title', 'Update Key skills, current designation, CTC and notice period', 'Save. Then make one small edit every few days (e.g. a skill) to stay near the top of searches'],
    tip: 'Profiles updated in the last few days show up higher in recruiter searches.',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/jobs/application-settings/',
    priority: 'Must',
    why: 'Hiring managers at GCCs and product companies check LinkedIn before calling.',
    steps: ['Jobs → Preferences → Application settings: upload the resume for Easy Apply', 'On your profile, change the headline to your target title and top skills', 'Update the current position (title, company, dates) to match the resume', 'Open to work: choose "Recruiters only" so your current employer is less likely to see it', 'Add your skills and ask 2–3 colleagues for endorsements'],
    tip: '"Recruiters only" hides the open-to-work badge from the public, but no setting can guarantee your employer never sees it.',
  },
  {
    id: 'instahyre',
    name: 'Instahyre',
    url: 'https://www.instahyre.com/candidate/profile/',
    priority: 'High',
    why: 'Popular with Bangalore product companies and GCCs; recruiters reach out directly.',
    steps: ['Log in and open your profile', 'Upload the resume', 'Set preferred location Bangalore, expected CTC and notice period', 'Turn on job-search status'],
    tip: 'Career Ops can scan Instahyre jobs for you.',
  },
  {
    id: 'foundit',
    name: 'foundit (Monster India)',
    url: 'https://www.foundit.in/',
    priority: 'Useful',
    why: 'Still used by many consultancies and some large employers.',
    steps: ['Log in, open My profile', 'Replace the resume', 'Update headline, skills and CTC'],
    tip: 'Use the same headline as on Naukri, so recruiters see one consistent profile.',
  },
  {
    id: 'hirist',
    name: 'Hirist',
    url: 'https://www.hirist.tech/',
    priority: 'Useful',
    why: 'Tech-only job board; QA and data roles at product companies.',
    steps: ['Log in, open profile', 'Upload the resume', 'Add skills and preferred location'],
    tip: 'Good for automation and data-QA roles.',
  },
  {
    id: 'indeed',
    name: 'Indeed',
    url: 'https://profile.indeed.com/',
    priority: 'Useful',
    why: 'Collects postings from many company sites.',
    steps: ['Open your profile', 'Upload the resume', 'Set job preferences: title, Bangalore, minimum pay'],
    tip: 'Make the resume searchable only if you are comfortable with recruiters contacting you.',
  },
  {
    id: 'portals',
    name: 'Company career portals (Workday, SuccessFactors, Greenhouse)',
    url: 'https://www.google.com/search?q=QA+Lead+Bangalore+myworkdayjobs',
    priority: 'High',
    why: 'GCCs like banks and retailers hire through their own portals. Your old resume stays there until you replace it.',
    steps: ['Keep a list of portals where you have an account (Applications board notes)', 'For each, log in → Candidate home / My profile → replace the resume', 'When applying, use the tailored CV from Career Ops for that role'],
    tip: 'Use Word (.docx) or a text-based PDF. Avoid tables, columns and photos: ATS parsers misread them.',
  },
]
