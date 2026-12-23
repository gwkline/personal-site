import { cn } from "@/lib/utils";

const COMPUTE_UNITS = 20;
/** ~85% less compute leaves 3 units of every 20. */
const RUNNING_UNITS = 3;
const EMAILS = 100;
const REPLIES = 30;
/** Powers of 2 modulo 101 visit 1..100 once each, in a scattered order. */
const SCATTER_BASE = 2;
const SCATTER_PRIME = 101;

const units = Array.from({ length: COMPUTE_UNITS }, (_, index) => ({
  id: `unit-${index}`,
  isRunning: index >= COMPUTE_UNITS - RUNNING_UNITS,
}));
let scattered = 1;
const emails = Array.from({ length: EMAILS }, (_, index) => {
  scattered = (scattered * SCATTER_BASE) % SCATTER_PRIME;
  return { hasReply: scattered <= REPLIES, id: `email-${index}` };
});

const Envelope = ({ hasReply }: { hasReply: boolean }) => (
  <svg aria-hidden="true" className="w-full" viewBox="0 0 20 14">
    <rect
      className={
        hasReply ? "fill-foreground" : "fill-fill-2 stroke-foreground/25"
      }
      height="13"
      rx="1.5"
      width="19"
      x=".5"
      y=".5"
    />
    <path
      className={cn(
        "fill-none",
        hasReply ? "stroke-background" : "stroke-foreground/25"
      )}
      d="M1.5 2 10 8l8.5-6"
      strokeWidth={hasReply ? 1.5 : 1}
    />
  </svg>
);

/** What the outreach system runs on, and what comes back from it. */
export const GorjianScene = () => (
  <figure className="dark relative isolate flex h-64 flex-col overflow-hidden rounded-t-2xl bg-sunken text-foreground sm:h-88">
    <div className="grid min-h-0 flex-1 grid-cols-[5.5rem_minmax(0,1fr)] lg:grid-cols-[10rem_minmax(0,1fr)]">
      <div className="flex flex-col p-5 lg:p-7">
        <p className="text-muted-foreground text-xs">Compute</p>
        <div className="mt-4 grid flex-1 grid-cols-2 gap-1 lg:gap-1.5">
          {units.map((unit) => (
            <span
              className={cn(
                "rounded-xs",
                unit.isRunning
                  ? "bg-foreground"
                  : "border border-foreground/20 border-dashed"
              )}
              key={unit.id}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col border-l p-5 lg:p-7">
        <p className="flex justify-between text-muted-foreground text-xs">
          Every 100 emails
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-xs bg-foreground" />
            Replied
          </span>
        </p>
        <div className="mt-4 grid flex-1 grid-cols-10 content-between gap-x-1.5 max-md:sm:gap-x-5 lg:gap-x-4">
          {emails.map((email) => (
            <Envelope hasReply={email.hasReply} key={email.id} />
          ))}
        </div>
      </div>
    </div>
    <figcaption className="flex justify-between gap-4 border-t px-5 py-3.5 text-muted-foreground text-xs lg:grid lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-0 lg:px-0">
      <span className="lg:pl-7">
        <span className="font-medium text-foreground">~85%</span> less compute
      </span>
      <span className="lg:pl-7">
        <span className="font-medium text-foreground">30%+</span> response rate
      </span>
    </figcaption>
  </figure>
);
