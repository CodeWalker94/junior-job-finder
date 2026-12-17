import type { Job, Company, Entry } from "../../src/types/types";

export const fixtureJob: Job = {
  kind: "job",
  id: "greenhouse:4567890",
  source: "greenhouse",
  externalId: "4567890",
  title: "Web Developer",
  company: "Acme Digital",
  locationText: "Remote (US)",
  url: "https://example.com/jobs/4567890",
  postedAt: "2026-12-12",
  firstSeenAt: "2026-12-12",
  lastSeenAt: "2026-12-15",
  salaryMin: 60000,
  salaryMax: 75000,
  description:
    "We need someone to maintain our storefront and match new designs in React. You will work with a small team and learn our release process.",
  detected: {
    country: { result: "pass", evidence: "Remote (US)" },
    remoteType: "remote",
  },
};

export const fixtureCompany: Company = {
    kind: "company",
    id: "company:siteworks-studio",
    name: "Siteworks Studio",
    siteUrl: "https://siteworks.example",
    contactUrl: "https://siteworks.example/contact",
    email: "hello@siteworks.example",
    evidence: [{
      page: "contact",
      url: "https://siteworks.example/contact",
      quote: "We're always looking for a junior developer to join our team. Email hello@siteworks.example",
      keyword: "join our team"
    }],
    checkedAt: "2026-12-15"
}

// Made-up companies. Each job shows off one rule: highlights, state-limited remote, too senior, agency lane.
const smallStartupJob: Job = {
  kind: "job",
  id: "ashby:northwind-frontend",
  source: "ashby",
  externalId: "northwind-frontend",
  title: "Junior Frontend Developer",
  company: "Northwind Apps",
  locationText: "Remote (US)",
  url: "https://example.com/jobs/northwind-frontend",
  postedAt: "2026-12-14",
  firstSeenAt: "2026-12-14",
  lastSeenAt: "2026-12-16",
  salaryMin: 70000,
  salaryMax: 85000,
  description:
    "Northwind Apps is a 30-person SaaS startup. You'll build new pages in React, Next.js and TypeScript, talking to our REST API. 0-2 years of experience.",
  detected: {
    country: { result: "pass", evidence: "Remote (US)" },
    remoteType: "remote",
    yearsMin: 0,
    yearsMax: 2,
  },
};

const stateLimitedJob: Job = {
  kind: "job",
  id: "greenhouse:5550101",
  source: "greenhouse",
  externalId: "5550101",
  title: "Web Developer I",
  company: "Contoso Health",
  locationText: "Remote - must reside in TX, FL or GA",
  url: "https://example.com/jobs/5550101",
  postedAt: "2026-12-13",
  firstSeenAt: "2026-12-13",
  lastSeenAt: "2026-12-16",
  description:
    "Fully remote, but you must live in Texas, Florida or Georgia for payroll reasons. You'll maintain our patient portal in JavaScript, HTML and CSS, and write some SQL reports. 1-2 years of experience.",
  detected: {
    country: { result: "pass", evidence: "Remote - must reside in TX, FL or GA" },
    remoteType: "remote",
    yearsMin: 1,
    yearsMax: 2,
  },
};

const tooSeniorJob: Job = {
  kind: "job",
  id: "remoteok:880011",
  source: "remoteok",
  externalId: "880011",
  title: "Senior Software Engineer",
  company: "Globex",
  locationText: "Remote (US)",
  url: "https://example.com/jobs/880011",
  postedAt: "2026-12-15",
  firstSeenAt: "2026-12-15",
  lastSeenAt: "2026-12-16",
  salaryMin: 160000,
  salaryMax: 190000,
  description:
    "We're looking for a senior engineer with 5+ years of experience leading React and TypeScript projects and mentoring a team of eight.",
  detected: {
    country: { result: "pass", evidence: "Remote (US)" },
    remoteType: "remote",
    yearsMin: 5,
  },
};

const agencyJob: Job = {
  kind: "job",
  id: "wwr:initech-shopify",
  source: "wwr",
  externalId: "initech-shopify",
  title: "Shopify Developer",
  company: "Initech Commerce",
  locationText: "Remote (US)",
  url: "https://example.com/jobs/initech-shopify",
  postedAt: "2026-12-11",
  firstSeenAt: "2026-12-11",
  lastSeenAt: "2026-12-16",
  description:
    "Our 12-person agency builds Shopify stores for small brands. You'll edit Liquid themes, tweak CSS and Tailwind, and fix bugs. Reactive problem solving matters more than years: 1+ year is fine.",
  detected: {
    country: { result: "pass", evidence: "Remote (US)" },
    remoteType: "remote",
    yearsMin: 1,
  },
};

export const fixtureEntries: Entry[] = [
  fixtureJob,
  smallStartupJob,
  stateLimitedJob,
  tooSeniorJob,
  agencyJob,
  fixtureCompany,
];
