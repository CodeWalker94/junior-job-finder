import { EntryCard } from "@/components/EntryCard";
import type { Entry } from "@/types/types";
import { fixtureCompany, fixtureJob } from "../../data/fixtures/entries";

const entries: Entry[] = [fixtureJob, fixtureCompany];

export default function Home() {
  return (
    <div className="app-main">
      <div className="split" data-open="false">
        <section className="pane list-pane">
          <header className="pane-head">
            <h1 className="page-title">Jobs</h1>
            <p className="meta">{entries.length} results</p>
          </header>
          {entries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </section>
        <section className="pane detail-pane">
          <div className="pane-body">
            <h2 className="detail-title">Web Developer</h2>
            <p className="meta">Pick a result to read it here.</p>
            {/* TEMP sample to judge keyword styling; remove when the real detail pane exists. */}
            <div className="posting mt-4">
              <p>
                We build with <span className="keyword">React</span> and <span className="keyword">TypeScript</span>.{" "}
                <mark>No degree required, entry-level welcome.</mark>
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
