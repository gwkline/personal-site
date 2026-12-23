import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import {
  FeaturedProject,
  PostRow,
  ProjectCard,
} from "@/components/content-preview";
import { ChapterHeader } from "@/components/home/chapter-header";
import { ExperimentPreview } from "@/components/home/experiment-previews";
import { GitHubActivity } from "@/components/home/github-activity";
import { GorjianScene } from "@/components/home/gorjian-scene";
import { GovDashScene } from "@/components/home/govdash-scene";
import { Guestbook } from "@/components/home/guestbook";
import { Hero } from "@/components/home/hero";
import { useGitHubSnapshot } from "@/components/home/use-github-snapshot";
import { WhopScene } from "@/components/home/whop-scene";
import { POSTS_NAV_THRESHOLD } from "@/components/post-index";
import { Button } from "@/components/ui/button";
import { playgroundItems } from "@/lib/playground";
import { getPosts } from "@/lib/posts";
import type { Post } from "@/lib/posts";
import { getProjects } from "@/lib/projects";
import type { Project } from "@/lib/projects";

const routeApi = getRouteApi("/");
const GITHUB_USERNAME = "gwkline";

/** What each highlighted project changed, and the drawing that shows it. */
const CHAPTERS: Record<
  string,
  { outcome: string; scene: React.ReactNode; summary?: string }
> = {
  "gorjian-platform": {
    outcome: "Outreach that gets replies, on 85% less compute.",
    scene: <GorjianScene />,
  },
  "govdash-capture-cloud": {
    outcome: "Agents you can interrupt, and the platform that ships them.",
    scene: <GovDashScene />,
    summary:
      "My 2026: the agent runtime, a public API and MCP server, and the CI/CD that keeps all of it fast.",
  },
  "whop-backend": {
    outcome: "Backend scale for over 1M monthly users, 70% faster at the core.",
    scene: <WhopScene />,
  },
};

const chapterOf = (project: Project) =>
  CHAPTERS[project.slug] ?? { outcome: project.summary, scene: null };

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

const FeaturedWork = ({ projects }: { projects: Project[] }) => {
  const [lead, ...rest] = projects;
  if (!lead) {
    return null;
  }
  return (
    <section className="space-y-6 sm:space-y-10">
      <ChapterHeader
        action={<SectionLink to="/work">All work</SectionLink>}
        title="Selected work"
      />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid md:col-span-2">
          <FeaturedProject {...chapterOf(lead)} project={lead} />
        </div>
        {rest.map((project) => (
          <ProjectCard
            key={project.slug}
            {...chapterOf(project)}
            project={project}
          />
        ))}
      </div>
    </section>
  );
};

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
          "I’m Gavin. I run engineering at GovDash, live in New York, and build games, shaders and a commit tower on the side.",
        name: "description",
      },
      {
        content: "Gavin Kline",
        property: "og:title",
      },
      {
        content:
          "My workbench: a year of commits to throw a ball at, side projects, and the systems I build at GovDash.",
        property: "og:description",
      },
      { content: "website", property: "og:type" },
    ],
  }),
  loader: () => ({ posts: getPosts(), projects: getProjects() }),
});
