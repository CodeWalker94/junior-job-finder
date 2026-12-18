import { DetailPane } from "@/components/DetailPane";
import { EntryCard } from "@/components/EntryCard";
import { buildCriteria } from "@/lib/matching/criteria";
import { rankEntries } from "@/lib/matching/score";
import { fixtureEntries } from "../../data/fixtures/entries";

const entries = fixtureEntries;
// Default home state until the Profile page saves one.
const homeState = "FL";

// The open entry comes from ?entry=, so this route waits for the request. Move it into <Suspense> once the page has a static shell worth keeping.
export const instant = false;

const Home = async ({ searchParams }: PageProps<"/">) => {
  const { entry: entryParam } = await searchParams;
  const openId = typeof entryParam === "string" ? entryParam : undefined;

  // Scored on every request and never stored, so changing a weight re-ranks the whole list.
  const rankedEntries = rankEntries(entries, buildCriteria(homeState));
  const shownEntries = rankedEntries.filter((scored) => scored.gatedOutBy === undefined);
  const openScored = shownEntries.find((scored) => scored.entry.id === openId);

  return (
    <div className="app-main">
      <div className="split" data-open={Boolean(openId)}>
        <section className="pane list-pane">
          <header className="pane-head">
            <h1 className="page-title">Jobs</h1>
            <p className="meta">{shownEntries.length} results, best fit first</p>
          </header>
          {shownEntries.map((scored) => (
            <EntryCard
              key={scored.entry.id}
              entry={scored.entry}
              score={scored.score}
              isOpen={scored.entry.id === openId}
            />
          ))}
        </section>
        <section id="detail" className="pane detail-pane">
          <DetailPane entry={openScored?.entry} reasons={openScored?.reasons} openId={openId} homeState={homeState} />
        </section>
      </div>
    </div>
  );
};

export default Home;
