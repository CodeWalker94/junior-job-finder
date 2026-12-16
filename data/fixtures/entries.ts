import type { Job, Company } from "../../src/types/types";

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
