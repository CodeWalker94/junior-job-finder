// A criterion is either a suggestion (adds weight) or a gate (must pass).
export type Mode = "suggestion" | "gate";
export type Result = "pass" | "fail" | "unknown";
export type WorkType = "remote" | "hybrid" | "onsite";

export interface GateResult {
  result: Result;
  evidence: string;
}

export interface Place {
  label: string;
  state: string;
  latitude: number;
  longitude: number;
  radiusMiles: number;
}

export interface LocationPrefs {
  usOnly: boolean;
  place?: Place;
  workTypes: WorkType[];
}

export type ProfileItemKind = "skill" | "experience" | "niche" | "exclusion";

export interface ProfileItem {
  kind: ProfileItemKind;
  term?: string;
  company?: string; // exclusion only: with a term both must match, alone it hides the company
  source?: string; // experience only: the sentence or resume line the term came from
  mode: Mode; // exclusion: gate = Hide, suggestion = Lower
  weight: number;
}

export interface SearchProfile {
  location: LocationPrefs;
  items: ProfileItem[];
}

export interface Detected {
  country: GateResult;
  remoteType?: WorkType;
  yearsMin?: number;
  yearsMax?: number;
}

export interface Job {
  kind: "job";
  id: string;
  source: string;
  externalId: string;
  title: string;
  company: string;
  locationText: string; // as the source wrote it, before any parsing
  url: string;
  postedAt?: string;
  firstSeenAt: string;
  lastSeenAt: string;
  closedAt?: string;
  salaryMin?: number;
  salaryMax?: number;
  description?: string;
  detected: Detected;
}

export interface CompanyEvidence {
  page: "home" | "contact" | "about";
  url: string;
  quote: string;
  keyword: string;
}

export interface Company {
  kind: "company";
  id: string;
  name: string;
  siteUrl: string;
  contactUrl?: string;
  email?: string;
  evidence: CompanyEvidence[];
  checkedAt: string;
}

export type Entry = Job | Company;

export interface Criterion {
  name: string;
  mode: Mode;
  weight: number;
  test: (entry: Entry) => GateResult;
}

export type SavedStatus = "saved" | "applied" | "emailed" | "heardBack";

interface SavedFields {
  version: number; // schema version, so old saves can be read after an update
  entryId: string;
  status: SavedStatus;
  savedAt: string;
  notes?: string;
}

// extends = every SavedFields field, plus the ones below
export interface SavedJob extends SavedFields {
  kind: "job";
  snapshot: Pick<Job, "title" | "company" | "url" | "locationText">;
}

export interface SavedCompany extends SavedFields {
  kind: "company";
  snapshot: Pick<Company, "name" | "siteUrl" | "contactUrl" | "email" | "evidence">;
}

export type SavedEntry = SavedJob | SavedCompany;

export interface SourceResult {
  source: string;
  at: string;
  ok: boolean;
  message?: string;
  skipped?: number;
}
