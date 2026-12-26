import { SiGithub } from "@icons-pack/react-simple-icons";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";

import { Eyebrow, pageTitleVariants } from "@/components/page-header";
import { STORY_GROUPS } from "@/components/storybook/chapters";
import { StoryChapter, StoryFrame } from "@/components/storybook/story";
import { StoryToc } from "@/components/storybook/toc";
import { StoryWall } from "@/components/storybook/wall";
import { buttonVariants } from "@/components/ui/button";
import { ROUTE_META, STORYBOOK_COPY } from "@/content/copy";

const SOURCE_URL =
  "https://github.com/gwkline/personal-site/blob/main/src/routes/storybook.tsx";

const { hero } = STORYBOOK_COPY;
const chapters = STORY_GROUPS.flatMap((group) => group.items);
const chapterIds = chapters.map((chapter) => chapter.id);

const StorybookPage = () => (
  <div className="space-y-16 sm:space-y-24">
    <header className="mx-auto flex max-w-2xl flex-col items-center gap-5 pt-4 text-center sm:pt-10">
      <Eyebrow>{hero.eyebrow}</Eyebrow>
      <h1 className={pageTitleVariants({ size: "lg" })}>{hero.title}</h1>
      <p className="max-w-lg text-balance text-base text-muted-foreground leading-relaxed sm:text-lg">
        {hero.description}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <a
          className={buttonVariants({ className: "group/start", size: "lg" })}
          href={`#${chapterIds[0]}`}
        >
          {hero.start}
          <ArrowDown
            className="transition-transform duration-base ease-snap motion-safe:group-hover/start:translate-y-0.5"
            data-icon="inline-end"
          />
        </a>
        <a
          className={buttonVariants({ size: "lg", variant: "outline" })}
          href={SOURCE_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          <SiGithub data-icon="inline-start" />
          {hero.source}
        </a>
      </div>
    </header>

    <StoryWall />

    <div className="lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-12">
      <StoryToc groups={STORY_GROUPS} ids={chapterIds} />
      <div className="space-y-20 pt-8 lg:pt-0 sm:space-y-28">
        {chapters.map((chapter, index) => (
          <StoryChapter
            description={chapter.description}
            id={chapter.id}
            index={index + 1}
            key={chapter.id}
            title={chapter.title}
          >
            <StoryFrame code={chapter.code} name={chapter.title}>
              <div className="space-y-6">{chapter.preview}</div>
            </StoryFrame>
          </StoryChapter>
        ))}
      </div>
    </div>
  </div>
);

export const Route = createFileRoute("/storybook")({
  component: StorybookPage,
  head: () => ({
    meta: [
      { title: ROUTE_META.storybook.title },
      {
        content: ROUTE_META.storybook.description,
        name: "description",
      },
    ],
  }),
});
