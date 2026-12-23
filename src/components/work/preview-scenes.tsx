import { Check, CornerDownRight, Reply } from "lucide-react";
import type { ComponentType, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { exampleOpportunity, rankedExamples } from "./example-opportunity";

/* Every scene fills its frame and assembles when the frame becomes active:
 * the frame is a `group/scene` that carries `data-active`. */

const RISE =
  "translate-y-4 transition-transform duration-reveal ease-out group-data-active/scene:translate-y-0";
const PERCENT = 100;

const Plate = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "overflow-hidden rounded-xl border bg-raised shadow-raised inset-shadow-highlight",
      className
    )}
  >
    {children}
  </div>
);

const GovDashPreview = () => (
  <div className="absolute inset-0">
    <Plate
      className={cn(
        "absolute top-[8%] left-[6%] w-[80%] p-4 opacity-70 sm:w-[56%] sm:p-5",
        RISE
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
      className={cn("absolute right-[6%] bottom-[8%] w-[80%] sm:w-[72%]", RISE)}
    >
      <p className="border-b px-4 py-3 font-medium text-xs sm:px-5">
        Recommended
      </p>
      <ol>
        {rankedExamples.slice(0, 4).map((row, position) => (
          <li
            className={cn(
              "grid grid-cols-[1rem_minmax(0,1fr)_22%] items-center gap-3 border-b px-4 py-2.5 text-xs last:border-b-0 max-sm:last:hidden sm:px-5 sm:py-3.5",
              row.tracked
                ? "bg-(--tone)/12 font-medium text-foreground"
                : "text-muted-foreground"
            )}
            key={row.title}
          >
            <span className={row.tracked ? "text-(--tone)" : undefined}>
              {position + 1}
            </span>
            <span className="truncate">{row.title}</span>
            <span className="h-1 rounded-full bg-fill-2">
              <span
                className={cn(
                  "block h-full origin-left scale-x-0 rounded-full transition-transform duration-reveal group-data-active/scene:scale-x-100",
                  row.tracked ? "bg-(--tone)" : "bg-fill-4"
                )}
                style={{ width: `${row.fit * PERCENT}%` }}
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
/** Deterministic jitter so the server and the browser draw the same bars. */
const LATENCY = Array.from({ length: SAMPLES }, (_, index) => {
  const wobble = Math.sin(index * 1.7) * 0.5 + Math.sin(index * 4.3) * 0.5;
  const level = index < CHANGE_AT ? 62 : 18.6;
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
              "flex-1 origin-bottom scale-y-0 rounded-t-xs transition-transform duration-reveal group-data-active/scene:scale-y-100",
              index < CHANGE_AT ? "bg-fill-4" : "bg-(--tone)"
            )}
            key={index}
            style={{ height: `${height}%`, transitionDelay: `${index * 5}ms` }}
          />
        ))}
      </div>
      <p className="absolute bottom-[82%] left-0 w-1/2 pb-1 text-micro text-muted-foreground">
        Average, set to 100
      </p>
      <p className="absolute right-0 bottom-[30%] w-1/2 pb-1 pl-2 text-(--tone) text-micro">
        Average, 30
      </p>
    </div>
    <p className="mt-4 text-muted-foreground text-xs">
      Response time on ten key transactions, illustrated
    </p>
  </div>
);

const CELLS = Array.from({ length: 100 }, (_, index) => index);
const CELLS_USED = 15;

const GorjianPreview = () => (
  <div className="absolute inset-0 grid grid-cols-2 items-center gap-[6%] p-[7%]">
    <div>
      <div className="grid grid-cols-10 gap-1.5">
        {CELLS.map((cell) => (
          <span
            className={cn(
              "aspect-square rounded-sm transition-colors duration-reveal",
              cell < CELLS_USED
                ? "bg-fill-2 group-data-active/scene:bg-(--tone)"
                : "bg-fill-2"
            )}
            key={cell}
            style={{ transitionDelay: `${cell * 14}ms` }}
          />
        ))}
      </div>
      <p className="mt-4 text-muted-foreground text-xs leading-relaxed">
        <span className="font-medium text-foreground">About 15%</span> of the
        compute the manual system used
      </p>
    </div>
    <div className="space-y-3">
      <Plate className={cn("p-4", RISE)}>
        <p className="text-muted-foreground text-xs">Outreach</p>
        <p className="mt-2 text-sm leading-relaxed">
          Would you be open to a short conversation?
        </p>
      </Plate>
      <Plate className={cn("ml-6 border-(--tone)/40 p-4 delay-100", RISE)}>
        <p className="flex items-center gap-2 text-(--tone) text-xs">
          <Reply className="size-3.5" />
          Reply
        </p>
        <p className="mt-2 text-sm leading-relaxed">Yes. Does Thursday work?</p>
      </Plate>
      <p className="ml-6 text-muted-foreground text-xs">Example thread</p>
    </div>
  </div>
);

const GROUND_COLUMNS = Array.from({ length: 13 }, (_, index) => ({
  bottom: -230 + index * 100,
  top: 160 + index * 35,
}));
const GROUND_ROWS = [212, 236, 268, 310, 366, 440] as const;

const IvasPreview = () => (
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
    <g className="opacity-0 transition-opacity duration-reveal group-data-active/scene:opacity-100">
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
    <g className="-translate-x-10 transition-transform duration-reveal ease-out group-data-active/scene:translate-x-0">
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

const PlantryPreview = () => (
  <div className="absolute inset-0">
    <Plate className={cn("absolute top-[9%] left-[6%] w-[60%]", RISE)}>
      <p className="border-b px-5 py-3 font-medium text-xs">This week</p>
      <ul className="divide-y">
        {WEEK.map(({ day, meal }) => (
          <li
            className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-center px-5 py-3.5 text-sm"
            key={day}
          >
            <span className="text-muted-foreground text-xs">{day}</span>
            {meal}
          </li>
        ))}
      </ul>
    </Plate>
    <Plate
      className={cn("absolute right-[6%] bottom-[9%] w-[42%] delay-100", RISE)}
    >
      <p className="border-b px-5 py-3 font-medium text-(--tone) text-xs">
        Groceries
      </p>
      <ul className="space-y-3 p-5 text-sm">
        {BASKET.map(({ have, item }) => (
          <li className="flex items-center gap-3" key={item}>
            <span
              className={cn(
                "grid size-4 shrink-0 place-items-center rounded-sm border",
                have && "border-(--tone) bg-(--tone) text-background"
              )}
            >
              {have ? <Check className="size-3" /> : null}
            </span>
            <span className={have ? "text-muted-foreground" : undefined}>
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
      "grid size-full grid-cols-[34%_minmax(0,1fr)] grid-rows-[9%_minmax(0,1fr)] overflow-hidden rounded-lg border bg-background",
      depth === NESTED_PAGES && "shadow-raised"
    )}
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
        <div className="size-full rounded-xs bg-(--tone)" />
      )}
    </div>
  </div>
);

const PersonalSitePreview = () => (
  <div className={cn("absolute inset-[7%]", RISE)}>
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
          className="translate-y-6 transition-transform duration-reveal ease-out group-data-active/scene:translate-y-0"
          key={name}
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
          <text fill="var(--muted-foreground)" fontSize="12" x="546" y={y + 22}>
            {detail}
          </text>
        </g>
      );
    })}
  </svg>
);

const CONTEXT_FILES = ["example.test.ts", "types.ts", "utils.ts"] as const;

const ArtestianPreview = () => (
  <div className="absolute inset-0 grid grid-cols-[34%_minmax(0,1fr)] items-center gap-[5%] p-[6%] font-mono text-xs">
    <div>
      <p className="font-sans text-muted-foreground">Your context</p>
      <ul className="mt-3 space-y-2.5">
        {CONTEXT_FILES.map((file) => (
          <li key={file}>
            <Plate className={cn("px-3.5 py-3", RISE)}>{file}</Plate>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-center gap-2 font-sans text-(--tone)">
        <CornerDownRight className="size-3.5" />
        Generated test
      </p>
    </div>
    <Plate className={cn("border-(--tone)/40 delay-100", RISE)}>
      <p className="border-b px-5 py-3 text-muted-foreground">
        invoice.test.ts
      </p>
      <pre className="overflow-hidden p-5 leading-loose [font-variant-ligatures:none]">
        <span className="text-(--tone)">describe</span>
        {'("invoice", () => {\n  '}
        <span className="text-(--tone)">it</span>
        {'("adds line items", () => {\n    '}
        <span className="text-muted-foreground">const</span>
        {" invoice = buildInvoice({\n      items: [20, 22],\n    });\n\n    "}
        <span className="text-(--tone)">expect</span>
        {"(invoice.total)\n      .toBe(42);\n  });\n});"}
      </pre>
    </Plate>
  </div>
);

export interface PreviewScene {
  Art: ComponentType;
  /** Sets `--tone`, the one color the scene is lit with. */
  tone: string;
}

export const previewScenes: Record<string, PreviewScene> = {
  artestian: { Art: ArtestianPreview, tone: "[--tone:var(--chart-5)]" },
  "full-stack-skeleton": {
    Art: SkeletonPreview,
    tone: "[--tone:var(--chart-2)]",
  },
  "gorjian-platform": {
    Art: GorjianPreview,
    tone: "[--tone:var(--chart-3)]",
  },
  "govdash-capture-cloud": {
    Art: GovDashPreview,
    tone: "[--tone:var(--chart-1)]",
  },
  "personal-site": {
    Art: PersonalSitePreview,
    tone: "[--tone:var(--chart-1)]",
  },
  plantry: { Art: PlantryPreview, tone: "[--tone:var(--chart-3)]" },
  "pm-ivas": { Art: IvasPreview, tone: "[--tone:var(--chart-4)]" },
  "whop-backend": { Art: WhopPreview, tone: "[--tone:var(--chart-2)]" },
};
