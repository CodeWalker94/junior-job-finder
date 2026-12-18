import { usGate } from "@/lib/matching/usGate";
import { formatYears, parseYears } from "@/lib/matching/years";
import type { Job, Result } from "@/types/types";

const statusLabels: Record<Result, { icon: string; word: string }> = {
  pass: { icon: "✓", word: "Open to you" },
  fail: { icon: "✗", word: "Not open to you" },
  unknown: { icon: "?", word: "Unclear" },
};

type JobFactsProps = {
  job: Job;
  homeState?: string;
};

export const JobFacts = ({ job, homeState }: JobFactsProps) => {
  const gate = usGate(job, homeState);
  const years = parseYears(job.description ?? "");
  const status = statusLabels[gate.result];

  return (
    <dl className="facts">
      <dt>US</dt>
      <dd>
        <span className="status" data-result={gate.result}>
          <span aria-hidden="true">{status.icon}</span> {status.word}
        </span>
        <span className="meta block">{gate.evidence}</span>
      </dd>
      <dt>Experience</dt>
      <dd>{formatYears(years)}</dd>
    </dl>
  );
};
