import { cn } from "@/lib/utils";

/** A row of mutually exclusive choices. */
export const Segmented = <Value extends string>({
  className,
  label,
  onChange,
  options,
  value,
}: {
  className?: string;
  label: string;
  onChange: (value: Value) => void;
  options: readonly { label: string; value: Value }[];
  value: Value;
}) => (
  <fieldset
    className={cn(
      "flex items-center gap-1 rounded-lg border bg-sunken p-1 text-sm",
      className
    )}
  >
    <legend className="sr-only">{label}</legend>
    {options.map((option) => (
      <button
        aria-pressed={option.value === value}
        className={cn(
          "h-9 flex-1 whitespace-nowrap rounded-md px-3 outline-none transition duration-fast focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-95",
          option.value === value
            ? "bg-[color-mix(in_oklab,var(--tone)_16%,var(--raised))] font-medium text-(--tone-ink) shadow-raised"
            : "text-muted-foreground hover:bg-fill-1 hover:text-foreground"
        )}
        key={option.value}
        onClick={() => onChange(option.value)}
        type="button"
      >
        {option.label}
      </button>
    ))}
  </fieldset>
);
