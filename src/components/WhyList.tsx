import type { Reason } from "@/lib/matching/score";

type WhyListProps = {
  reasons: Reason[];
};

// "+4" for a bonus. A penalty already carries its minus sign.
const formatWeight = (weight: number): string => (weight > 0 ? `+${weight}` : `${weight}`);

export const WhyList = ({ reasons }: WhyListProps) => {
  if (reasons.length === 0) {
    return <p className="meta mt-4">Nothing in this posting matched your profile yet.</p>;
  }

  return (
    <section className="mt-6" aria-labelledby="why-heading">
      <h3 id="why-heading" className="section-title">
        Why it ranked here
      </h3>
      <ul className="why-list">
        {reasons.map((reason) => (
          <li key={reason.name} className="why-item">
            <span>
              {reason.name} <span className="meta">{reason.evidence}</span>
            </span>
            <span className={reason.weight > 0 ? "font-semibold text-pass" : "font-semibold text-fail"}>
              {formatWeight(reason.weight)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};
