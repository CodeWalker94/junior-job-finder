import type { Entry } from "@/types/types";

export function EntryCard({ entry }: { entry: Entry }) {
  const heading = entry.kind === "job" ? entry.title : entry.name;
  const subheading = entry.kind === "job" ? entry.company : "Company";
  const detail = entry.kind === "job" ? entry.locationText : (entry.email ?? "No email found");

  return (
    <article className="card">
      <h2 className="card-title">{heading}</h2>
      <p className={entry.kind === "job" ? "card-company" : "meta"}>{subheading}</p>
      <p className="meta">{detail}</p>
    </article>
  );
}
