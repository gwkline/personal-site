import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { PostRow } from "@/components/content-preview";
import { ChapterHeader } from "@/components/home/chapter-header";
import { ExperimentPreview } from "@/components/home/experiment-previews";
import { GitHubActivity } from "@/components/home/github-activity";
import { Guestbook } from "@/components/home/guestbook";
import { Hero } from "@/components/home/hero";
import { useGitHubSnapshot } from "@/components/home/use-github-snapshot";
import { POSTS_NAV_THRESHOLD } from "@/components/post-index";
import { Button } from "@/components/ui/button";
import { getProjectTone } from "@/components/work/project-tones";
import { playgroundItems } from "@/lib/playground";
import { getPosts } from "@/lib/posts";
import type { Post } from "@/lib/posts";
import { getProjects } from "@/lib/projects";
import type { Project } from "@/lib/projects";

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

const WorkRow = ({ project }: { project: Project }) => {
  const chapter = CHAPTERS[project.slug];
  return (
    <li className={getProjectTone(project.slug)}>
      <Link
        className="group/work grid gap-x-8 gap-y-2 border-t py-7 sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:items-baseline sm:py-9"
        params={{ slug: project.slug }}
        to="/work/$slug"
      >
        <p className="text-sm">
          <span className="flex items-center gap-2.5 font-medium">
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
          <h3 className="max-w-2xl text-balance font-heading font-semibold text-2xl transition-colors duration-base group-hover/work:text-(--tone-ink) sm:text-3xl lg:text-4xl">
            {chapter?.outcome ?? project.summary}
          </h3>
          {chapter?.threads ? (
            <p className="mt-3 text-muted-foreground">
              {chapter.threads.join(" · ")}
            </p>
          ) : null}
        </div>
        <ArrowRight
          aria-hidden="true"
          className="hidden size-5 text-muted-foreground transition-[color,translate] duration-base group-hover/work:translate-x-1 group-hover/work:text-foreground sm:block"
        />
      </Link>
    </li>
  );
};

const FeaturedWork = ({ projects }: { projects: Project[] }) =>
  projects.length > 0 ? (
    <section className="space-y-6 sm:space-y-10">
      <ChapterHeader
        action={<SectionLink to="/work">All work</SectionLink>}
        title="Work"
      />
      <ul className="border-b">
        {projects.map((project) => (
          <WorkRow key={project.slug} project={project} />
        ))}
      </ul>
    </section>
  ) : null;

const Experiments = () => (
  <section className="space-y-6 sm:space-y-8">
    <ChapterHeader
      action={<SectionLink to="/playground">Playground</SectionLink>}
      title="Experiments"
    />
    <ul className="grid gap-4 sm:grid-cols-2 sm:gap-y-8 lg:grid-cols-4">
      {playgroundItems.map((item) => (
        <li key={item.to}>
          <Link
            className="group/item grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-4 sm:grid-cols-1"
            to={item.to}
          >
            <ExperimentPreview
              className="aspect-[8/5] transition-colors duration-base group-hover/item:border-foreground/40"
              graphic={item.graphic}
            />
            <span className="space-y-1">
              <span className="flex items-center justify-between font-medium">
                {item.title}
                <ArrowRight className="size-3.5 text-muted-foreground transition-transform duration-base group-hover/item:translate-x-0.5" />
              </span>
              <span className="block text-muted-foreground text-sm">
                {item.navDescription}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

const CLOSING_ROW =
  "grid gap-x-8 gap-y-2 border-t py-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center";
const CLOSING_TITLE = "font-medium text-muted-foreground text-sm";

const Closing = ({ posts }: { posts: Post[] }) => (
  <div className="border-b">
    {posts.length > 0 ? (
      <section className={CLOSING_ROW}>
        <h2 className={CLOSING_TITLE}>Writing</h2>
        <ul>
          {posts.map((post) => (
            <li key={post.slug}>
              <PostRow post={post} />
            </li>
          ))}
        </ul>
      </section>
    ) : null}
    <section className={CLOSING_ROW} id="guestbook">
      <h2 className={CLOSING_TITLE}>Guestbook</h2>
      <Guestbook />
    </section>
  </div>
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
      <GitHubActivity snapshot={snapshot} username={GITHUB_USERNAME} />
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
