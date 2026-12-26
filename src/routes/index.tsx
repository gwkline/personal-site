import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import {
  FeaturedProject,
  PostRow,
  ProjectCard,
} from "@/components/content-preview";
import { ChapterHeader } from "@/components/home/chapter-header";
import { ExperimentLink } from "@/components/home/experiment-link";
import { ExperimentPreview } from "@/components/home/experiment-previews";
import { HOME_EXPERIMENTS } from "@/components/home/experiments";
import { GitHubActivity } from "@/components/home/github-activity";
import { GorjianScene } from "@/components/home/gorjian-scene";
import { GovDashScene } from "@/components/home/govdash-scene";
import { Guestbook } from "@/components/home/guestbook";
import { Hero } from "@/components/home/hero";
import { useGitHubSnapshot } from "@/components/home/use-github-snapshot";
import { WhopScene } from "@/components/home/whop-scene";
import { POSTS_NAV_THRESHOLD } from "@/components/post-index";
import { Button } from "@/components/ui/button";
import { HOME_COPY, SITE_META } from "@/content/copy";
import { getPosts } from "@/lib/posts";
import type { Post } from "@/lib/posts";
import { getProjects } from "@/lib/projects";
import type { Project } from "@/lib/projects";

const routeApi = getRouteApi("/");

/** The drawing that proves each highlighted project's outcome. */
const CHAPTER_SCENES: Record<string, React.ReactNode> = {
  "gorjian-platform": <GorjianScene />,
  "govdash-capture-cloud": <GovDashScene />,
  "whop-backend": <WhopScene />,
};

const chapterOf = (project: Project) => ({
  outcome: HOME_COPY.work.chapters[project.slug]?.outcome ?? project.summary,
  scene: CHAPTER_SCENES[project.slug] ?? null,
});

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
        action={<SectionLink to="/work">{HOME_COPY.work.action}</SectionLink>}
        title={HOME_COPY.work.title}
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
      action={
        <SectionLink to="/playground">
          {HOME_COPY.experiments.action}
        </SectionLink>
      }
      title={HOME_COPY.experiments.title}
    />
    <ul className="grid gap-4 sm:grid-cols-2 sm:gap-y-8 lg:grid-cols-4">
      {HOME_EXPERIMENTS.map((item) => {
        const isExternal = item.href !== undefined;
        return (
          <li key={item.to ?? item.href}>
            <ExperimentLink
              className="group/item grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-4 sm:grid-cols-1"
              item={item}
            >
              <ExperimentPreview
                className="aspect-[8/5] transition-colors duration-base group-hover/item:border-foreground/40"
                graphic={item.graphic}
              />
              <span className="space-y-1">
                <span className="flex items-center justify-between font-medium">
                  {item.title}
                  {isExternal ? (
                    <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform duration-base group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5" />
                  ) : (
                    <ArrowRight className="size-3.5 text-muted-foreground transition-transform duration-base group-hover/item:translate-x-0.5" />
                  )}
                </span>
                <span className="block text-muted-foreground text-sm">
                  {item.navDescription}
                </span>
              </span>
            </ExperimentLink>
          </li>
        );
      })}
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
        <h2 className={CLOSING_TITLE}>{HOME_COPY.closing.writingHeading}</h2>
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
      <h2 className={CLOSING_TITLE}>{HOME_COPY.closing.guestbookHeading}</h2>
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
      <Hero snapshot={snapshot} username={SITE_META.githubUsername} />
      <FeaturedWork projects={featuredProjects} />
      <Experiments />
      <GitHubActivity snapshot={snapshot} username={SITE_META.githubUsername} />
      <Closing posts={homePosts} />
    </div>
  );
};
export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: HOME_COPY.meta.title },
      {
        content: HOME_COPY.meta.description,
        name: "description",
      },
      {
        content: HOME_COPY.meta.ogTitle,
        property: "og:title",
      },
      {
        content: HOME_COPY.meta.ogDescription,
        property: "og:description",
      },
      { content: "website", property: "og:type" },
    ],
  }),
  loader: () => ({ posts: getPosts(), projects: getProjects() }),
});
