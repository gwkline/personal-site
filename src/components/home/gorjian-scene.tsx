import { useState } from "react";
import type { PointerEvent } from "react";

import { useScenePick } from "@/components/home/use-scene-pick";
import { cn } from "@/lib/utils";

const COMPUTE_UNITS = 20;
/** ~85% less compute leaves 3 units of every 20. */
const RUNNING_UNITS = 3;
const SAVED_UNITS = COMPUTE_UNITS - RUNNING_UNITS;
const EMAILS = 100;
const EMAILS_PER_ROW = 10;
const REPLIES = 30;
/** Powers of 2 modulo 101 visit 1..100 once each, in a scattered order. */
const SCATTER_BASE = 2;
const SCATTER_PRIME = 101;
const UNIT_STAGGER_MS = 22;
const ROW_STAGGER_MS = 24;

const units = Array.from({ length: COMPUTE_UNITS }, (_, index) => ({
  id: `unit-${index}`,
  isRunning: index >= SAVED_UNITS,
}));
let scattered = 1;
const emails = Array.from({ length: EMAILS }, (_, index) => {
  scattered = (scattered * SCATTER_BASE) % SCATTER_PRIME;
  return { hasReply: scattered <= REPLIES, id: `email-${index}` };
});

/** Which of `count` equal cells a position along an edge falls in. */
const cellAt = (offset: number, length: number, count: number) =>
  Math.min(count - 1, Math.max(0, Math.floor((offset / length) * count)));

/** Replied envelopes open and raise their letter when the outreach is lit. */
const Envelope = ({
  hasReply,
  isLit,
  isPointed,
}: {
  hasReply: boolean;
  isLit: boolean;
  isPointed: boolean;
}) => (
  <svg
    aria-hidden="true"
    className={cn(
      "w-full overflow-visible transition-[opacity,translate] duration-base delay-(--delay) motion-reduce:delay-0",
      isLit && !(hasReply || isPointed) && "opacity-40",
      isLit && hasReply && "-translate-y-0.5",
      isPointed && "-translate-y-1 delay-0"
    )}
    viewBox="0 0 20 14"
  >
    {hasReply ? (
      <g
        className={cn(
          "transition-[translate,opacity] duration-base delay-(--delay) motion-reduce:delay-0",
          isLit ? "-translate-y-1" : "opacity-0"
        )}
      >
        <rect
          className="fill-muted-foreground"
          height="9"
          rx="1"
          width="14"
          x="3"
          y="0"
        />
        <path className="stroke-background" d="M5.5 2.5h9" />
      </g>
    ) : null}
    <rect
      className={cn(
        hasReply ? "fill-foreground" : "fill-fill-2 stroke-foreground/25",
        isPointed && !hasReply && "stroke-foreground"
      )}
      height="13"
      rx="1.5"
      width="19"
      x=".5"
      y=".5"
    />
    <path
      className={cn(
        "fill-none",
        hasReply ? "stroke-background" : "stroke-foreground/25",
        isPointed && !hasReply && "stroke-foreground"
      )}
      d="M1.5 2 10 8l8.5-6"
      strokeWidth={hasReply ? 1.5 : 1}
    />
  </svg>
);

const PICK_AREA =
  "absolute inset-0 z-10 cursor-pointer outline-ring -outline-offset-2 focus-visible:outline-2";

const Compute = ({ isLit }: { isLit: boolean }) => (
  <>
    <p className="text-muted-foreground text-xs">
      {isLit ? (
        <span className="text-foreground tabular-nums">
          {SAVED_UNITS}
          <span className="max-lg:hidden"> of {COMPUTE_UNITS}</span> off
        </span>
      ) : (
        "Compute"
      )}
    </p>
    <div className="mt-4 grid flex-1 grid-cols-2 gap-1 lg:gap-1.5">
      {units.map((unit, index) => (
        <span
          className={cn(
            "relative rounded-xs border transition-[border-color,opacity] duration-base",
            unit.isRunning
              ? "border-transparent bg-foreground"
              : "border-foreground/20 border-dashed",
            isLit && !unit.isRunning && "border-foreground/50"
          )}
          key={unit.id}
        >
          {unit.isRunning ? null : (
            <span
              className={cn(
                "absolute top-1/2 left-1/2 h-px w-2/5 origin-center -translate-x-1/2 bg-foreground transition-[scale] duration-base delay-(--delay) motion-reduce:delay-0",
                isLit ? "scale-x-100" : "scale-x-0"
              )}
              style={
                {
                  "--delay": `${isLit ? index * UNIT_STAGGER_MS : 0}ms`,
                } as React.CSSProperties
              }
            />
          )}
        </span>
      ))}
    </div>
  </>
);

/** What the outreach system runs on, and what comes back from it. */
export const GorjianScene = () => {
  const { active, pickProps } = useScenePick<"compute" | "outreach">();
  const [pointed, setPointed] = useState<number | null>(null);
  const isComputeLit = active === "compute";
  const isOutreachLit = active === "outreach";
  const email = pointed === null ? null : emails[pointed];
  const outreachProps = pickProps("outreach");

  const pointAt = (event: PointerEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const column = cellAt(
      event.clientX - bounds.left,
      bounds.width,
      EMAILS_PER_ROW
    );
    const row = cellAt(
      event.clientY - bounds.top,
      bounds.height,
      EMAILS / EMAILS_PER_ROW
    );
    setPointed(row * EMAILS_PER_ROW + column);
  };

  const repliedLabel = isOutreachLit ? `${REPLIES} replied` : "Replied";
  const emailLabel = email
    ? `#${(pointed ?? 0) + 1} ${email.hasReply ? "replied" : "no reply"}`
    : repliedLabel;

  return (
    <figure className="dark relative isolate flex h-64 flex-col overflow-hidden rounded-t-2xl bg-sunken text-foreground sm:h-88">
      <div className="grid min-h-0 flex-1 grid-cols-[5.5rem_minmax(0,1fr)] lg:grid-cols-[10rem_minmax(0,1fr)]">
        <div className="relative flex flex-col p-5 lg:p-7">
          <Compute isLit={isComputeLit} />
          <button
            {...pickProps("compute")}
            aria-label={`Show the ${SAVED_UNITS} of ${COMPUTE_UNITS} compute units no longer needed`}
            className={PICK_AREA}
            type="button"
          />
        </div>
        <div className="flex flex-col border-l p-5 lg:p-7">
          <p className="flex justify-between text-muted-foreground text-xs">
            Every 100 emails
            <span
              className={cn(
                "flex items-center gap-1.5 tabular-nums",
                isOutreachLit && "text-foreground"
              )}
            >
              <span
                className={cn(
                  "size-2 rounded-xs border border-foreground",
                  (!email || email.hasReply) && "bg-foreground"
                )}
              />
              {emailLabel}
            </span>
          </p>
          <div className="relative mt-4 grid flex-1 grid-cols-10 content-between gap-x-1.5 max-md:sm:gap-x-5 lg:gap-x-4">
            {emails.map(({ hasReply, id }, index) => (
              <span
                className="block"
                key={id}
                style={
                  {
                    "--delay": `${isOutreachLit ? Math.floor(index / EMAILS_PER_ROW) * ROW_STAGGER_MS : 0}ms`,
                  } as React.CSSProperties
                }
              >
                <Envelope
                  hasReply={hasReply}
                  isLit={isOutreachLit}
                  isPointed={index === pointed}
                />
              </span>
            ))}
            <button
              {...outreachProps}
              aria-label={`Show the ${REPLIES} of ${EMAILS} emails that got a reply`}
              className={PICK_AREA}
              type="button"
              onPointerLeave={() => {
                outreachProps.onPointerLeave();
                setPointed(null);
              }}
              onPointerMove={(event) => {
                if (event.pointerType === "mouse") {
                  pointAt(event);
                }
              }}
            />
          </div>
        </div>
      </div>
      <figcaption className="flex justify-between gap-4 border-t px-5 py-3.5 text-muted-foreground text-xs lg:grid lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-0 lg:px-0">
        <span
          className={cn(
            "transition-colors duration-base lg:pl-7",
            isComputeLit && "text-foreground"
          )}
        >
          <span className="font-medium text-foreground">~85%</span> less compute
        </span>
        <span
          className={cn(
            "transition-colors duration-base lg:pl-7",
            isOutreachLit && "text-foreground"
          )}
        >
          <span className="font-medium text-foreground">30%+</span> response
          rate
        </span>
      </figcaption>
    </figure>
  );
};
