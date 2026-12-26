import { Check, Copy } from "lucide-react";

import { useCopy } from "@/components/storybook/use-copy";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { STORYBOOK_COPY } from "@/content/copy";
import { cn } from "@/lib/utils";

const { frame } = STORYBOOK_COPY;

/** A preview window: live specimen on one tab, its usage on the other. */
export const StoryFrame = ({
  children,
  code,
  name,
}: {
  children: React.ReactNode;
  code: string;
  name: string;
}) => {
  const { copied, copy } = useCopy();
  const isCopied = copied === code;
  return (
    <Tabs
      className="min-w-0 gap-0 rounded-2xl border bg-muted/40 p-1"
      data-slot="story-frame"
      defaultValue="preview"
    >
      <div className="flex items-center gap-2 py-1 pr-1 pb-2 pl-3">
        <span className="mr-auto truncate font-medium text-sm">{name}</span>
        <TabsList className="h-8">
          <TabsTrigger value="preview">{frame.preview}</TabsTrigger>
          <TabsTrigger value="code">{frame.code}</TabsTrigger>
        </TabsList>
        <Button
          aria-label={isCopied ? frame.copied : frame.copy}
          onClick={() => copy(code)}
          size="icon-sm"
          variant="ghost"
        >
          {isCopied ? (
            <Check className="text-success motion-safe:animate-in motion-safe:zoom-in-50" />
          ) : (
            <Copy />
          )}
        </Button>
      </div>
      <TabsContent
        className="rounded-xl border bg-background p-5 sm:p-8"
        keepMounted
        value="preview"
      >
        {children}
      </TabsContent>
      <TabsContent
        className="overflow-x-auto rounded-xl border bg-sunken p-5 sm:p-8"
        value="code"
      >
        <pre className="text-xs leading-relaxed">
          <code>{code}</code>
        </pre>
      </TabsContent>
    </Tabs>
  );
};

export const StoryChapter = ({
  children,
  description,
  id,
  index,
  title,
}: {
  children: React.ReactNode;
  description: string;
  id: string;
  index: number;
  title: string;
}) => (
  <section
    aria-labelledby={`${id}-title`}
    className="scroll-mt-32 space-y-6 lg:scroll-mt-24"
    data-slot="story-chapter"
    id={id}
  >
    <div className="space-y-2">
      <p className="font-mono text-muted-foreground text-xs tabular-nums">
        {String(index).padStart(2, "0")}
      </p>
      <h2 className="text-3xl sm:text-4xl" id={`${id}-title`}>
        {title}
      </h2>
      <p className="max-w-xl text-pretty text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
    {children}
  </section>
);

export const VariantGrid = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-3",
      className
    )}
    data-slot="variant-grid"
  >
    {children}
  </div>
);

export const Variant = ({
  children,
  className,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  label: string;
}) => (
  <div
    className={cn("flex min-w-0 flex-col gap-2.5", className)}
    data-slot="variant"
  >
    <span className="font-mono text-micro text-muted-foreground">{label}</span>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </div>
);
