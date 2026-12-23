import { Link } from "@tanstack/react-router";
import { useRef } from "react";
import type { PointerEvent } from "react";

import { cn } from "@/lib/utils";

const DRAG_THRESHOLD = 5;
/** Degrees of swing per pixel the hand moves in one event. */
const SWING = 0.9;
const MAX_SWING = 14;

const Stick = () => (
  <svg aria-hidden="true" className="h-full w-auto" viewBox="0 0 64 220">
    <path className="fill-foreground/80" d="M29 82H35V220H29Z" />
    <path className="fill-primary" d="M28 104H36V132H28ZM28 206H36V220H28Z" />
    <path
      className="fill-none stroke-foreground/45"
      d="M10 14 32 34 54 14M8 28 32 50 56 28M12 44 32 64 52 44M20 8 48 40 34 72M44 8 16 40 30 72"
      strokeWidth="1.5"
    />
    <path
      className="fill-none stroke-primary"
      d="M29 84C28 62 6 52 5 18Q5 5 32 4Q59 5 59 18C58 52 36 62 35 84Z"
      strokeLinejoin="round"
      strokeWidth="5"
    />
  </svg>
);

const Print = () => (
  <span className="block size-full border-4 border-foreground/80 bg-raised p-1.5 shadow-raised">
    <svg
      aria-hidden="true"
      className="dark size-full bg-sunken"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 90 110"
    >
      <circle className="fill-warning" cx="60" cy="30" r="13" />
      <path className="fill-chart-5/60" d="M0 52Q22 34 45 50T90 44V110H0Z" />
      <path className="fill-info/70" d="M0 68Q24 50 48 68T90 62V110H0Z" />
      <path className="fill-info" d="M0 86Q26 70 50 86T90 80V110H0Z" />
      <text className="fill-foreground font-medium text-nano" x="6" y="14">
        Wallpaper Lab
      </text>
    </svg>
  </span>
);

const Bib = () => (
  <span className="relative grid size-full content-between rounded-sm bg-foreground px-3 pt-2 pb-2.5 text-background shadow-raised lg:pt-2.5">
    <span className="flex justify-center lg:justify-between">
      <span className="hidden size-1.5 rounded-full bg-background/40 lg:block" />
      <span className="whitespace-nowrap font-medium text-nano">
        NYC Marathon
      </span>
      <span className="hidden size-1.5 rounded-full bg-background/40 lg:block" />
    </span>
    <span className="text-center font-heading font-semibold text-4xl leading-none lg:text-5xl tabular-nums">
      75
    </span>
    <span className="-mx-3 -mb-2.5 rounded-b-sm bg-primary py-0.5 text-center font-medium text-micro text-primary-foreground">
      75 Hard
    </span>
  </span>
);

const Cartridge = () => (
  <svg
    aria-hidden="true"
    className="size-full"
    shapeRendering="crispEdges"
    viewBox="0 0 88 104"
  >
    <path className="fill-muted-foreground" d="M4 0H84V8H88V104H0V8H4Z" />
    <path
      className="fill-foreground/25"
      d="M8 4H80V6H8ZM8 9H80V11H8ZM8 14H80V16H8Z"
    />
    <g className="dark">
      <path className="fill-sunken" d="M8 22H80V96H8Z" />
      <path
        className="fill-foreground/20"
        d="M28 80V48H32V44H36V40H52V44H56V48H60V80Z"
      />
      <path
        className="fill-warning/50 transition-[fill] duration-base group-hover/object:fill-warning group-focus-visible/object:fill-warning"
        d="M32 80V50H36V46H52V50H56V80Z"
      />
      <path
        className="fill-foreground transition-[translate] duration-slow group-hover/object:-translate-y-1.5 group-focus-visible/object:-translate-y-1.5"
        d="M42 66H46V69H48V76H46V80H42V76H40V69H42Z"
      />
      <path
        className="fill-warning transition-opacity duration-fast group-hover/object:opacity-60"
        d="M18 50H22V58H18ZM66 50H70V58H66Z"
      />
      <text
        className="fill-foreground font-mono font-semibold text-micro"
        textAnchor="middle"
        x="44"
        y="35"
      >
        DEPTHS
      </text>
    </g>
  </svg>
);

const Note = () => (
  <span className="block size-full rounded-xs bg-warning px-2 pt-2 lg:px-2.5 lg:pt-3 text-left text-warning-foreground shadow-raised">
    <span className="block whitespace-nowrap font-semibold text-micro lg:text-xs">
      make it faster:
    </span>
    <span className="mt-1.5 grid gap-1 whitespace-nowrap font-mono text-nano lg:text-micro">
      <span>☑ ts-pattern</span>
      <span>□ TypeScript</span>
      <span>□ Prisma</span>
    </span>
  </span>
);

const OBJECTS = [
  {
    Art: Stick,
    className: "h-40 w-11 lg:h-58 lg:w-17 -rotate-3 origin-bottom",
    isPaper: false,
    label: "About me: Syracuse lacrosse",
    story: "Three years of Division I lacrosse at Syracuse.",
    to: "/about",
  },
  {
    Art: Print,
    className: "h-28 w-21 lg:h-40 lg:w-32 -ml-1 lg:ml-0",
    isPaper: false,
    label: "Wallpaper Lab",
    story: "Wallpaper Lab: shaders I bend until they belong on a desktop.",
    to: "/wallpaper-lab",
  },
  {
    Art: Bib,
    className: "z-10 h-20 w-24 lg:h-28 lg:w-34 -ml-5 rotate-3 mb-0.5",
    isPaper: true,
    label: "75 Hard and the NYC Marathon",
    story: "75 Hard, my training log for the New York City Marathon.",
    to: "/75-hard",
  },
  {
    Art: Cartridge,
    className: "h-20 w-17 lg:h-29 lg:w-25 -ml-1 lg:ml-1",
    isPaper: false,
    label: "Depths, a game",
    story: "Depths, a dungeon crawler I wrote. Pick a door.",
    to: "/depths",
  },
  {
    Art: Note,
    className: "z-10 h-21 w-22 lg:h-27 lg:w-27 -ml-3 mb-6 lg:mb-9 rotate-6",
    href: "https://github.com/gvergnaud/ts-pattern/releases/tag/v5.9.1",
    isPaper: true,
    label: "ts-pattern 5.9.1 release notes, on GitHub",
    story:
      "My faster type checking shipped in ts-pattern 5.9.1. TypeScript and Prisma are still proposals.",
  },
] as const;

type Item = (typeof OBJECTS)[number];

/** Lets a mouse lift a link off the bench; it swings back when let go. */
const useLift = () => {
  const start = useRef<{ moved: boolean; x: number; y: number } | null>(null);
  const wasMoved = useRef(false);
  const drop = (event: PointerEvent<HTMLElement>) => {
    wasMoved.current = start.current?.moved ?? false;
    start.current = null;
    event.currentTarget.style.translate = "";
    event.currentTarget.style.rotate = "";
    delete event.currentTarget.dataset.held;
  };
  return {
    draggable: false,
    onClickCapture: (event: React.MouseEvent) => {
      if (wasMoved.current) {
        event.preventDefault();
        event.stopPropagation();
        wasMoved.current = false;
      }
    },
    // Keeps a drag from selecting text, which also skips the native focus.
    onMouseDown: (event: React.MouseEvent<HTMLElement>) => {
      event.preventDefault();
      event.currentTarget.focus({ preventScroll: true });
    },
    onPointerCancel: drop,
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      wasMoved.current = false;
      // A finger on the bench is usually scrolling past it.
      if (event.pointerType === "mouse" && event.button === 0) {
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = { moved: false, x: event.clientX, y: event.clientY };
      }
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const from = start.current;
      if (!from) {
        return;
      }
      const x = event.clientX - from.x;
      const y = event.clientY - from.y;
      if (!from.moved && Math.hypot(x, y) > DRAG_THRESHOLD) {
        from.moved = true;
        event.currentTarget.dataset.held = "";
      }
      if (from.moved) {
        const swing = Math.max(
          -MAX_SWING,
          Math.min(MAX_SWING, event.movementX * SWING)
        );
        event.currentTarget.style.translate = `${x}px ${y}px`;
        event.currentTarget.style.rotate = `${swing}deg`;
      }
    },
    onPointerUp: drop,
  };
};

const DeskObject = ({
  item,
  onNotice,
}: {
  item: Item;
  onNotice: (story: string | null) => void;
}) => {
  const lift = useLift();
  const props = {
    ...lift,
    "aria-label": item.label,
    className:
      "group/object block size-full cursor-grab select-none outline-ring outline-offset-3 transition-[translate,rotate] duration-slow ease-snap hover:-translate-y-2 focus-visible:-translate-y-2 focus-visible:outline-2 data-held:cursor-grabbing data-held:duration-instant",
    onBlur: () => onNotice(null),
    onFocus: () => onNotice(item.story),
    onPointerEnter: () => onNotice(item.story),
    onPointerLeave: () => onNotice(null),
  };
  // Paper stays paper, and gold stays gold, whatever the room's theme.
  const art = item.isPaper ? (
    <span className="dark block size-full">
      <item.Art />
    </span>
  ) : (
    <item.Art />
  );
  return (
    <li className={cn("shrink-0 has-data-held:z-30", item.className)}>
      {"href" in item ? (
        <a
          {...props}
          href={item.href}
          rel="noopener noreferrer"
          target="_blank"
        >
          {art}
        </a>
      ) : (
        <Link {...props} to={item.to}>
          {art}
        </Link>
      )}
    </li>
  );
};

/** The things on Gavin's bench. Each one is a door to the real thing. */
export const DeskObjects = ({
  onNotice,
}: {
  onNotice: (story: string | null) => void;
}) => (
  <nav aria-label="Things on my bench">
    <ul className="flex items-end">
      {OBJECTS.map((item) => (
        <DeskObject item={item} key={item.label} onNotice={onNotice} />
      ))}
    </ul>
  </nav>
);
