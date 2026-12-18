import { DetailPane } from "@/components/DetailPane";
import { EntryCard } from "@/components/EntryCard";
import { fixtureEntries } from "../../data/fixtures/entries";

const entries = fixtureEntries;
// Default home state until the Profile page saves one.
const homeState = "FL";

// The open entry comes from ?entry=, so this route waits for the request. Move it into <Suspense> once the page has a static shell worth keeping.
export const instant = false;

const Home = async ({ searchParams }: PageProps<"/">) => {
  const { entry: entryParam } = await searchParams;
  const openId = typeof entryParam === "string" ? entryParam : undefined;
  const openEntry = entries.find((entry) => entry.id === openId);

  return (
    <div className="app-main">
      <div className="split" data-open={Boolean(openId)}>
        <section className="pane list-pane">
          <header className="pane-head">
            <h1 className="page-title">Jobs</h1>
            <p className="meta">{entries.length} results</p>
          </header>
          {entries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} isOpen={entry.id === openId} />
          ))}
        </section>
        <section id="detail" className="pane detail-pane">
          <DetailPane entry={openEntry} openId={openId} homeState={homeState} />
        </section>
      </div>
    </div>
  );
};

export default Home;
