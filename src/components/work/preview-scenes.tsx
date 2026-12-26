import { Check, CornerDownRight, Mail, MailOpen, Reply } from "lucide-react";
import { useId } from "react";
import type { ComponentType, CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { exampleOpportunity, rankedExamples } from "./example-opportunity";
import type { RankedExample } from "./example-opportunity";

/* Every scene fills its frame and assembles when the frame becomes active:
 * the frame carries `data-active`, which starts the `scene-*` animations in
 * work-motion.css. Hovering the surrounding `group/stage` adds a second beat. */

/** Eases a piece to its hovered state, and back. */
const HOVER = "transition duration-slow ease-out";
const PERCENT = 100;

type MotionStyle = CSSProperties &
  Partial<Record<"--delay" | "--from" | "--was", string>>;

const delay = (ms: number): MotionStyle => ({ "--delay": `${ms}ms` });

const Plate = ({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: MotionStyle;
}) => (
  <div
    className={cn(
      "overflow-hidden rounded-xl border bg-raised shadow-raised inset-shadow-highlight",
      className
    )}
    style={style}
  >
    {children}
  </div>
);

const shownExamples = rankedExamples.slice(0, 4);

/** How many rows down a result sat while the list was in posting order. */
const getRowsMoved = (row: RankedExample, position: number): number =>
  shownExamples.filter(({ posted }) => posted < row.posted).length - position;

/** Lets the list be read in posting order before it sorts. */
const SORT_DELAY = 500;

/** The notice was posted last. The list sorts, and it slides to the top. */
const GovDashPreview = () => (
  <div className="absolute inset-0">
    <Plate
      className={cn(
        "absolute top-[8%] left-[6%] w-[80%] p-4 scene-rise sm:w-[56%] sm:p-5 motion-safe:group-hover/stage:-translate-y-1",
        HOVER
      )}
    >
      <p className="font-mono text-micro text-muted-foreground">
        Notice {exampleOpportunity.notice}
      </p>
      <p className="mt-2 font-medium text-sm">{exampleOpportunity.title}</p>
      <p className="mt-2 hidden text-muted-foreground text-xs leading-relaxed sm:block">
        The agency seeks a contractor to migrate and support its health records
        system across regional facilities.
      </p>
    </Plate>
    <Plate
      className={cn(
        "scene-rise absolute right-[6%] bottom-[8%] w-[80%] sm:w-[72%] motion-safe:group-hover/stage:translate-y-1",
        HOVER
      )}
      style={delay(120)}
    >
      <p className="relative z-20 border-b bg-raised px-4 py-3 font-medium text-xs sm:px-5">
        Recommended
      </p>
      <ol>
        {shownExamples.map((row, position) => (
          <li
            className={cn(
              "scene-from grid grid-cols-[1rem_minmax(0,1fr)_22%] items-center gap-3 border-b px-4 py-2.5 text-xs last:border-b-0 max-sm:last:hidden sm:px-5 sm:py-3.5",
              row.tracked
                ? "relative z-10 bg-[color-mix(in_oklab,var(--tone)_14%,var(--raised))] font-medium text-foreground"
                : "bg-raised text-muted-foreground"
            )}
            key={row.title}
            style={
              {
                ...delay(SORT_DELAY),
                "--from": `0, ${getRowsMoved(row, position) * PERCENT}%`,
              } as MotionStyle
            }
          >
            <span
              className={cn("scene-fade", row.tracked && "text-(--tone-ink)")}
              style={delay(SORT_DELAY + 700)}
            >
              {position + 1}
            </span>
            <span className="truncate">{row.title}</span>
            <span className="h-1 rounded-full bg-fill-2">
              <span
                className={cn(
                  "scene-grow block h-full origin-left rounded-full",
                  row.tracked ? "bg-(--tone)" : "bg-fill-4"
                )}
                style={{
                  ...delay(SORT_DELAY + 700 + position * 80),
                  width: `${row.fit * PERCENT}%`,
                }}
              />
            </span>
          </li>
        ))}
      </ol>
    </Plate>
  </div>
);

const SAMPLES = 56;
const CHANGE_AT = 28;
const LEVEL_BEFORE = 62;
const LEVEL_AFTER = LEVEL_BEFORE * 0.3;
/** Keeps the arrow clear of the tallest bar beneath it. */
const ARROW_GAP = 9;
/** Deterministic jitter so the server and the browser draw the same bars. */
const LATENCY = Array.from({ length: SAMPLES }, (_, index) => {
  const wobble = Math.sin(index * 1.7) * 0.5 + Math.sin(index * 4.3) * 0.5;
  const level = index < CHANGE_AT ? LEVEL_BEFORE : LEVEL_AFTER;
  return { height: Math.round(level * (1 + wobble * 0.26)), index };
});

const WhopPreview = () => (
  <div className="absolute inset-0 flex flex-col p-[6%]">
    <div className="grid grid-cols-2 text-xs">
      <p className="text-muted-foreground">Before</p>
      <p className="font-medium">After the database work</p>
    </div>
    <div className="relative mt-5 flex-1">
      <div className="absolute inset-0 flex flex-col justify-between">
        {["a", "b", "c", "d", "e"].map((line) => (
          <span className="border-t" key={line} />
        ))}
      </div>
      <div className="absolute inset-0 flex items-end gap-[0.4%]">
        {LATENCY.map(({ height, index }) => (
          <span
            className={cn(
              "scene-drop flex-1 origin-bottom rounded-t-xs",
              index < CHANGE_AT
                ? "bg-fill-4 transition-opacity duration-slow group-hover/stage:opacity-50"
                : "bg-(--tone)"
            )}
            key={index}
            style={
              {
                ...delay(index * 14),
                "--was":
                  index < CHANGE_AT ? "1" : String(LEVEL_BEFORE / LEVEL_AFTER),
                height: `${height}%`,
              } as MotionStyle
            }
          />
        ))}
      </div>
      <p className="absolute bottom-[82%] left-0 w-1/2 pb-1 text-micro text-muted-foreground">
        Average, set to 100
      </p>
      <p
        className="scene-fade absolute right-0 bottom-[25%] w-1/2 pb-1 pl-2 text-(--tone-ink) text-micro"
        style={delay(1100)}
      >
        Average, 30
      </p>
      <div
        className="scene-fade absolute right-[4%] flex items-center gap-3"
        style={{
          ...delay(1300),
          bottom: `${LEVEL_AFTER + ARROW_GAP}%`,
          height: `${LEVEL_BEFORE - LEVEL_AFTER - ARROW_GAP}%`,
        }}
      >
        <p className="text-right font-heading font-medium text-(--tone-ink) text-3xl">
          70%
          <span className="block font-normal text-muted-foreground text-xs tracking-normal">
            less time
          </span>
        </p>
        <span className="relative h-full w-2.5 border-(--tone) border-t">
          <span className="absolute inset-y-0 left-1/2 w-px bg-(--tone)" />
          <span
            className={cn(
              "absolute -bottom-0.5 left-1/2 size-2 -translate-x-1/2 rotate-45 border-(--tone) border-r border-b motion-safe:group-hover/stage:translate-y-1",
              HOVER
            )}
          />
        </span>
      </div>
    </div>
    <p className="mt-4 text-muted-foreground text-xs">
      Response time on ten key transactions, illustrated
    </p>
  </div>
);

const CELLS = Array.from({ length: 100 }, (_, index) => index);
const CELLS_USED = 15;

const ENVELOPES = [
  { id: "a", replied: false },
  { id: "b", replied: true },
  { id: "c", replied: false },
  { id: "d", replied: false },
  { id: "e", replied: true },
  { id: "f", replied: false },
  { id: "g", replied: true },
] as const;

const Envelope = ({
  position,
  replied,
}: {
  position: number;
  replied: boolean;
}) => (
  <span className="relative grid size-7 place-items-center rounded-md border bg-raised text-muted-foreground">
    <Mail className="size-3.5" />
    {replied ? (
      <span
        className={cn(
          "scene-pop absolute -inset-px grid place-items-center rounded-md border border-(--tone) bg-[color-mix(in_oklab,var(--tone)_16%,var(--raised))] text-(--tone-ink) motion-safe:group-hover/stage:-translate-y-1",
          HOVER
        )}
        style={{
          ...delay(500 + position * 130),
          transitionDelay: `${position * 40}ms`,
        }}
      >
        <MailOpen className="size-3.5" />
      </span>
    ) : null}
  </span>
);

const GorjianPreview = () => (
  <div className="absolute inset-0 grid grid-cols-2 items-center gap-[6%] p-[7%]">
    <div>
      <div className="grid grid-cols-10 gap-1.5">
        {CELLS.map((cell) => (
          <span
            className={cn(
              "aspect-square rounded-sm",
              cell < CELLS_USED ? "scene-pop bg-(--tone)" : "bg-fill-2"
            )}
            key={cell}
            style={delay(cell * 35)}
          />
        ))}
      </div>
      <p className="mt-4 text-muted-foreground text-xs leading-relaxed">
        <span className="font-medium text-foreground">About 15%</span> of the
        compute the manual system used
      </p>
    </div>
    <div className="space-y-3">
      <div className="flex justify-between gap-1 pb-1">
        {ENVELOPES.map(({ id, replied }, position) => (
          <Envelope key={id} position={position} replied={replied} />
        ))}
      </div>
      <Plate className="scene-rise p-4">
        <p className="text-muted-foreground text-xs">Outreach</p>
        <p className="mt-2 text-sm leading-relaxed">
          Would you be open to a short conversation?
        </p>
      </Plate>
      <Plate
        className="scene-rise ml-6 border-(--tone)/40 p-4"
        style={delay(650)}
      >
        <p className="flex items-center gap-2 text-(--tone-ink) text-xs">
          <Reply className="size-3.5" />
          Reply
        </p>
        <p className="mt-2 text-sm leading-relaxed">Yes. Does Thursday work?</p>
      </Plate>
      <p className="ml-6 text-muted-foreground text-xs">Example outreach</p>
    </div>
  </div>
);

const GROUND_COLUMNS = Array.from({ length: 13 }, (_, index) => ({
  bottom: -230 + index * 100,
  top: 160 + index * 35,
}));
const GROUND_ROWS = [212, 236, 268, 310, 366, 440] as const;

const IvasPreview = () => {
  const planeId = useId();
  return (
    <svg
      className="absolute inset-0 size-full"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 740 440"
    >
      <g stroke="var(--foreground)" strokeOpacity="0.16">
        {GROUND_COLUMNS.map(({ bottom, top }) => (
          <path d={`M${top} 212L${bottom} 440`} key={top} />
        ))}
        {GROUND_ROWS.map((y) => (
          <path d={`M0 ${y}H740`} key={y} />
        ))}
      </g>
      <g
        fill="none"
        stroke="var(--foreground)"
        strokeLinecap="round"
        strokeOpacity="0.28"
      >
        <path d="M0 330C120 290 170 352 290 316S480 262 740 300" />
        <path d="M0 352C130 312 190 372 304 336S500 284 740 326" />
        <path d="M0 380C140 340 210 398 322 362S520 312 740 358" />
      </g>
      <g className="scene-fade" style={delay(350)}>
        <path d="M370 84L268 268H476Z" fill="var(--tone)" fillOpacity="0.07" />
        <path d="M370 84L228 366H520Z" fill="var(--tone)" fillOpacity="0.07" />
        <path
          d="M268 268H476L520 366H228Z"
          fill="var(--tone)"
          fillOpacity="0.18"
          stroke="var(--tone)"
          strokeWidth="1.5"
        />
        <path
          d="M370 84L268 268M370 84L476 268M370 84L228 366M370 84L520 366"
          stroke="var(--tone)"
          strokeDasharray="3 5"
          strokeOpacity="0.7"
        />
        <path
          d="M372 304V328M360 316H384"
          stroke="var(--tone)"
          strokeWidth="1.5"
        />
      </g>
      <clipPath id={planeId}>
        <path d="M268 268H476L520 366H228Z" />
      </clipPath>
      <g clipPath={`url(#${planeId})`}>
        <g className="scene-sweep opacity-0">
          <rect
            fill="var(--tone)"
            fillOpacity="0.25"
            height="22"
            width="300"
            x="224"
            y="246"
          />
          <path d="M224 268H524" stroke="var(--tone)" strokeWidth="2" />
        </g>
      </g>
      <g className="scene-from" style={{ "--from": "-70px, 0" } as MotionStyle}>
        <g className="scene-hover">
          <path
            d="M326 66L414 90M326 90L414 66"
            stroke="var(--foreground)"
            strokeWidth="2.5"
          />
          <rect
            fill="var(--raised)"
            height="22"
            rx="5"
            stroke="var(--foreground)"
            strokeWidth="1.5"
            width="40"
            x="350"
            y="67"
          />
          <circle cx="370" cy="84" fill="var(--tone)" r="4" />
          <g fill="none" stroke="var(--foreground)" strokeWidth="1.5">
            <ellipse cx="326" cy="64" rx="20" ry="4" />
            <ellipse cx="414" cy="64" rx="20" ry="4" />
            <ellipse cx="326" cy="90" rx="20" ry="4" />
            <ellipse cx="414" cy="90" rx="20" ry="4" />
          </g>
        </g>
      </g>
      <g fill="var(--muted-foreground)" fontSize="12">
        <text x="452" y="82">
          Camera frame
        </text>
        <text x="536" y="362">
          Mapped to the plane
        </text>
      </g>
    </svg>
  );
};

const WEEK = [
  { day: "Mon", meal: "Black bean tacos" },
  { day: "Tue", meal: "Lemon pasta" },
  { day: "Wed", meal: "Rice bowls" },
  { day: "Thu", meal: "Leftovers" },
  { day: "Fri", meal: "Pizza night" },
] as const;
const BASKET = [
  { have: false, item: "Black beans" },
  { have: false, item: "Limes" },
  { have: true, item: "Rice" },
  { have: false, item: "Lemons" },
] as const;

const TICK_STAGGER_MS = 120;

/** The pantry ticks one item off. Hovering does the shopping. */
const PlantryPreview = () => (
  <div className="absolute inset-0">
    <Plate className="scene-rise absolute top-[9%] left-[6%] w-[60%]">
      <p className="border-b px-5 py-3 font-medium text-xs">This week</p>
      <ul className="divide-y">
        {WEEK.map(({ day, meal }, position) => (
          <li
            className="scene-fade grid grid-cols-[2.5rem_minmax(0,1fr)] items-center px-5 py-3.5 text-sm"
            key={day}
            style={delay(150 + position * 90)}
          >
            <span className="text-muted-foreground text-xs">{day}</span>
            {meal}
          </li>
        ))}
      </ul>
    </Plate>
    <Plate
      className="scene-rise absolute right-[6%] bottom-[9%] w-[42%]"
      style={delay(450)}
    >
      <p className="border-b px-5 py-3 font-medium text-(--tone-ink) text-xs">
        Groceries
      </p>
      <ul className="space-y-3 p-5 text-sm">
        {BASKET.map(({ have, item }, position) => (
          <li className="flex items-center gap-3" key={item}>
            <span className="relative size-4 shrink-0 rounded-sm border">
              <span
                className={cn(
                  "absolute -inset-px grid place-items-center rounded-sm bg-(--tone) text-background",
                  have
                    ? "scene-pop"
                    : "scale-50 opacity-0 transition duration-base group-hover/stage:scale-100 group-hover/stage:opacity-100"
                )}
                style={{
                  ...delay(1000),
                  transitionDelay: `${position * TICK_STAGGER_MS}ms`,
                }}
              >
                <Check className="size-3" />
              </span>
            </span>
            <span
              className={cn(
                "transition-colors duration-base",
                have
                  ? "text-muted-foreground"
                  : "group-hover/stage:text-muted-foreground"
              )}
              style={{ transitionDelay: `${position * TICK_STAGGER_MS}ms` }}
            >
              {item}
              {have ? ", on hand" : ""}
            </span>
          </li>
        ))}
      </ul>
    </Plate>
  </div>
);

const NESTED_PAGES = 5;

/** This page, holding a stage, holding this page. */
const NestedPage = ({ depth }: { depth: number }) => (
  <div
    className={cn(
      "scene-nest grid size-full grid-cols-[34%_minmax(0,1fr)] grid-rows-[9%_minmax(0,1fr)] overflow-hidden rounded-lg border bg-background",
      depth === NESTED_PAGES
        ? "shadow-raised"
        : "transition-transform duration-reveal ease-out motion-safe:group-hover/stage:scale-107"
    )}
    style={delay((NESTED_PAGES - depth) * 130)}
  >
    <div className="col-span-2 flex items-center gap-[2%] border-b px-[3%]">
      <span className="h-1/3 w-[3%] rounded-xs bg-(--tone)" />
      <span className="h-[14%] w-[12%] rounded-full bg-fill-4" />
      <span className="h-[14%] w-[6%] rounded-full bg-fill-3" />
      <span className="h-[14%] w-[6%] rounded-full bg-fill-3" />
    </div>
    <div className="flex flex-col gap-[6%] px-[12%] py-[14%]">
      <span className="h-[8%] w-1/2 rounded-xs bg-foreground" />
      <span className="mt-[8%] h-[2.5%] w-4/5 rounded-full bg-fill-4" />
      <span className="h-[2.5%] w-3/5 rounded-full bg-fill-3" />
      <span className="h-[2.5%] w-11/12 rounded-full bg-fill-3" />
      <span className="h-[2.5%] w-2/3 rounded-full bg-fill-3" />
      <span className="h-[2.5%] w-4/5 rounded-full bg-fill-3" />
    </div>
    <div className="min-h-0 py-[8%] pr-[5%]">
      {depth > 0 ? (
        <NestedPage depth={depth - 1} />
      ) : (
        <div
          className="scene-pop size-full rounded-xs bg-(--tone)"
          style={delay((NESTED_PAGES + 1) * 130)}
        />
      )}
    </div>
  </div>
);

const PersonalSitePreview = () => (
  <div className="absolute inset-[7%]">
    <NestedPage depth={NESTED_PAGES} />
  </div>
);

const LAYERS = [
  { detail: "Frontend", name: "Next.js", y: 78 },
  { detail: "API", name: "GraphQL", y: 158 },
  { detail: "Application", name: "Go", y: 238 },
  {
    detail: "Data",
    name: "PostgreSQL and Redis",
    y: 318,
  },
] as const;

const STACK_CENTER = 198;
/** How far each layer travels from the closed stack, as a share of its gap. */
const CLOSED = 0.62;
const HOVER_SPREAD = 0.09;

const SkeletonPreview = () => (
  <svg
    className="absolute inset-0 size-full"
    preserveAspectRatio="xMidYMid slice"
    viewBox="0 0 740 440"
  >
    <path
      d="M290 78V400"
      stroke="var(--tone)"
      strokeDasharray="3 5"
      strokeOpacity="0.7"
    />
    {LAYERS.toReversed().map(({ detail, name, y }) => {
      const isTop = y === LAYERS[0].y;
      return (
        <g
          className="scene-from"
          key={name}
          style={
            {
              ...delay(250),
              "--from": `0, ${(STACK_CENTER - y) * CLOSED}px`,
            } as MotionStyle
          }
        >
          <g
            className={cn(
              "motion-safe:group-hover/stage:translate-y-(--spread)",
              HOVER
            )}
            style={
              {
                "--spread": `${(y - STACK_CENTER) * HOVER_SPREAD}px`,
              } as CSSProperties
            }
          >
            <path
              d={`M90 ${y}V${y + 14}L290 ${y + 84}L490 ${y + 14}V${y}L290 ${y + 70}Z`}
              fill={isTop ? "var(--tone)" : "var(--sunken)"}
              fillOpacity={isTop ? 0.45 : 1}
              stroke={isTop ? "var(--tone)" : "var(--foreground)"}
              strokeOpacity={isTop ? 1 : 0.3}
            />
            <path
              d={`M290 ${y - 50}L490 ${y}L290 ${y + 70}L90 ${y}Z`}
              fill="var(--raised)"
              fillOpacity="0.94"
              stroke={isTop ? "var(--tone)" : "var(--foreground)"}
              strokeOpacity={isTop ? 1 : 0.3}
            />
            {isTop ? (
              <path
                d={`M290 ${y - 50}L490 ${y}L290 ${y + 70}L90 ${y}Z`}
                fill="var(--tone)"
                fillOpacity="0.14"
              />
            ) : null}
            <path
              d={`M496 ${y + 6}H536`}
              stroke="var(--foreground)"
              strokeOpacity="0.3"
            />
            <text
              fill="var(--foreground)"
              fontSize="14"
              fontWeight="500"
              x="546"
              y={y + 4}
            >
              {name}
            </text>
            <text
              fill="var(--muted-foreground)"
              fontSize="12"
              x="546"
              y={y + 22}
            >
              {detail}
            </text>
          </g>
        </g>
      );
    })}
  </svg>
);

const CONTEXT_FILES = ["example.test.ts", "types.ts", "utils.ts"] as const;

const TEST_LINES: readonly {
  code: string;
  id: string;
  keyword?: string;
  lead?: string;
}[] = [
  { code: '("invoice", () => {', id: "describe", keyword: "describe" },
  { code: '("adds line items", () => {', id: "it", keyword: "it", lead: "  " },
  { code: "    const invoice = buildInvoice({", id: "build" },
  { code: "      items: [20, 22],", id: "items" },
  { code: "    });", id: "built" },
  { code: "", id: "gap" },
  { code: "(invoice.total)", id: "expect", keyword: "expect", lead: "    " },
  { code: "      .toBe(42);", id: "matcher" },
  { code: "  });", id: "it-end" },
  { code: "});", id: "describe-end" },
];

const ArtestianPreview = () => (
  <div className="absolute inset-0 grid grid-cols-[34%_minmax(0,1fr)] items-center gap-[5%] p-[6%] font-mono text-xs">
    <div>
      <p className="font-sans text-muted-foreground">Your context</p>
      <ul className="mt-3 space-y-2.5">
        {CONTEXT_FILES.map((file, position) => (
          <li key={file}>
            <Plate
              className="scene-rise flex items-center justify-between gap-2 px-3.5 py-3"
              style={delay(position * 90)}
            >
              <span className="truncate">{file}</span>
              <Check
                className="scene-pop size-3.5 shrink-0 text-(--tone-ink)"
                style={delay(400 + position * 160)}
              />
            </Plate>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-center gap-2 font-sans text-(--tone-ink)">
        <CornerDownRight className="size-3.5" />
        Generated test
      </p>
    </div>
    <Plate className="scene-rise border-(--tone)/40" style={delay(200)}>
      <p className="border-b px-5 py-3 text-muted-foreground">
        invoice.test.ts
      </p>
      <pre className="overflow-hidden p-5 leading-relaxed [font-variant-ligatures:none]">
        {TEST_LINES.map(({ code, id, keyword, lead }, position) => (
          <span
            className="scene-type block min-h-[1lh]"
            key={id}
            style={delay(850 + position * 70)}
          >
            {lead}
            {keyword ? (
              <span className="text-(--tone-ink)">{keyword}</span>
            ) : null}
            {code}
          </span>
        ))}
      </pre>
      <p
        className="scene-fade flex items-center gap-2.5 border-t px-5 py-3 font-sans"
        style={delay(1600)}
      >
        <span
          className={cn(
            "scene-pop grid size-4 place-items-center rounded-full bg-(--tone) text-background motion-safe:group-hover/stage:scale-125",
            HOVER
          )}
          style={delay(1750)}
        >
          <Check className="size-3" />
        </span>
        adds line items
        <span className="ml-auto text-muted-foreground">1 passed</span>
      </p>
    </Plate>
  </div>
);

const HOMELAB_CLUSTER_NODES = [
  {
    name: "k3s-01",
    pods: ["deployer", "console", "postgres"],
    role: "control",
  },
  { name: "k3s-02", pods: ["t3code", "hermes", "knowledge"], role: "worker" },
  { name: "k3s-03", pods: ["work-t3code", "loki", "metrics"], role: "worker" },
] as const;

const HomelabPreview = () => (
  <div className="absolute inset-0 flex flex-col justify-center gap-4 p-[6%] font-mono text-xs">
    <Plate className="scene-rise flex items-center justify-between gap-3 px-4 py-3">
      <span className="flex items-center gap-2.5 truncate">
        <span className="size-2 shrink-0 rounded-full bg-(--tone)" />
        <span className="font-medium text-foreground">main</span>
        <span className="truncate text-muted-foreground">
          ghcr.io/gwkline/homelab@sha256:9f2a…
        </span>
      </span>
      <span className="scene-pop shrink-0 rounded-full border border-(--tone)/40 bg-(--tone)/10 px-2.5 py-0.5 text-(--tone-ink)">
        cosign verified
      </span>
    </Plate>
    <div className="grid grid-cols-3 gap-3">
      {HOMELAB_CLUSTER_NODES.map((node, index) => (
        <Plate
          className={cn(
            "scene-rise flex flex-col p-3.5 motion-safe:group-hover/stage:-translate-y-1",
            HOVER
          )}
          key={node.name}
          style={delay(160 + index * 100)}
        >
          <div className="flex items-center justify-between gap-2 border-b pb-2.5">
            <span className="font-medium text-foreground">{node.name}</span>
            <span className="text-micro text-muted-foreground">
              {node.role}
            </span>
          </div>
          <ul className="mt-2.5 space-y-2">
            {node.pods.map((pod, podIndex) => (
              <li
                className="scene-fade flex items-center justify-between gap-2 text-muted-foreground"
                key={pod}
                style={delay(420 + (index * 3 + podIndex) * 70)}
              >
                <span className="truncate">{pod}</span>
                <span
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    podIndex === 0 ? "bg-(--tone)" : "bg-success"
                  )}
                />
              </li>
            ))}
          </ul>
        </Plate>
      ))}
    </div>
  </div>
);

export const previewScenes: Record<string, ComponentType> = {
  artestian: ArtestianPreview,
  "full-stack-skeleton": SkeletonPreview,
  "gorjian-platform": GorjianPreview,
  "govdash-capture-cloud": GovDashPreview,
  homelab: HomelabPreview,
  "personal-site": PersonalSitePreview,
  plantry: PlantryPreview,
  "pm-ivas": IvasPreview,
  "whop-backend": WhopPreview,
};
