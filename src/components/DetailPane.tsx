import Link from "next/link";
import { Highlight } from "@/components/Highlight";
import { JobFacts } from "@/components/JobFacts";
import { WhyList } from "@/components/WhyList";
import type { Reason } from "@/lib/matching/score";
import type { Entry } from "@/types/types";

type EntryBodyProps = {
  entry: Entry;
  reasons: Reason[];
  homeState?: string;
};

const EntryBody = ({ entry, reasons, homeState }: EntryBodyProps) => {
  switch (entry.kind) {
    case "job":
      return (
        <>
          <p className="card-company">{entry.company}</p>
          <p className="meta">{entry.locationText}</p>
          <JobFacts job={entry} homeState={homeState} />
          <WhyList reasons={reasons} />
          <div className="posting mt-4">
            <p>{entry.description ? <Highlight text={entry.description} /> : "No description in this posting."}</p>
          </div>
        </>
      );
    case "company":
      return (
        <>
          <p className="meta">{entry.email ?? "No email found"}</p>
          <div className="posting mt-4">
            {entry.evidence.map((proof) => (
              <p key={proof.url} className="quote">
                <Highlight text={proof.quote} />
              </p>
            ))}
          </div>
        </>
      );
  }
};

type DetailPaneProps = {
  entry?: Entry;
  reasons?: Reason[];
  openId?: string;
  homeState?: string;
};

export const DetailPane = ({ entry, reasons = [], openId, homeState }: DetailPaneProps) => {
  if (!openId) {
    return (
      <div className="pane-body">
        <p className="meta">Pick a result to read it here.</p>
      </div>
    );
  }
  if (!entry) {
    return (
      <div className="pane-body">
        <p>This isn&apos;t in your current results.</p>
        <Link href="/">Back to results</Link>
      </div>
    );
  }
  return (
    <div className="pane-body">
      <Link className="btn btn-quiet mb-4 split:hidden" href="/">
        <span aria-hidden="true">✕</span> Close
      </Link>
      <h2 className="detail-title">{entry.kind === "job" ? entry.title : entry.name}</h2>
      <EntryBody entry={entry} reasons={reasons} homeState={homeState} />
    </div>
  );
};
