import {
  ArrowRight,
  Bell,
  CircleAlert,
  Info,
  Palette,
  Rocket,
} from "lucide-react";
import type { ComponentProps } from "react";

import { Eyebrow, PageHeader } from "@/components/page-header";
import { Variant, VariantGrid } from "@/components/storybook/story";
import { CardSurfaces } from "@/components/storybook/surfaces";
import { Swatches } from "@/components/storybook/swatches";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Dither } from "@/components/ui/dither";
import { Grid } from "@/components/ui/grid";
import { Input } from "@/components/ui/input";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { MonoLabel } from "@/components/ui/mono-label";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { SectionHeader } from "@/components/ui/section-header";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Stat } from "@/components/ui/stat";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { STORYBOOK_COPY } from "@/content/copy";

const { chapters, groups, samples } = STORYBOOK_COPY;

interface Chapter {
  code: string;
  description: string;
  id: string;
  preview: React.ReactNode;
  title: string;
}

const buttonVariants = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
] as const;

const badgeVariants = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "info",
  "success",
  "destructive",
  "link",
] as const;

const colorTokens = [
  "background",
  "card",
  "popover",
  "primary",
  "secondary",
  "muted",
  "accent",
  "destructive",
  "info",
  "success",
  "warning",
  "border",
  "input",
  "ring",
  "field",
  "control",
  "raised",
  "sunken",
] as const;

const EyebrowShowcase = () => (
  <div className="flex flex-wrap items-center gap-6">
    <Eyebrow>{samples.headers.eyebrowLabel}</Eyebrow>
    <span className="font-heading text-2xl font-semibold">
      {samples.headers.headingFont}
    </span>
    <span className="font-mono text-sm">{samples.headers.monoFont}</span>
    <span className="text-sm">{samples.headers.sansFont}</span>
  </div>
);

const Box = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-14 items-center justify-center rounded-lg border bg-sunken/60 p-3 text-muted-foreground text-xs">
    {children}
  </div>
);

const ditherStories = [
  { from: "100% 0%", label: "Corner / primary" },
  { from: "0% 100%", label: "Corner / info", tone: "info" },
  { from: "50% 50%", label: "Centre / warning", tone: "warning" },
  {
    from: "90deg",
    label: "Linear / foreground",
    reach: 0.8,
    shape: "linear",
    tone: "foreground",
  },
  { block: 2, from: "100% 0%", label: "Fine block / bold", strength: "bold" },
  { block: 5, density: 1, from: "100% 0%", label: "Coarse / full density" },
] satisfies (ComponentProps<typeof Dither> & { label: string })[];

const foundations: Chapter[] = [
  {
    ...chapters.tokens,
    code: `<div className="bg-card text-card-foreground border" />
<p className="text-muted-foreground" />`,
    id: "tokens",
    preview: (
      <Swatches className="grid-cols-3 sm:grid-cols-6" tokens={colorTokens} />
    ),
  },
  {
    ...chapters["micro-type"],
    code: `<MonoLabel size="xs" tracking="tag">
  nano
</MonoLabel>`,
    id: "micro-type",
    preview: (
      <VariantGrid>
        <Variant label="size · default / xs">
          <MonoLabel>micro 0.6875rem</MonoLabel>
          <MonoLabel size="xs">nano 0.625rem</MonoLabel>
        </Variant>
        <Variant label="tracking · tag / label / eyebrow">
          <MonoLabel tracking="tag">tag 0.02em</MonoLabel>
          <MonoLabel tracking="label">label 0em</MonoLabel>
          <MonoLabel tracking="eyebrow">eyebrow 0em</MonoLabel>
        </Variant>
        <Variant label="tone · muted / primary / inherit">
          <MonoLabel>muted label</MonoLabel>
          <MonoLabel tone="primary">primary label</MonoLabel>
          <MonoLabel tone="inherit">inherit label</MonoLabel>
        </Variant>
      </VariantGrid>
    ),
  },
  {
    ...chapters.layout,
    code: `<Grid cols="3" from="md" gap="section">
  {children}
</Grid>`,
    id: "layout",
    preview: (
      <div className="space-y-8">
        <VariantGrid>
          <Variant label="Container · shell / narrow">
            <div className="w-full space-y-2">
              <Container
                className="rounded-lg border bg-sunken/60 p-2"
                padding="none"
              >
                <Box>shell (max-w-page)</Box>
              </Container>
              <Container
                className="rounded-lg border bg-sunken/60 p-2"
                padding="none"
                width="narrow"
              >
                <Box>narrow (max-w-article)</Box>
              </Container>
            </div>
          </Variant>
          <Variant label='Grid · cols={2} / cols={3} from="md"'>
            <Grid className="w-full" cols="2">
              <Box>1</Box>
              <Box>2</Box>
            </Grid>
            <Grid className="w-full" cols="3" from="md">
              <Box>1</Box>
              <Box>2</Box>
              <Box>3</Box>
            </Grid>
          </Variant>
          <Variant label="Grid gap · tight / default / loose / section">
            <Grid className="w-full" cols="3" gap="tight">
              <Box>t</Box>
              <Box>t</Box>
              <Box>t</Box>
            </Grid>
            <Grid className="w-full" cols="3" gap="section">
              <Box>s</Box>
              <Box>s</Box>
              <Box>s</Box>
            </Grid>
          </Variant>
        </VariantGrid>
        <div className="space-y-6">
          <Variant label='Grid split="sidebar-left"'>
            <Grid className="w-full" split="sidebar-left">
              <Box>0.7fr</Box>
              <Box>1.3fr</Box>
            </Grid>
          </Variant>
          <Variant label='Grid split="hero"'>
            <Grid className="w-full" split="hero">
              <Box>0.9fr</Box>
              <Box>min 22rem · 0.78fr</Box>
            </Grid>
          </Variant>
          <Variant label='Grid split="rail"'>
            <Grid className="w-full" split="rail">
              <Box>0.26fr</Box>
              <Box>1fr</Box>
            </Grid>
          </Variant>
        </div>
      </div>
    ),
  },
  {
    ...chapters.dither,
    code: `<div className="relative isolate">
  <Dither from="100% 0%" tone="info" />
</div>`,
    id: "dither",
    preview: (
      <VariantGrid>
        {ditherStories.map(({ label, ...field }) => (
          <Variant key={label} label={label}>
            <div className="relative isolate h-28 w-full overflow-hidden rounded-xl border bg-card hover:[--dither-gain:1.4]">
              <Dither {...field} />
            </div>
          </Variant>
        ))}
      </VariantGrid>
    ),
  },
];

const components: Chapter[] = [
  {
    ...chapters.buttons,
    code: `<Button size="sm" variant="outline">
  <ArrowRight data-icon="inline-end" />
  Continue
</Button>`,
    id: "buttons",
    preview: (
      <>
        <VariantGrid>
          {buttonVariants.map((variant) => (
            <Variant key={variant} label={variant}>
              <Button variant={variant}>{samples.buttons.deploy}</Button>
              <Button variant={variant}>
                <ArrowRight data-icon="inline-end" />
                {samples.buttons.continue}
              </Button>
            </Variant>
          ))}
        </VariantGrid>
        <Separator />
        <VariantGrid>
          <Variant label="xs">
            <Button size="xs">{samples.buttons.xs}</Button>
          </Variant>
          <Variant label="sm">
            <Button size="sm">{samples.buttons.small}</Button>
          </Variant>
          <Variant label="default">
            <Button>{samples.buttons.default}</Button>
          </Variant>
          <Variant label="lg">
            <Button size="lg">{samples.buttons.large}</Button>
          </Variant>
          <Variant label="icon">
            <Button size="icon">
              <Rocket />
            </Button>
            <Button size="icon-sm" variant="outline">
              <Bell />
            </Button>
            <Button size="icon-xs" variant="ghost">
              <Info />
            </Button>
          </Variant>
          <Variant label="states">
            <Button disabled>{samples.buttons.disabled}</Button>
            <Button disabled variant="outline">
              <Spinner />
              {samples.buttons.saving}
            </Button>
          </Variant>
        </VariantGrid>
      </>
    ),
  },
  {
    ...chapters.badges,
    code: `<Badge size="sm" variant="success">
  Passing
</Badge>`,
    id: "badges",
    preview: (
      <VariantGrid>
        <Variant label="default size">
          {badgeVariants.map((variant) => (
            <Badge key={variant} variant={variant}>
              {variant}
            </Badge>
          ))}
        </Variant>
        <Variant label="sm">
          {badgeVariants.map((variant) => (
            <Badge key={variant} size="sm" variant={variant}>
              {variant}
            </Badge>
          ))}
        </Variant>
        <Variant label="with icon">
          <Badge variant="success">
            <CircleAlert />
            {samples.badges.passing}
          </Badge>
          <Badge variant="destructive">
            <CircleAlert />
            {samples.badges.failing}
          </Badge>
          <Badge variant="info">
            <Info />
            {samples.badges.beta}
          </Badge>
        </Variant>
      </VariantGrid>
    ),
  },
  {
    ...chapters.cards,
    code: `<Card variant="interactive">
  <CardHeader>
    <CardTitle>Homelab</CardTitle>
  </CardHeader>
  <CardContent>{description}</CardContent>
</Card>`,
    id: "cards",
    preview: <CardSurfaces />,
  },
  {
    ...chapters.forms,
    code: `<Label htmlFor="email">Email</Label>
<Input aria-invalid id="email" type="email" />`,
    id: "forms",
    preview: (
      <VariantGrid className="lg:grid-cols-2">
        <Variant className="w-full max-w-sm flex-col" label="default">
          <Label htmlFor="story-email">{samples.forms.email}</Label>
          <Input
            id="story-email"
            placeholder={samples.forms.emailPlaceholder}
            type="email"
          />
        </Variant>
        <Variant className="w-full max-w-sm flex-col" label="filled">
          <Label htmlFor="story-name">{samples.forms.displayName}</Label>
          <Input id="story-name" defaultValue="gavin" />
        </Variant>
        <Variant className="w-full max-w-sm flex-col" label="disabled">
          <Label htmlFor="story-disabled">{samples.forms.apiKey}</Label>
          <Input defaultValue="sk-live-••••••••" disabled id="story-disabled" />
        </Variant>
        <Variant className="w-full max-w-sm flex-col" label="invalid">
          <Label htmlFor="story-invalid">{samples.forms.workspace}</Label>
          <Input aria-invalid defaultValue="bad name!" id="story-invalid" />
        </Variant>
        <Variant
          className="w-full max-w-sm flex-col sm:col-span-2 lg:col-span-1"
          label="textarea"
        >
          <Label htmlFor="story-bio">{samples.forms.bio}</Label>
          <Textarea
            id="story-bio"
            placeholder={samples.forms.bioPlaceholder}
            rows={3}
          />
        </Variant>
      </VariantGrid>
    ),
  },
  {
    ...chapters.alerts,
    code: `<Alert variant="destructive">
  <AlertTitle>Build failed</AlertTitle>
  <AlertDescription>{detail}</AlertDescription>
</Alert>`,
    id: "alerts",
    preview: (
      <div className="grid gap-3 lg:grid-cols-2">
        <Alert>
          <Info />
          <AlertTitle>{samples.alerts.infoTitle}</AlertTitle>
          <AlertDescription>{samples.alerts.infoBody}</AlertDescription>
        </Alert>
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>{samples.alerts.errorTitle}</AlertTitle>
          <AlertDescription>{samples.alerts.errorBody}</AlertDescription>
          <AlertAction>
            <Button size="xs" variant="outline">
              {samples.alerts.action}
            </Button>
          </AlertAction>
        </Alert>
      </div>
    ),
  },
  {
    ...chapters.tabs,
    code: `<Tabs defaultValue="one">
  <TabsList variant="line">
    <TabsTrigger value="one">Written</TabsTrigger>
  </TabsList>
  <TabsContent value="one">{panel}</TabsContent>
</Tabs>`,
    id: "tabs",
    preview: (
      <div className="space-y-8">
        {(["pill", "line"] as const).map((kind) => (
          <Tabs defaultValue={samples.tabs[kind][0].label} key={kind}>
            <TabsList variant={kind === "line" ? "line" : "default"}>
              {samples.tabs[kind].map((tab) => (
                <TabsTrigger key={tab.label} value={tab.label}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {samples.tabs[kind].map((tab) => (
              <TabsContent
                className="pt-3 text-muted-foreground"
                key={tab.label}
                value={tab.label}
              >
                {tab.body}
              </TabsContent>
            ))}
          </Tabs>
        ))}
      </div>
    ),
  },
  {
    ...chapters.feedback,
    code: `<Skeleton className="h-3 w-full" />
<Spinner />
<Progress value={68} />`,
    id: "feedback",
    preview: (
      <VariantGrid className="lg:grid-cols-2">
        <Variant label="skeleton composition">
          <div className="flex w-full max-w-xs items-center gap-4">
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="w-full space-y-2">
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        </Variant>
        <Variant label="spinner">
          <Spinner className="size-3" />
          <Spinner />
          <Spinner className="size-6" />
          <span className="text-muted-foreground text-sm">
            <Spinner className="inline align-[-0.25em]" />{" "}
            {samples.feedback.loading}
          </span>
        </Variant>
        <Variant className="w-full max-w-sm sm:col-span-2" label="progress">
          <Progress className="w-full" value={68}>
            <ProgressLabel>{samples.feedback.storage}</ProgressLabel>
            <ProgressValue>{() => "68%"}</ProgressValue>
          </Progress>
          <Progress className="w-full" value={100} variant="chart">
            <ProgressLabel>{samples.feedback.migration}</ProgressLabel>
            <ProgressValue>{() => "100%"}</ProgressValue>
          </Progress>
        </Variant>
      </VariantGrid>
    ),
  },
  {
    ...chapters.identity,
    code: `<Tooltip>
  <TooltipTrigger render={<Button />}>Hover me</TooltipTrigger>
  <TooltipContent>Tooltips float above</TooltipContent>
</Tooltip>`,
    id: "identity",
    preview: (
      <VariantGrid className="lg:grid-cols-2">
        <Variant label="avatar sizes">
          <Avatar size="sm">
            <AvatarFallback>GK</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarImage alt="" src="/logo.png" />
            <AvatarFallback>GK</AvatarFallback>
          </Avatar>
          <Avatar size="lg">
            <AvatarFallback>GK</AvatarFallback>
            <AvatarBadge />
          </Avatar>
        </Variant>
        <Variant label="avatar group">
          <AvatarGroup>
            <Avatar>
              <AvatarFallback>AB</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>CD</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>EF</AvatarFallback>
            </Avatar>
            <AvatarGroupCount>+9</AvatarGroupCount>
          </AvatarGroup>
        </Variant>
        <Variant label="kbd">
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
          <KbdGroup>
            <Kbd>Shift</Kbd>
            <Kbd>?</Kbd>
          </KbdGroup>
          <Kbd>Esc</Kbd>
        </Variant>
        <Variant label="separator">
          <span className="text-muted-foreground text-sm">
            {samples.identity.left}
          </span>
          <Separator orientation="vertical" className="h-5" />
          <span className="text-muted-foreground text-sm">
            {samples.identity.right}
          </span>
        </Variant>
        <Variant label="tooltip">
          <Tooltip>
            <TooltipTrigger
              render={<Button size="icon-sm" variant="outline" />}
            >
              <Palette />
              <span className="sr-only">{samples.identity.theme}</span>
            </TooltipTrigger>
            <TooltipContent>{samples.identity.themeTooltip}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger render={<Button variant="ghost" />}>
              {samples.identity.hover}
            </TooltipTrigger>
            <TooltipContent>{samples.identity.tooltip}</TooltipContent>
          </Tooltip>
        </Variant>
      </VariantGrid>
    ),
  },
];

const patterns: Chapter[] = [
  {
    ...chapters.stats,
    code: `<Stat label="Visitors" value="18,204" variant="panel" />`,
    id: "stats",
    preview: (
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat {...samples.stats.visitors} value="18,204" />
        <Stat {...samples.stats.readTime} value="4m 32s" variant="panel" />
        <Stat {...samples.stats.posts} value="42" variant="surface" />
      </div>
    ),
  },
  {
    ...chapters.headers,
    code: `<SectionHeader eyebrow="Section" size="compact" title="Title" />`,
    id: "headers",
    preview: (
      <div className="space-y-10">
        <EyebrowShowcase />
        <SectionHeader
          description={samples.headers.compactDescription}
          eyebrow={samples.headers.eyebrow}
          size="compact"
          title={samples.headers.compactTitle}
        />
        <SectionHeader
          description={samples.headers.defaultDescription}
          eyebrow={samples.headers.eyebrow}
          title={samples.headers.defaultTitle}
        />
        <SectionHeader
          action={
            <Button size="sm" variant="outline">
              {samples.headers.largeAction}
            </Button>
          }
          description={samples.headers.largeDescription}
          eyebrow={samples.headers.eyebrow}
          size="lg"
          title={samples.headers.largeTitle}
        />
        <PageHeader
          description={samples.headers.pageDescription}
          eyebrow={samples.headers.pageEyebrow}
          title={samples.headers.pageTitle}
        />
      </div>
    ),
  },
];

export const STORY_GROUPS = [
  { items: foundations, label: groups.foundations },
  { items: components, label: groups.components },
  { items: patterns, label: groups.patterns },
];
