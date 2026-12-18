import type { Company } from '@/lib/types'

/**
 * A starting list of Bangalore employers that hire QA leads and SDETs. Not a
 * ranking: "why" says why each is worth a look, and "pace" is a typical
 * reputation to check, not a fact. Rate each one yourself after reading reviews
 * and talking to people there; the fit score uses only your ratings.
 */
type Seed = Pick<Company, 'name' | 'kind' | 'why' | 'pace' | 'tdmEdge'>

const SEEDS: Seed[] = [
  { name: 'Goldman Sachs', kind: 'GCC · Bank & finance', pace: 'balanced', tdmEdge: true, why: 'Large Bangalore engineering centre; strong brand on a CV; regulated data makes TDM valuable.' },
  { name: 'JPMorgan Chase', kind: 'GCC · Bank & finance', pace: 'balanced', tdmEdge: true, why: 'One of the biggest tech hubs in the city; many QA and automation teams.' },
  { name: 'Wells Fargo', kind: 'GCC · Bank & finance', pace: 'steady', tdmEdge: true, why: 'Big Bangalore and Hyderabad centres; known for structured, steadier teams.' },
  { name: 'Fidelity Investments', kind: 'GCC · Bank & finance', pace: 'steady', tdmEdge: true, why: 'Bangalore tech centre; often cited for work-life balance.' },
  { name: 'Morgan Stanley', kind: 'GCC · Bank & finance', pace: 'balanced', tdmEdge: true, why: 'Bangalore technology centre; data-heavy systems.' },
  { name: 'Standard Chartered (GBS)', kind: 'GCC · Bank & finance', pace: 'steady', tdmEdge: true, why: 'Global business services in Bangalore; banking QA and data programmes.' },
  { name: 'Societe Generale GSC', kind: 'GCC · Bank & finance', pace: 'steady', tdmEdge: true, why: 'Large Bangalore centre; testing and data teams.' },
  { name: 'Visa', kind: 'GCC · Bank & finance', pace: 'balanced', tdmEdge: true, why: 'Payments at scale; Bangalore engineering presence.' },
  { name: 'Swiss Re (Global Business Solutions)', kind: 'GCC · Bank & finance', pace: 'steady', tdmEdge: true, why: 'Reinsurance major with a Bangalore centre; insurance data and actuarial reporting suit an insurance data-QA background.' },
  { name: 'Walmart Global Tech', kind: 'GCC · Retail & tech', pace: 'balanced', tdmEdge: false, why: 'Very large Bangalore tech hub; product-style engineering, good pay bands.' },
  { name: 'Target in India', kind: 'GCC · Retail & tech', pace: 'balanced', tdmEdge: false, why: 'Bangalore headquarters for Target’s tech; known for a good culture.' },
  { name: 'Lowe’s India', kind: 'GCC · Retail & tech', pace: 'balanced', tdmEdge: false, why: 'Bangalore tech centre; growing QA and automation teams.' },
  { name: 'Tesco (Bengaluru)', kind: 'GCC · Retail & tech', pace: 'steady', tdmEdge: false, why: 'Long-standing Bangalore centre; stable teams.' },
  { name: 'Microsoft (IDC)', kind: 'Product MNC', pace: 'balanced', tdmEdge: false, why: 'Top brand; Bangalore and Hyderabad engineering; strong SDET culture.' },
  { name: 'SAP Labs India', kind: 'Product MNC', pace: 'steady', tdmEdge: false, why: 'Big Whitefield campus; enterprise QA; often rated well for balance.' },
  { name: 'Oracle', kind: 'Product MNC', pace: 'steady', tdmEdge: true, why: 'Your SQL and PL/SQL background is a natural fit; large Bangalore presence.' },
  { name: 'Cisco', kind: 'Product MNC', pace: 'balanced', tdmEdge: false, why: 'Large Bangalore campus; well regarded culture.' },
  { name: 'Intuit', kind: 'Product MNC', pace: 'balanced', tdmEdge: true, why: 'Financial software (TurboTax, QuickBooks); Bangalore development centre.' },
  { name: 'Atlassian', kind: 'Product MNC', pace: 'balanced', tdmEdge: false, why: 'Remote-friendly product company with a Bangalore hub; high bar, high pay.' },
  { name: 'Philips', kind: 'Engineering services', pace: 'steady', tdmEdge: true, why: 'Healthcare software in Bangalore; regulated testing, patient-data masking.' },
  { name: 'Bosch Global Software Technologies', kind: 'Engineering services', pace: 'steady', tdmEdge: false, why: 'Large Bangalore software arm; stable.' },
  { name: 'Thoughtworks', kind: 'Engineering services', pace: 'balanced', tdmEdge: false, why: 'Strong quality-engineering practice; good learning environment.' },
  { name: 'Flipkart', kind: 'Indian product', pace: 'fast', tdmEdge: false, why: 'Bangalore’s biggest product company; big scale, demanding pace.' },
  { name: 'PhonePe', kind: 'Indian product', pace: 'fast', tdmEdge: true, why: 'Payments at huge scale; Bangalore HQ.' },
  { name: 'Razorpay', kind: 'Indian product', pace: 'fast', tdmEdge: true, why: 'Fintech, Bangalore HQ; modern engineering stack.' },
]

export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export function seedCompanies(): Company[] {
  return SEEDS.map((s) => ({ ...s, id: slug(s.name), ratings: {}, shortlisted: false, notes: '' }))
}

export const researchLinks = (name: string) => {
  const q = encodeURIComponent(name)
  return [
    { label: 'Jobs on LinkedIn', url: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`QA Lead ${name}`)}&location=Bengaluru` },
    { label: 'Reviews', url: `https://www.google.com/search?q=${q}+Bangalore+reviews+site%3Aambitionbox.com+OR+site%3Aglassdoor.co.in` },
    { label: 'Salaries', url: `https://www.google.com/search?q=${q}+QA+Lead+salary+Bangalore+ambitionbox` },
    { label: 'Interview questions', url: `https://www.google.com/search?q=${q}+QA+automation+interview+questions+experience` },
  ]
}
