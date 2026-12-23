import { useSyncExternalStore } from "react";

const SECOND = 1000;
const NIGHT_ENDS = 6;
const WORK_STARTS = 9;
const WORK_ENDS = 18;
const NIGHT_STARTS = 23;

const TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/New_York",
});
const PARTS_FORMAT = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  hourCycle: "h23",
  minute: "numeric",
  second: "numeric",
  timeZone: "America/New_York",
});

const subscribe = (onTick: () => void) => {
  const timer = setInterval(onTick, SECOND);
  return () => clearInterval(timer);
};
const currentSecond = () => Math.floor(Date.now() / SECOND);
const serverSecond = () => null;

const moodAt = (hour: number) => {
  if (hour >= NIGHT_STARTS || hour < NIGHT_ENDS) {
    return "asleep, or one more commit";
  }
  if (hour < WORK_STARTS) {
    return "getting going";
  }
  return hour < WORK_ENDS ? "probably at my desk" : "side project hours";
};

const Hand = ({
  angle,
  className,
  length,
}: {
  angle: number;
  className: string;
  length: number;
}) => (
  <line
    className={className}
    strokeLinecap="round"
    transform={`rotate(${angle})`}
    y1="3"
    y2={-length}
  />
);

/** The time where Gavin is, on the wall above the bench. */
export const NycClock = () => {
  const second = useSyncExternalStore(subscribe, currentSecond, serverSecond);
  const now = second === null ? null : new Date(second * SECOND);
  const parts = now
    ? Object.fromEntries(
        PARTS_FORMAT.formatToParts(now).map(({ type, value }) => [
          type,
          Number(value),
        ])
      )
    : null;
  const hour = parts?.hour ?? 0;
  const minute = parts?.minute ?? 0;

  return (
    <div className="flex items-center gap-3 text-sm">
      <svg
        aria-hidden="true"
        className="size-12 shrink-0"
        viewBox="-24 -24 48 48"
      >
        <circle
          className="fill-raised stroke-foreground/70"
          r="22"
          strokeWidth="2"
        />
        <path
          className="stroke-foreground/50"
          d="M0-18V-15M18 0H15M0 18V15M-18 0H-15"
          strokeWidth="1.5"
        />
        {parts ? (
          <g className="stroke-foreground" strokeWidth="2">
            <Hand
              angle={((hour % 12) + minute / 60) * 30}
              className=""
              length={9}
            />
            <Hand angle={minute * 6} className="" length={14} />
            <Hand
              angle={(parts.second ?? 0) * 6}
              className="stroke-1 stroke-primary"
              length={16}
            />
          </g>
        ) : null}
        <circle className="fill-primary" r="1.75" />
      </svg>
      <p>
        <time
          className="block font-medium tabular-nums"
          dateTime={now?.toISOString()}
        >
          {now ? TIME_FORMAT.format(now) : "–:–"} in New York
        </time>
        <span className="block text-muted-foreground">
          {parts ? moodAt(hour) : "\u00A0"}
        </span>
      </p>
    </div>
  );
};
