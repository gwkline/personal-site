import { Bars, Flow, Panel, Scene } from "./scene";

const OLD_TIMEOUT_SECONDS = 30;
const NEW_TIMEOUT_SECONDS = 7.5;
const RESPONSE_TIME_LEFT = 0.3;

export const TimeoutScene = () => (
  <Scene
    caption="Each pair is drawn to scale. Response time is indexed to the average before the work."
    title="Before and after the database work"
  >
    <div className="grid gap-10 md:grid-cols-2 md:gap-14">
      <div>
        <p className="mb-5 font-medium text-sm">
          Response time, 10 key transactions
        </p>
        <Bars
          bars={[
            { label: "Before", share: 1, value: "100" },
            {
              accent: true,
              label: "After",
              share: RESPONSE_TIME_LEFT,
              value: "30",
            },
          ]}
        />
      </div>
      <div>
        <p className="mb-5 font-medium text-sm">Sitewide timeout threshold</p>
        <Bars
          bars={[
            { label: "Before", share: 1, value: `${OLD_TIMEOUT_SECONDS} s` },
            {
              accent: true,
              label: "After",
              share: NEW_TIMEOUT_SECONDS / OLD_TIMEOUT_SECONDS,
              value: `${NEW_TIMEOUT_SECONDS} s`,
            },
          ]}
        />
      </div>
    </div>
  </Scene>
);

const Chips = ({ items }: { items: string[] }) => (
  <ul className="space-y-2 text-sm">
    {items.map((item) => (
      <li className="rounded-lg border bg-background px-3 py-2" key={item}>
        {item}
      </li>
    ))}
  </ul>
);

export const BackendScene = () => (
  <Scene
    caption="Both products shared the same services. Sidekiq ran the background workers."
    title="Whop's backend"
  >
    <Flow
      stages={[
        {
          art: <Chips items={["Marketplace", "Business dashboard"]} />,
          detail: "Consumers and sellers.",
          name: "Products",
        },
        {
          art: <Chips items={["Internal GraphQL"]} />,
          detail: "7k requests per minute.",
          name: "APIs",
        },
        {
          art: <Chips items={["Rails and Sidekiq", "PostgreSQL", "Redis"]} />,
          detail: "Requests and background work.",
          name: "Services",
        },
        {
          art: <Chips items={["Discord", "Telegram", "TradingView"]} />,
          detail: "Access for 300k+ customers.",
          name: "Integrations",
        },
      ]}
    />
  </Scene>
);

const AVERAGE_REQUESTS = 1;
const PEAK_REQUESTS = 5;

export const PublicApiScene = () => (
  <Scene
    caption="Average response time stayed under 30 ms."
    title="Public API traffic"
  >
    <Bars
      bars={[
        {
          label: "Average",
          share: AVERAGE_REQUESTS / PEAK_REQUESTS,
          value: "1k requests/min",
        },
        { accent: true, label: "Peak", share: 1, value: "5k requests/min" },
      ]}
    />
  </Scene>
);

const COMPUTE_LEFT = 0.15;

export const OutreachScene = () => (
  <Scene
    caption="Indexed to the system it replaced. The reduction is approximate."
    title="Compute used for email outreach"
  >
    <Bars
      bars={[
        { label: "Manual system", share: 1, value: "100" },
        {
          accent: true,
          label: "Automated platform",
          share: COMPUTE_LEFT,
          value: "~15",
        },
      ]}
    />
  </Scene>
);

export const EnrichmentScene = () => (
  <Scene
    caption="Work that took associates days finished in minutes."
    title="The data pipeline"
  >
    <Flow
      stages={[
        { detail: "Distributed jobs gather the data.", name: "Collect" },
        { detail: "Records are filled in and updated.", name: "Enrich" },
        { detail: "One GraphQL API exposes them.", name: "Serve" },
        { detail: "Associates work from the dashboard.", name: "Use" },
      ]}
    />
  </Scene>
);

const FRAME_LINES = [
  "M60 40L30 160",
  "M100 40L90 160",
  "M140 40L150 160",
  "M180 40L210 160",
  "M53 68H187",
  "M44 104H196",
] as const;

export const MappingScene = () => (
  <Scene
    caption="A frame seen at an angle, left, is placed onto a flat map, right. A diagram, not mission imagery."
    title="Projecting footage"
  >
    <svg
      aria-hidden="true"
      className="mx-auto w-full max-w-3xl"
      viewBox="0 0 520 200"
    >
      <g fill="none" stroke="var(--muted-foreground)" strokeOpacity="0.5">
        {FRAME_LINES.map((line) => (
          <path d={line} key={line} />
        ))}
      </g>
      <path
        d="M60 40H180L210 160H30Z"
        fill="var(--tone)"
        fillOpacity="0.08"
        stroke="var(--tone)"
      />
      <path
        d="M228 100H282M276 94L282 100L276 106"
        fill="none"
        stroke="var(--muted-foreground)"
      />
      <path
        d="M310 20V180M350 20V180M390 20V180M430 20V180M470 20V180M510 20V180M300 30H518M300 70H518M300 110H518M300 150H518"
        fill="none"
        stroke="var(--muted-foreground)"
        strokeOpacity="0.3"
      />
      <rect
        fill="var(--tone)"
        fillOpacity="0.12"
        height="80"
        stroke="var(--tone)"
        width="80"
        x="350"
        y="70"
      />
    </svg>
  </Scene>
);

const GROCERIES = [
  { buy: "2 cans", item: "Black beans", needs: "3 cans", pantry: "1 can" },
  { buy: "None", item: "Rice", needs: "2 cups", pantry: "4 cups" },
  { buy: "6", item: "Limes", needs: "6", pantry: "None" },
] as const;

export const GroceryScene = () => (
  <Scene
    caption="Example data. The list only holds what the pantry cannot cover."
    title="From meal plan to grocery list"
  >
    <Panel className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b text-muted-foreground text-xs">
          <tr>
            {["Ingredient", "Needed", "On hand", "To buy"].map((label) => (
              <th
                className="px-3 py-2.5 font-normal sm:px-4"
                key={label}
                scope="col"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {GROCERIES.map((row) => (
            <tr key={row.item}>
              <th className="px-3 py-3 font-medium sm:px-4" scope="row">
                {row.item}
              </th>
              <td className="px-3 py-3 text-muted-foreground sm:px-4">
                {row.needs}
              </td>
              <td className="px-3 py-3 text-muted-foreground sm:px-4">
                {row.pantry}
              </td>
              <td className="px-3 py-3 sm:px-4">{row.buy}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  </Scene>
);

export const GenerationScene = () => (
  <Scene
    caption="The model provider is a configuration choice."
    title="What Artestian reads and writes"
  >
    <Flow
      stages={[
        {
          art: <Chips items={["Example tests", "Types", "Utilities"]} />,
          detail: "Listed in a JSON file.",
          name: "Context",
        },
        {
          art: <Chips items={["OpenAI", "Anthropic"]} />,
          detail: "Either provider.",
          name: "Model",
        },
        {
          art: <Chips items={["TypeScript", "Go"]} />,
          detail: "The test file and its setup.",
          name: "Tests",
        },
      ]}
    />
  </Scene>
);

export const StackScene = () => (
  <Scene
    caption="Every part runs in Docker, in development and in deployment."
    title="The stack"
  >
    <Flow
      stages={[
        { detail: "Next.js and TypeScript.", name: "Frontend" },
        { detail: "GraphQL.", name: "API" },
        { detail: "Go.", name: "Application" },
        { detail: "PostgreSQL and Redis.", name: "Data" },
      ]}
    />
  </Scene>
);

const TSC_CHECK_BEFORE_SECONDS = 0.266;
const TSC_CHECK_AFTER_SECONDS = 0.058;

export const DeliveryScene = () => (
  <Scene
    caption="A sketch of the path a change takes, not a diagram of the real pipeline."
    title="From a change to production"
  >
    <Flow
      stages={[
        { detail: "One repository for every service.", name: "Change" },
        { detail: "oxlint and types on every push.", name: "Check" },
        {
          detail: "Flaky tests are caught and filed automatically.",
          name: "Test",
        },
        {
          detail: "Production alerts are triaged automatically.",
          name: "Ship",
        },
      ]}
    />
  </Scene>
);

export const UpstreamScene = () => (
  <Scene
    caption={
      <>
        Check time for the reproduction in{" "}
        <a
          className="underline underline-offset-4"
          href="https://github.com/microsoft/TypeScript/pull/64722"
          rel="noopener noreferrer"
          target="_blank"
        >
          my open TypeScript pull request
        </a>
        , as reported there. Drawn to scale.
      </>
    }
    title="A fix made upstream"
  >
    <p className="mb-5 font-medium text-sm">
      Type-checking a module graph built on export *
    </p>
    <Bars
      bars={[
        {
          label: "Before",
          share: 1,
          value: `${TSC_CHECK_BEFORE_SECONDS} s`,
        },
        {
          accent: true,
          label: "After",
          share: TSC_CHECK_AFTER_SECONDS / TSC_CHECK_BEFORE_SECONDS,
          value: `${TSC_CHECK_AFTER_SECONDS} s`,
        },
      ]}
    />
  </Scene>
);
