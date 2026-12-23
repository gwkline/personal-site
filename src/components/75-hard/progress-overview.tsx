import {
  Activity,
  BookOpen,
  Camera,
  Dumbbell,
  Footprints,
  GlassWater,
  Salad,
} from "lucide-react";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Grid } from "@/components/ui/grid";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { SectionHeader } from "@/components/ui/section-header";
import type { ChallengeDay } from "@/lib/hard75";
import {
  formatChallengeDate,
  getChallengeStats,
  getWeeklyMileage,
} from "@/lib/hard75";

const TASK_ICONS = {
  diet: Salad,
  outdoors: Footprints,
  progressPhoto: Camera,
  reading: BookOpen,
  water: GlassWater,
  workoutOne: Dumbbell,
  workoutTwo: Activity,
} as const;

export const ProgressOverview = ({ days }: { days: ChallengeDay[] }) => {
  const [mileageView, setMileageView] = useState<"daily" | "weekly">("daily");
  const stats = getChallengeStats(days);
  const mileageData =
    mileageView === "daily"
      ? days
          .filter((day) => !day.isFuture)
          .map(({ date, runMiles }) => ({
            label: formatChallengeDate(date),
            miles: runMiles ?? 0,
          }))
      : getWeeklyMileage(days).map(({ miles, week }) => ({
          label: week,
          miles,
        }));
  return (
    <section aria-labelledby="progress-title" className="space-y-5">
      <SectionHeader id="progress-title" title="Progress" />

      <Grid cols="2" gap="loose" className="lg:gap-12">
        <div className="flex min-w-0 flex-col border-t pt-5">
          <div className="mb-5 flex items-center justify-between gap-2">
            <h3 className="font-medium text-lg">Mileage</h3>
            <fieldset className="flex w-fit gap-1 rounded-lg bg-muted p-1">
              <legend className="sr-only">Mileage chart interval</legend>
              {(["daily", "weekly"] as const).map((view) => (
                <Button
                  aria-pressed={mileageView === view}
                  className="capitalize"
                  key={view}
                  onClick={() => setMileageView(view)}
                  size="xs"
                  variant={mileageView === view ? "secondary" : "ghost"}
                >
                  {view}
                </Button>
              ))}
            </fieldset>
          </div>
          <div className="relative min-h-48 grow">
            {stats.totalMiles === 0 ? (
              <p className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-muted-foreground">
                No runs logged
              </p>
            ) : null}
            <ChartContainer
              config={{
                miles: {
                  color: "var(--primary)",
                  label: "Miles",
                },
              }}
              initialDimension={{ height: 256, width: 360 }}
              className="absolute inset-0 size-full min-h-0"
              size="fill"
            >
              <AreaChart
                accessibilityLayer
                data={mileageData}
                margin={{ left: 8, right: 8, top: 8 }}
              >
                <defs>
                  <linearGradient id="miles-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="var(--color-miles)"
                      stopOpacity={0.4}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--color-miles)"
                      stopOpacity={0.05}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  axisLine={false}
                  dataKey="label"
                  interval="preserveStartEnd"
                  minTickGap={20}
                  padding={{ left: 20, right: 20 }}
                  tickLine={false}
                  tickMargin={10}
                />
                <YAxis hide domain={[0, "auto"]} />
                <ChartTooltip
                  content={<ChartTooltipContent />}
                  cursor={false}
                />
                <Area
                  dataKey="miles"
                  dot={false}
                  fill="url(#miles-fill)"
                  stroke={
                    stats.totalMiles ? "var(--color-miles)" : "var(--border)"
                  }
                  strokeWidth={2}
                  type="monotone"
                />
              </AreaChart>
            </ChartContainer>
          </div>
        </div>

        <div className="border-t pt-5">
          <div className="mb-5 flex min-h-8 items-center justify-between">
            <h3 className="font-medium text-lg">Requirements</h3>
            <span className="font-mono text-muted-foreground text-xs tabular-nums">
              {stats.completedRequirements} checks
            </span>
          </div>
          <div className="space-y-4">
            {stats.taskRates.map((task) => {
              const Icon = TASK_ICONS[task.key];
              return (
                <Progress
                  className="gap-2"
                  key={task.key}
                  value={task.percentage}
                >
                  <ProgressLabel className="flex items-center gap-2 text-xs">
                    <Icon className="size-3.5 text-muted-foreground" />
                    {task.shortLabel}
                  </ProgressLabel>
                  <ProgressValue className="font-mono text-xs">
                    {() => `${task.completed}/${stats.elapsedDays}`}
                  </ProgressValue>
                </Progress>
              );
            })}
          </div>
        </div>
      </Grid>
    </section>
  );
};
