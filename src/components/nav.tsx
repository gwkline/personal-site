import SiGithub from "@icons-pack/react-simple-icons/icons/SiGithub.mjs";
import SiX from "@icons-pack/react-simple-icons/icons/SiX.mjs";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  MailIcon,
  Menu,
  Moon,
  Sun,
} from "lucide-react";
import { useEffect, useState } from "react";

import { HOME_EXPERIMENTS } from "@/components/home/experiments";
import { POSTS_NAV_THRESHOLD } from "@/components/post-index";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { containerVariants } from "@/components/ui/container";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { NAV_COPY, SITE_META } from "@/content/copy";
import { getPosts } from "@/lib/posts";
import { getProjects } from "@/lib/projects";
import { cn } from "@/lib/utils";

const NAV_PREVIEW_ITEM_LIMIT = 3;
type NavSubitem =
  | {
      description: string;
      params: { slug: string };
      title: string;
      to: "/posts/$slug" | "/work/$slug";
    }
  | {
      description: string;
      title: string;
      to: "/75-hard" | "/depths" | "/storybook" | "/wallpaper-lab";
    }
  | {
      description: string;
      href: string;
      title: string;
    }
  | {
      description: string;
      hash: "background" | "toolkit" | "working-style";
      title: string;
      to: "/about";
    };
const workSubitems: NavSubitem[] = getProjects()
  .slice(0, NAV_PREVIEW_ITEM_LIMIT)
  .map((project) => ({
    description: `${project.role} · ${project.period}`,
    params: { slug: project.slug },
    title: project.title,
    to: "/work/$slug",
  }));
const postSubitems: NavSubitem[] = getPosts()
  .slice(0, NAV_PREVIEW_ITEM_LIMIT)
  .map((post) => ({
    description: `${post.date} · ${post.readingTime}`,
    params: { slug: post.slug },
    title: post.title,
    to: "/posts/$slug",
  }));
const aboutSubitems: NavSubitem[] = NAV_COPY.aboutSubitems
  .map((item) => ({
    description: item.description,
    hash: item.hash,
    title: item.title,
    to: "/about" as const,
  }))
  .slice(0, NAV_PREVIEW_ITEM_LIMIT);
const playgroundSubitems: NavSubitem[] = HOME_EXPERIMENTS.map((item) =>
  item.href === undefined
    ? {
        description: item.navDescription,
        title: item.title,
        to: item.to,
      }
    : {
        description: item.navDescription,
        href: item.href,
        title: item.title,
      }
).slice(0, NAV_PREVIEW_ITEM_LIMIT);
const allNavItems = [
  {
    allLabel: NAV_COPY.items.work.allLabel,
    path: "/work",
    subitems: workSubitems,
    title: NAV_COPY.items.work.title,
  },
  {
    allLabel: NAV_COPY.items.posts.allLabel,
    path: "/posts",
    subitems: postSubitems,
    title: NAV_COPY.items.posts.title,
  },
  {
    allLabel: NAV_COPY.items.about.allLabel,
    path: "/about",
    subitems: aboutSubitems,
    title: NAV_COPY.items.about.title,
  },
  {
    allLabel: NAV_COPY.items.playground.allLabel,
    path: "/playground",
    subitems: playgroundSubitems,
    title: NAV_COPY.items.playground.title,
  },
] as const;
type NavItem = (typeof allNavItems)[number];
// Writing sits on Home until there is enough of it to fill an index.
const navItems = allNavItems.filter(
  (item) => item.path !== "/posts" || getPosts().length >= POSTS_NAV_THRESHOLD
);
const SUBITEM_CLASS =
  "block rounded-md px-3 py-2 transition-colors hover:bg-fill-1 focus-visible:bg-fill-1 focus-visible:outline-none";

const NavSubitemLink = ({ item }: { item: NavSubitem }) =>
  "href" in item ? (
    <a
      className={SUBITEM_CLASS}
      href={item.href}
      rel="noopener noreferrer"
      target="_blank"
    >
      <span className="block truncate font-medium text-sm">{item.title}</span>
      <span className="mt-0.5 block text-muted-foreground text-xs leading-snug">
        {item.description}
      </span>
    </a>
  ) : (
    <Link
      className={SUBITEM_CLASS}
      hash={"hash" in item ? item.hash : undefined}
      params={"params" in item ? item.params : undefined}
      to={item.to}
    >
      <span className="block truncate font-medium text-sm">{item.title}</span>
      <span className="mt-0.5 block text-muted-foreground text-xs leading-snug">
        {item.description}
      </span>
    </Link>
  );
const NavHoverCard = ({ item }: { item: NavItem }) => (
  <>
    <div className="p-1.5">
      {item.subitems.map((subitem) => (
        <NavSubitemLink item={subitem} key={subitem.title} />
      ))}
    </div>
    <Link
      className="flex items-center justify-between border-t px-4.5 py-3 text-muted-foreground text-xs transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
      to={item.path}
    >
      {item.allLabel}
      <ArrowRight className="size-3.5" />
    </Link>
  </>
);
const DesktopNav = ({ isActive }: { isActive: (path: string) => boolean }) => (
  <HoverCard<NavItem>>
    {({ payload }) => (
      <>
        <ul className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <li key={item.path}>
                <HoverCardTrigger
                  payload={item}
                  render={
                    <Link
                      className={cn(
                        "rounded-md px-3 py-2 text-sm transition-colors",
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                      to={item.path}
                    />
                  }
                >
                  {item.title}
                </HoverCardTrigger>
              </li>
            );
          })}
        </ul>
        <HoverCardContent
          align="start"
          className="w-72 overflow-hidden p-0"
          sideOffset={10}
        >
          {payload ? <NavHoverCard item={payload} /> : null}
        </HoverCardContent>
      </>
    )}
  </HoverCard>
);
const contactLinks = [
  {
    href: SITE_META.links.github,
    icon: SiGithub,
    title: "GitHub",
  },
  {
    href: SITE_META.links.x,
    icon: SiX,
    title: "X",
  },
  {
    href: SITE_META.links.linkedin,
    icon: BriefcaseBusiness,
    title: "LinkedIn",
  },
  {
    href: SITE_META.links.email,
    icon: MailIcon,
    title: "Email",
  },
];
const useReadingProgress = (enabled: boolean) => {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!enabled) {
      return;
    }
    const scrollContainer = document.querySelector<HTMLElement>(
      "#app-scroll-container"
    );
    if (!scrollContainer) {
      return;
    }
    const updateProgress = () => {
      const scrollable =
        scrollContainer.scrollHeight - scrollContainer.clientHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      setProgress((scrollContainer.scrollTop / scrollable) * 100);
    };
    updateProgress();
    scrollContainer.addEventListener("scroll", updateProgress, {
      passive: true,
    });
    return () => scrollContainer.removeEventListener("scroll", updateProgress);
  }, [enabled]);
  return enabled ? progress : 0;
};
const MobileNav = ({ isActive }: { isActive: (path: string) => boolean }) => {
  const [open, setOpen] = useState(false);
  return (
    <Sheet onOpenChange={setOpen} open={open}>
      <SheetTrigger
        render={
          <Button
            className="after:absolute after:-inset-2 after:content-[''] md:hidden"
            size="icon-sm"
            variant="ghost"
          />
        }
      >
        <Menu className="size-5" />
        <span className="sr-only">{NAV_COPY.openMenuLabel}</span>
      </SheetTrigger>
      <SheetContent className="w-80 border-l bg-background" side="right">
        <SheetHeader className="border-b pb-4">
          <SheetTitle className="font-medium text-sm">
            {NAV_COPY.menuTitle}
          </SheetTitle>
        </SheetHeader>

        <nav className="flex flex-col gap-1 p-4">
          {navItems.map((item) => (
            <SheetClose
              key={item.path}
              nativeButton={false}
              render={
                <Link
                  className={cn(
                    "rounded-md px-3 py-2.5 text-base transition-colors",
                    isActive(item.path)
                      ? "bg-fill-2 text-foreground"
                      : "text-muted-foreground hover:bg-fill-1 hover:text-foreground"
                  )}
                  to={item.path}
                />
              }
            >
              {item.title}
            </SheetClose>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
};
const ContactPopover = () => (
  <Popover>
    <PopoverTrigger render={<Button size="sm" variant="outline" />}>
      {NAV_COPY.contactLabel}
    </PopoverTrigger>
    <PopoverContent align="end" className="w-44 gap-0 p-1.5" sideOffset={8}>
      {contactLinks.map((link) => (
        <a
          className="flex items-center gap-3 rounded-md px-3 py-2 text-muted-foreground text-sm transition-colors hover:bg-fill-1 hover:text-foreground focus-visible:bg-fill-1 focus-visible:text-foreground focus-visible:outline-none"
          href={link.href}
          key={link.title}
          rel="noopener noreferrer"
          target="_blank"
        >
          <link.icon className="size-4" />
          {link.title}
        </a>
      ))}
    </PopoverContent>
  </Popover>
);
export const Navbar = () => {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const isWritingPage =
    currentPath.startsWith("/posts/") && currentPath !== "/posts/";
  const { resolvedTheme, setTheme } = useTheme();
  const readingProgress = useReadingProgress(isWritingPage);
  const isActive = (path: string) => {
    if (path === "/") {
      return currentPath === "/";
    }
    return currentPath.startsWith(path);
  };
  return (
    <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-xl supports-backdrop-filter:bg-background/80">
      <nav
        className={cn(
          containerVariants({ padding: "gutter" }),
          "flex h-16 items-center justify-between"
        )}
      >
        <div className="flex items-center gap-4 md:gap-6">
          <Link className="flex items-center gap-2.5" to="/">
            <img alt="" height="auto" src="/logo.png" width={20} />
            <span className="whitespace-nowrap font-medium text-sm">
              {SITE_META.author}
            </span>
          </Link>

          <DesktopNav isActive={isActive} />
        </div>

        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  className="after:absolute after:-inset-2 after:content-['']"
                  onClick={() =>
                    setTheme(resolvedTheme === "light" ? "dark" : "light")
                  }
                  size="icon-sm"
                  variant="ghost"
                />
              }
            >
              {resolvedTheme === "light" ? <Moon /> : <Sun />}
              <span className="sr-only">{NAV_COPY.themeLabels.toggle}</span>
            </TooltipTrigger>
            <TooltipContent>
              {resolvedTheme === "light"
                ? NAV_COPY.themeLabels.dark
                : NAV_COPY.themeLabels.light}
            </TooltipContent>
          </Tooltip>

          <ContactPopover />

          <MobileNav isActive={isActive} />
        </div>
      </nav>
      <div className="relative h-px w-full bg-border">
        {isWritingPage ? (
          <div
            className="absolute inset-y-0 left-0 bg-primary transition-[width] duration-instant ease-out"
            style={{ width: `${readingProgress}%` }}
          />
        ) : null}
      </div>
    </header>
  );
};
