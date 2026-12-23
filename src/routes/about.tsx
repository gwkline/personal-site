import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Download, Mail } from "lucide-react";

import { pageTitleVariants } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getProjects } from "@/lib/projects";

const highlights: Record<string, string> = {
  "gorjian-platform":
    "I built internal tools in Go and React and automated the acquisitions team’s email outreach.",
  "govdash-capture-cloud":
    "I built a system that finds and recommends new contract opportunities in under five minutes.",
  "pm-ivas": "I used Python and OpenCV to turn drone footage into flat maps.",
  "whop-backend":
    "I tuned PostgreSQL queries to cut response times by 70% across ten key marketplace transactions.",
};

const Career = () => {
  const roles = getProjects().filter((project) => project.type === "work");
  return (
    <section
      id="career"
      className="scroll-mt-24"
      aria-labelledby="career-title"
    >
      <h2 id="career-title" className="mb-5 font-medium text-2xl sm:text-3xl">
        Career
      </h2>
      <ol className="divide-y border-y">
        {roles.map((project) => {
          const [role, company] = project.role.split(" @ ");
          return (
            <li key={project.slug}>
              <Link
                className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-2 py-5 sm:py-6 md:grid-cols-[11rem_1fr_auto] lg:grid-cols-[11rem_1fr_1.4fr_auto] lg:gap-x-8"
                params={{ slug: project.slug }}
                to="/work/$slug"
              >
                <span className="font-mono text-xs text-muted-foreground">
                  {project.period}
                </span>
                <span className="col-start-1 md:col-start-2">
                  <span className="block text-xl font-medium transition-colors group-hover:text-info">
                    {company ?? project.title}
                  </span>
                  <span className="text-sm text-muted-foreground">{role}</span>
                </span>
                <span className="col-span-2 max-w-lg text-sm leading-relaxed text-muted-foreground md:col-span-1 md:col-start-2 lg:col-start-3">
                  {highlights[project.slug] ?? project.summary}
                </span>
                <ArrowUpRight className="col-start-2 md:col-start-3 lg:col-start-4 row-start-1 size-4 self-center text-muted-foreground transition-[color,transform] duration-base group-hover:text-info motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

const AboutPage = () => (
  <div className="mx-auto max-w-5xl space-y-12 sm:space-y-16">
    <header
      className="grid scroll-mt-24 gap-6 lg:grid-cols-[2fr_3fr] lg:gap-x-16 lg:gap-y-5"
      id="background"
    >
      <h1 className={pageTitleVariants({ size: "lg" })}>I’m Gavin Kline.</h1>
      <div className="space-y-4 lg:col-start-2 lg:row-span-2 lg:pt-2">
        <p className="text-xl leading-relaxed text-pretty sm:text-2xl">
          I earned my computer science degree at Syracuse in three years while
          playing Division I lacrosse.
        </p>
        <p
          className="scroll-mt-24 text-base leading-relaxed text-muted-foreground sm:text-lg"
          id="working-style"
        >
          I still like being on the field. At GovDash, I lead a team of 20
          engineers and write code alongside them.{" "}
          <span className="scroll-mt-24" id="toolkit">
            I designed our agent platform in TypeScript and Temporal so
            customers can put recurring work on a schedule.
          </span>
        </p>
      </div>
      <div className="flex flex-wrap gap-2 lg:self-start">
        <Button
          nativeButton={false}
          render={
            <a aria-label="Email me" href="mailto:hello@gavinkline.com" />
          }
          size="lg"
        >
          <Mail /> Email me
        </Button>
        <Button
          nativeButton={false}
          render={
            <a aria-label="Download resume" download href="/resume.pdf" />
          }
          variant="outline"
          size="lg"
        >
          <Download /> Download resume
        </Button>
      </div>
    </header>
    <Career />
  </div>
);

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      { title: "About — Gavin Kline" },
      {
        content:
          "Engineering leader and hands-on software engineer building dependable products, platforms, and teams.",
        name: "description",
      },
    ],
  }),
});
