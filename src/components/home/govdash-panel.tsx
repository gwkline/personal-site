import { cn } from "@/lib/utils";

/** One line saying what just happened, with the control that changes it. */
export const PanelHeader = ({
  action,
  children,
}: {
  action: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="flex min-h-10 items-center justify-between gap-4">
    <p aria-live="polite" className="text-pretty text-sm sm:text-base">
      {children}
    </p>
    {action}
  </div>
);

export const PanelButton = ({
  className,
  ...props
}: React.ComponentProps<"button">) => (
  <button
    className={cn(
      "shrink-0 cursor-pointer rounded-md bg-info px-3 py-2 font-medium text-info-foreground text-sm outline-ring outline-offset-2 transition-[scale,background-color] duration-fast hover:bg-info/85 focus-visible:outline-2 active:scale-97",
      className
    )}
    type="button"
    {...props}
  />
);

export const delayed = (ms: number) =>
  ({ "--delay": `${ms}ms` }) as React.CSSProperties;
