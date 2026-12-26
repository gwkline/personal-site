import { useEffect, useRef, useState } from "react";

import { STORYBOOK_COPY } from "@/content/copy";
import { cn } from "@/lib/utils";

export interface TocGroup {
  items: { id: string; title: string }[];
  label: string;
}

// Chapters rest up to 128px from the top when scrolled to; the reading line
// sits below that or the active entry lags one chapter behind.
const READING_LINE = 140;

const useActiveSection = (ids: readonly string[]) => {
  const [active, setActive] = useState(ids[0] ?? "");
  useEffect(() => {
    const container = document.querySelector("#app-scroll-container");
    if (!container) {
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      let current = ids[0] ?? "";
      for (const id of ids) {
        const element = document.querySelector(`#${id}`);
        if (element && element.getBoundingClientRect().top <= READING_LINE) {
          current = id;
        }
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) {
        raf = requestAnimationFrame(update);
      }
    };
    container.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      container.removeEventListener("scroll", onScroll);
      if (raf) {
        cancelAnimationFrame(raf);
      }
    };
  }, [ids]);
  return active;
};

/** Sticky chapter nav: a chip rail on small screens, a sidebar on large. */
export const StoryToc = ({
  groups,
  ids,
}: {
  groups: readonly TocGroup[];
  ids: readonly string[];
}) => {
  const active = useActiveSection(ids);
  const railRef = useRef<HTMLElement>(null);
  const [marker, setMarker] = useState({ height: 0, top: 0 });

  useEffect(() => {
    const rail = railRef.current;
    const link = rail?.querySelector<HTMLElement>(`[href="#${active}"]`);
    if (!(rail && link)) {
      return;
    }
    setMarker({ height: link.offsetHeight, top: link.offsetTop });
    rail.scrollTo({
      behavior: "smooth",
      left: link.offsetLeft - rail.clientWidth / 2 + link.offsetWidth / 2,
    });
  }, [active]);

  return (
    <nav
      aria-label={STORYBOOK_COPY.navLabel}
      className="sticky top-16 z-20 -mx-4 flex gap-1 overflow-x-auto bg-background/85 px-4 py-3 backdrop-blur-xl [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:top-24 lg:mx-0 lg:block lg:max-h-[calc(100svh-7rem)] lg:space-y-6 lg:self-start lg:overflow-y-auto lg:bg-transparent lg:p-0 lg:backdrop-blur-none [&::-webkit-scrollbar]:hidden"
      ref={railRef}
    >
      <span
        aria-hidden="true"
        className="absolute left-0 hidden w-0.5 rounded-full bg-primary transition-[top,height] duration-base ease-snap lg:block"
        style={marker}
      />
      {groups.map((group) => (
        <div className="contents lg:block" key={group.label}>
          <p className="mb-2 hidden pl-3 text-muted-foreground text-xs lg:block">
            {group.label}
          </p>
          {group.items.map((item) => (
            <a
              aria-current={active === item.id ? "location" : undefined}
              className={cn(
                "block shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-[color,background-color,translate] duration-base",
                active === item.id
                  ? "bg-fill-2 text-foreground lg:bg-transparent lg:translate-x-1"
                  : "text-muted-foreground hover:text-foreground"
              )}
              href={`#${item.id}`}
              key={item.id}
            >
              {item.title}
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
};
