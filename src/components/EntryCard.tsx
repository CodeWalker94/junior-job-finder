import Link from "next/link";
import type { Entry } from "@/types/types";

type EntryCardProps = {
  entry: Entry;
  isOpen: boolean;
};

export const EntryCard = ({ entry, isOpen }: EntryCardProps) => {
  const heading = entry.kind === "job" ? entry.title : entry.name;
  const subheading = entry.kind === "job" ? entry.company : "Company";
  const detail = entry.kind === "job" ? entry.locationText : (entry.email ?? "No email found");

  return (
    <Link className="card" href={`/?entry=${encodeURIComponent(entry.id)}#detail`} aria-current={isOpen}>
      <h2 className="card-title">{heading}</h2>
      <p className={entry.kind === "job" ? "card-company" : "meta"}>{subheading}</p>
      <p className="meta">{detail}</p>
    </Link>
  );
};
