import Link from "next/link";
import type { Entry } from "@/types/types";

type EntryCardProps = {
  entry: Entry;
  score: number;
  isOpen: boolean;
};

export const EntryCard = ({ entry, score, isOpen }: EntryCardProps) => {
  const heading = entry.kind === "job" ? entry.title : entry.name;
  const subheading = entry.kind === "job" ? entry.company : "Company";
  const detail = entry.kind === "job" ? entry.locationText : (entry.email ?? "No email found");

  return (
    <Link className="card" href={`/?entry=${encodeURIComponent(entry.id)}#detail`} aria-current={isOpen}>
      <div className="card-head">
        <h2 className="card-title">{heading}</h2>
        <span className="badge">Fit {score}</span>
      </div>
      <p className={entry.kind === "job" ? "card-company" : "meta"}>{subheading}</p>
      <p className="meta">{detail}</p>
    </Link>
  );
};
