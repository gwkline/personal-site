import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Comments } from "@/components/comments";
import {
  FeaturedProject,
  PostRow,
  ProjectCard,
} from "@/components/content-preview";
import { GitHubActivity } from "@/components/home/github-activity";
import { Hero } from "@/components/home/hero";
import { useGitHubSnapshot } from "@/components/home/use-github-snapshot";
import { POSTS_NAV_THRESHOLD } from "@/components/post-index";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { playgroundItems } from "@/lib/playground";
import { getPosts } from "@/lib/posts";
import type { Post } from "@/lib/posts";
import { getProjects } from "@/lib/projects";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

const routeApi = getRouteApi("/");
const GITHUB_USERNAME = "gwkline";

/** What each highlighted project changed, in one line. */
const OUTCOMES: Record<string, string> = {
  "gorjian-platform":
    "Automated outreach on about 85% less compute, with responses above 30%.",
  "govdash-capture-cloud":
    "The execution platform behind GovDash's autonomous agents.",
  "whop-backend":
    "A marketplace backend for over 1M monthly users, its key transactions 70% faster.",
};

const outcomeOf = (project: Project): string =>
  OUTCOMES[project.slug] ?? project.summary;

const SectionLink = ({
  children,
  to,
}: {
  children: React.ReactNode;
  to: "/playground" | "/work";
}) => (
  <Button
    className="-ml-3 self-start sm:-mr-3 sm:ml-0 sm:self-auto"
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
    <section className="space-y-8">
      <SectionHeader
        action={<SectionLink to="/work">All work</SectionLink>}
        title="Selected work"
      />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid md:col-span-2">
          <FeaturedProject outcome={outcomeOf(lead)} project={lead} />
        </div>
        {rest.map((project) => (
          <ProjectCard
            key={project.slug}
            outcome={outcomeOf(project)}
            project={project}
          />
        ))}
      </div>
    </section>
  );
};

const Experiments = () => (
  <section className="space-y-8">
    <SectionHeader
      action={<SectionLink to="/playground">Playground</SectionLink>}
      title="Experiments"
    />
    <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
      {playgroundItems.map((item) => (
        <li className="grid" key={item.to}>
          <Link
            className="group/item space-y-1.5 border-t py-5 transition-colors duration-base hover:border-foreground/40"
            to={item.to}
          >
            <span className="flex items-center justify-between font-medium">
              {item.title}
              <ArrowRight className="size-3.5 text-muted-foreground transition-transform duration-base group-hover/item:translate-x-0.5" />
            </span>
            <span className="block text-muted-foreground text-sm leading-relaxed">
              {item.navDescription}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

const Closing = ({ posts }: { posts: Post[] }) => (
  <div
    className={cn(
      "grid gap-x-16 gap-y-20",
      posts.length > 0 && "lg:grid-cols-2"
    )}
  >
    {posts.length > 0 ? (
      <section className="space-y-6">
        <SectionHeader size="compact" title="Writing" />
        <ul className="divide-y border-y">
          {posts.map((post) => (
            <li key={post.slug}>
              <PostRow post={post} />
            </li>
          ))}
        </ul>
      </section>
    ) : null}
    <section className="space-y-6" id="guestbook">
      <SectionHeader size="compact" title="Guestbook" />
      <Comments compact title="Guestbook" />
    </section>
  </div>
);

const HomePage = () => {
  const { posts, projects } = routeApi.useLoaderData();
  const homePosts = posts.length < POSTS_NAV_THRESHOLD ? posts : [];
  const featuredProjects = projects.filter((p) => p.highlighted).slice(0, 3);
  const snapshot = useGitHubSnapshot();
  return (
    <div className="space-y-24 pb-8 sm:space-y-32">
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
      { title: "Gavin Kline — Software Builder" },
      {
        content:
          "Engineering leader and hands-on builder working across AI, backend systems, product architecture, and high-performing teams.",
        name: "description",
      },
      {
        content: "Gavin Kline — Software Builder",
        property: "og:title",
      },
      {
        content:
          "Engineering leadership, software systems, selected work, and field notes from Gavin Kline.",
        property: "og:description",
      },
      { content: "website", property: "og:type" },
    ],
  }),
  loader: () => ({ posts: getPosts(), projects: getProjects() }),
});
