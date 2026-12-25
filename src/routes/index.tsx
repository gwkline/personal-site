import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { PostRow } from "@/components/content-preview";
import { ChapterHeader } from "@/components/home/chapter-header";
import { ExperimentLink } from "@/components/home/experiment-link";
import { ExperimentPreview } from "@/components/home/experiment-previews";
import { HOME_EXPERIMENTS } from "@/components/home/experiments";
import { Guestbook } from "@/components/home/guestbook";
import { Hero } from "@/components/home/hero";
import { useGitHubSnapshot } from "@/components/home/use-github-snapshot";
import { POSTS_NAV_THRESHOLD } from "@/components/post-index";
import { Button } from "@/components/ui/button";
import { Dither } from "@/components/ui/dither";
import { getProjectTone } from "@/components/work/project-tones";
import { getPosts } from "@/lib/posts";
import type { Post } from "@/lib/posts";
import { getProjects } from "@/lib/projects";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

const routeApi = getRouteApi("/");
const GITHUB_USERNAME = "gwkline";

/** What each highlighted project was, in one line. */
const CHAPTERS: Record<string, { outcome: string; threads?: string[] }> = {
  "gorjian-platform": {
    outcome: "Outreach that gets replies, on 85% less compute.",
  },
  "govdash-capture-cloud": {
    outcome: "The harness, API, and pipeline GovDash runs on.",
    threads: ["Agent harness", "Public API", "CI/CD", "Performance"],
  },
  "whop-backend": {
    outcome: "Backend scale for over 1M monthly users, 70% faster at the core.",
  },
};

const SectionLink = ({
  children,
  to,
}: {
  children: React.ReactNode;
  to: "/playground" | "/work";
}) => (
  <Button
    className="-mr-3"
    nativeButton={false}
    render={<Link to={to} />}
    size="sm"
    variant="ghost"
  >
    {children}
    <ArrowRight />
  </Button>
);

const WORK_ROW =
  "group/work relative isolate -mx-4 grid gap-x-8 gap-y-2 px-4 sm:-mx-6 sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:items-baseline sm:px-6";

const WorkRow = ({
  isLead,
  project,
}: {
  isLead: boolean;
  project: Project;
}) => {
  const chapter = CHAPTERS[project.slug];
  return (
    <li className={getProjectTone(project.slug)}>
      <Link
        className={cn(
          WORK_ROW,
          isLead
            ? "py-10 [--dither-gain:0.75] hover:[--dither-gain:1.15] focus-visible:[--dither-gain:1.15] sm:py-16"
            : "border-t py-6 [--dither-gain:0] hover:[--dither-gain:0.8] focus-visible:[--dither-gain:0.8] sm:py-7"
        )}
        params={{ slug: project.slug }}
        to="/work/$slug"
      >
        <Dither
          block={isLead ? 4 : 3}
          className={cn("bg-(--tone)", isLead && "max-sm:opacity-25")}
          from="100% 50%"
          reach={isLead ? 0.9 : 0.6}
          shape="radial"
          strength={isLead ? "bold" : "default"}
        />
        <p className="font-mono text-micro uppercase">
          <span className="flex items-center gap-2.5 text-foreground">
            <span
              aria-hidden="true"
              className="size-2 rounded-xs bg-(--tone)"
            />
            {project.title.replace(" Engineering", "")}
          </span>
          <span className="mt-1 block pl-4.5 text-muted-foreground">
            {project.period}
          </span>
        </p>
        <div>
          <h3
            className={cn(
              "text-balance font-heading font-semibold transition-colors duration-base group-hover/work:text-(--tone-ink)",
              isLead
                ? "max-w-3xl text-3xl sm:text-5xl lg:text-6xl"
                : "max-w-2xl text-muted-foreground text-xl sm:text-2xl"
            )}
          >
            {chapter?.outcome ?? project.summary}
          </h3>
          {isLead && chapter?.threads ? (
            <p className="mt-5 font-mono text-micro text-muted-foreground uppercase">
              {chapter.threads.join(" / ")}
            </p>
          ) : null}
        </div>
        <ArrowRight
          aria-hidden="true"
          className="hidden size-5 text-muted-foreground transition-[color,translate] duration-base group-hover/work:translate-x-1 group-hover/work:text-(--tone-ink) sm:block"
        />
      </Link>
    </li>
  );
};

const FeaturedWork = ({ projects }: { projects: Project[] }) =>
  projects.length > 0 ? (
    <section className="space-y-2 sm:space-y-4">
      <ChapterHeader
        action={<SectionLink to="/work">All work</SectionLink>}
        title="Work"
      />
      <ul>
        {projects.map((project, index) => (
          <WorkRow isLead={index === 0} key={project.slug} project={project} />
        ))}
      </ul>
    </section>
  ) : null;

/** An uneven four-up: wide and narrow trade sides from one row to the next. */
const EXPERIMENT_CELLS = [
  "lg:col-span-7",
  "lg:col-span-5 lg:mt-32",
  "lg:col-span-5 lg:-mt-8",
  "lg:col-span-7 lg:mt-16",
] as const;

const Experiments = () => (
  <section className="space-y-6 sm:space-y-8">
    <ChapterHeader
      action={<SectionLink to="/playground">Playground</SectionLink>}
      title="Experiments"
    />
    <ul className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
      {HOME_EXPERIMENTS.map((item, index) => (
        <li
          className={EXPERIMENT_CELLS[index % EXPERIMENT_CELLS.length]}
          key={item.title}
        >
          <ExperimentLink className="group/item block" item={item}>
            <ExperimentPreview
              className={index === 0 ? "aspect-[16/10]" : "aspect-[16/11]"}
              graphic={item.graphic}
            />
            <span className="-mt-2 flex items-baseline justify-between gap-4">
              <span className="font-heading font-semibold text-2xl sm:text-3xl">
                {item.title}
              </span>
              {item.href === undefined ? (
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-[color,translate] duration-base group-hover/item:translate-x-1 group-hover/item:text-foreground" />
              ) : (
                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-[color,translate] duration-base group-hover/item:translate-x-1 group-hover/item:-translate-y-1 group-hover/item:text-foreground" />
              )}
            </span>
            <span className="mt-1 block font-mono text-micro text-muted-foreground uppercase">
              {item.navDescription}
            </span>
          </ExperimentLink>
        </li>
      ))}
    </ul>
  </section>
);

/** Writing and the guestbook, as one line each until there is more to show. */
const Closing = ({ posts }: { posts: Post[] }) => (
  <footer className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4 border-t pt-6">
    {posts.length > 0 ? (
      <section className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
        <h2 className="font-mono text-micro text-muted-foreground uppercase">
          Writing
        </h2>
        <ul className="flex flex-wrap gap-x-6">
          {posts.map((post) => (
            <li key={post.slug}>
              <PostRow post={post} />
            </li>
          ))}
        </ul>
      </section>
    ) : null}
    <section className="contents" id="guestbook">
      <h2 className="sr-only">Guestbook</h2>
      <Guestbook />
    </section>
  </footer>
);

const HomePage = () => {
  const { posts, projects } = routeApi.useLoaderData();
  const homePosts = posts.length < POSTS_NAV_THRESHOLD ? posts : [];
  const featuredProjects = projects.filter((p) => p.highlighted).slice(0, 3);
  const snapshot = useGitHubSnapshot();
  return (
    <div className="space-y-20 pb-4 sm:space-y-32">
      <Hero snapshot={snapshot} username={GITHUB_USERNAME} />
      <FeaturedWork projects={featuredProjects} />
      <Experiments />
      <Closing posts={homePosts} />
    </div>
  );
};
export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "Gavin Kline" },
      {
        content:
          "Head of Engineering at GovDash. I architect AI agent systems, lead the team shipping them, and still write code every day.",
        name: "description",
      },
      {
        content: "Gavin Kline",
        property: "og:title",
      },
      {
        content:
          "Head of Engineering at GovDash. Selected systems, interactive experiments, and field notes.",
        property: "og:description",
      },
      { content: "website", property: "og:type" },
    ],
  }),
  loader: () => ({ posts: getPosts(), projects: getProjects() }),
});
