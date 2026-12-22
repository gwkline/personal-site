import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Download, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dither } from "@/components/ui/dither";
import { MonoLabel } from "@/components/ui/mono-label";
import { getProjects } from "@/lib/projects";

const skills = [
  "Go",
  "TypeScript",
  "PostgreSQL",
  "React",
  "Python",
  "Ruby on Rails",
  "GraphQL",
  "Redis",
  "Docker",
  "Node.js",
];

const ROLE_SEPARATOR = " @ ";

/** A margin label on wide screens, a small heading above the copy below. */
const Chapter = ({
  children,
  id,
  label,
  title,
}: {
  children: React.ReactNode;
  id: string;
  label: string;
  title: string;
}) => (
  <section
    aria-labelledby={`${id}-title`}
    className="grid scroll-mt-24 gap-5 border-t py-10 sm:py-14 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12"
    id={id}
  >
    <MonoLabel
      className="lg:sticky lg:top-24 lg:self-start"
      tone="primary"
      tracking="eyebrow"
    >
      {label}
    </MonoLabel>
    <div className="max-w-article space-y-6">
      <h2
        className="font-heading font-semibold text-3xl sm:text-4xl"
        id={`${id}-title`}
      >
        {title}
      </h2>
      {children}
    </div>
  </section>
);

const Career = () => {
  const roles = getProjects().filter((project) => project.type === "work");
  return (
    <ol>
      {roles.map((project) => {
        const [role, company] = project.role.split(ROLE_SEPARATOR);
        return (
          <li key={project.slug}>
            <Link
              className="group/role relative isolate grid gap-1 border-t py-4 [--dither-gain:0] hover:[--dither-gain:1] focus-visible:[--dither-gain:1] sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-6"
              params={{ slug: project.slug }}
              to="/work/$slug"
            >
              <Dither
                density={0.42}
                from="90deg"
                reach={0.45}
                shape="linear"
                strength="soft"
              />
              <MonoLabel render={<span />} tracking="label">
                {project.period}
              </MonoLabel>
              <span>
                <span className="block font-heading font-semibold text-xl transition-colors duration-base group-hover/role:text-primary">
                  {company ?? project.title}
                </span>
                <span className="block text-muted-foreground text-sm">
                  {role}
                </span>
              </span>
              <ArrowUpRight className="hidden size-4 text-muted-foreground transition-[color,transform] duration-base group-hover/role:translate-x-0.5 group-hover/role:-translate-y-0.5 group-hover/role:text-primary sm:block" />
            </Link>
          </li>
        );
      })}
      <li className="grid gap-1 border-y py-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-baseline sm:gap-6">
        <MonoLabel render={<span />} tracking="label">
          Before that
        </MonoLabel>
        <span>
          <span className="block font-heading font-semibold text-xl">
            Syracuse University
          </span>
          <span className="block text-muted-foreground text-sm">
            B.S. Computer Science · Division I Men&apos;s Lacrosse
          </span>
        </span>
      </li>
    </ol>
  );
};

const AboutPage = () => (
  <div className="pb-8">
    <header className="relative isolate pb-12 sm:pb-20">
      <Dither
        block={4}
        density={0.6}
        from="100% 0%"
        reach={0.32}
        strength="default"
      />
      <MonoLabel tone="primary" tracking="eyebrow">
        About Gavin
      </MonoLabel>
      <h1 className="mt-6 max-w-4xl font-heading font-semibold text-4xl text-balance sm:text-5xl md:text-6xl">
        I lead engineering teams, and I still write{" "}
        <span className="text-primary">most of the code.</span>
      </h1>
      <p className="mt-8 max-w-2xl text-lg text-muted-foreground leading-relaxed sm:text-xl">
        I&apos;m a software engineer and engineering leader who cares deeply
        about the craft of building products that matter.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button
          nativeButton={false}
          render={
            <a aria-label="Email me" href="mailto:hello@gavinkline.com" />
          }
        >
          <Mail className="size-4" />
          Email me
        </Button>
        <Button
          nativeButton={false}
          render={
            <a aria-label="Download resume" download href="/resume.pdf" />
          }
          variant="outline"
        >
          <Download className="size-4" />
          Download resume
        </Button>
      </div>
    </header>

    <Chapter
      id="background"
      label="01 · Background"
      title="Across the stack and close to the work"
    >
      <p className="text-foreground text-xl leading-relaxed">
        I graduated from Syracuse University with a B.S. in Computer Science in
        three academic years while playing on the Division I Men&apos;s Lacrosse
        team—the second-winningest program in NCAA history.
      </p>
      <p className="text-muted-foreground leading-relaxed">
        Since then, I&apos;ve worked across the stack, from high-performance
        backend systems to polished user interfaces. I&apos;m currently Head of
        Engineering at GovDash, leading engineering for a 20-person organization
        and defining our company-wide AI strategy. I architected our agent
        execution platform and own product and technical strategy across
        products including Capture and Discover.
      </p>
      <p className="text-muted-foreground leading-relaxed">
        Previously, I built marketplace infrastructure at Whop supporting more
        than 1M monthly active users, served as VP of Software Engineering at
        Gorjian Acquisitions, and developed mission-critical software at CACI
        Inc. for the PM IVAS program.
      </p>
    </Chapter>

    <Chapter id="career" label="02 · Career" title="Where I've worked">
      <Career />
    </Chapter>

    <Chapter
      id="working-style"
      label="03 · How I work"
      title="Hands-on by default"
    >
      <blockquote className="border-primary border-l-2 pl-5 font-heading font-medium text-2xl text-balance sm:text-3xl">
        I lead teams, but I remain an individual contributor at heart.
      </blockquote>
      <p className="text-muted-foreground leading-relaxed">
        I specialize in backend development, database design, and application
        performance optimization. The features and optimizations I&apos;ve
        shipped have driven millions of dollars in revenue. Even in management
        and leadership roles, I thrive on hands-on engineering and consistently
        serve as the top code contributor and lead reviewer on my teams.
      </p>
    </Chapter>

    <Chapter id="toolkit" label="04 · Toolkit" title="Core technologies">
      <p className="text-muted-foreground leading-relaxed">
        The tools I reach for most often when turning product ideas into
        dependable systems.
      </p>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 font-heading font-semibold text-2xl sm:text-3xl">
        {skills.map((skill) => (
          <li
            className="after:ml-5 after:text-primary after:content-['/'] last:after:hidden"
            key={skill}
          >
            {skill}
          </li>
        ))}
      </ul>
    </Chapter>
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
