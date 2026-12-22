import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Comments } from "@/components/comments";
import { ProjectCard } from "@/components/content-preview";
import { GitHubActivity } from "@/components/home/github-activity";
import { Hero } from "@/components/home/hero";
import { useGitHubSnapshot } from "@/components/home/use-github-snapshot";
import { PlaygroundCard } from "@/components/playground-card";
import { POSTS_NAV_THRESHOLD, PostIndex } from "@/components/post-index";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { playgroundItems } from "@/lib/playground";
import { getPosts } from "@/lib/posts";
import type { Post } from "@/lib/posts";
import { getProjects } from "@/lib/projects";
import type { Project } from "@/lib/projects";

const routeApi = getRouteApi("/");
const GITHUB_USERNAME = "gwkline";

const FeaturedWork = ({ projects }: { projects: Project[] }) => (
  <section className="space-y-7">
    <SectionHeader
      action={
        <Button
          nativeButton={false}
          render={<Link to="/work" />}
          size="sm"
          variant="ghost"
        >
          View all
          <ArrowRight />
        </Button>
      }
      description="Selected systems, products, and teams I've helped move from idea to durable execution."
      eyebrow="Selected work"
      marker="01"
      size="lg"
      title="Current work and momentum"
    />

    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project, index) => (
        <ProjectCard
          className={
            index === 0 && projects.length % 2 === 1
              ? "md:col-span-2 lg:col-span-1"
              : undefined
          }
          key={project.slug}
          project={project}
          showGraphic
        />
      ))}
    </div>
  </section>
);

const LabPreview = () => (
  <section className="space-y-7">
    <SectionHeader
      action={
        <Button
          nativeButton={false}
          render={<Link to="/playground" />}
          size="sm"
          variant="ghost"
        >
          Playground
          <ArrowRight />
        </Button>
      }
      description="Small worlds, useful tools, and ongoing experiments built to learn by making."
      eyebrow="Open lab"
      marker="03"
      title="Experiments and other live wires"
    />

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {playgroundItems.map((item) => (
        <PlaygroundCard compact item={item} key={item.to} />
      ))}
    </div>
  </section>
);

const Writing = ({ posts }: { posts: Post[] }) => (
  <section className="space-y-7">
    <SectionHeader
      description="Thoughts on software, design, and the craft of building things."
      eyebrow="Field notes"
      marker="04"
      title="Writing"
    />
    <PostIndex posts={posts} />
  </section>
);

const Guestbook = ({ marker }: { marker: string }) => (
  <section className="space-y-7" id="guestbook">
    <SectionHeader
      description="A small corner of the site for hellos, questions, and notes from people passing through. Sign in, leave a note, or join a conversation."
      eyebrow="Guestbook"
      marker={marker}
      title="Leave a signal."
    />
    <Card className="p-5 sm:p-8" elevated>
      <Comments compact title="Guestbook" />
    </Card>
  </section>
);

const HomePage = () => {
  const { posts, projects } = routeApi.useLoaderData();
  const writingOnHome = posts.length > 0 && posts.length < POSTS_NAV_THRESHOLD;
  const featuredProjects = projects.filter((p) => p.highlighted).slice(0, 3);
  const snapshot = useGitHubSnapshot();
  return (
    <div className="space-y-24 pb-8 sm:space-y-28">
      <Hero snapshot={snapshot} username={GITHUB_USERNAME} />
      <FeaturedWork projects={featuredProjects} />
      <GitHubActivity snapshot={snapshot} username={GITHUB_USERNAME} />
      <LabPreview />
      {writingOnHome ? <Writing posts={posts} /> : null}
      <Guestbook marker={writingOnHome ? "05" : "04"} />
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
