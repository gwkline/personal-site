import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Box,
  Download,
  Mail,
  MoveHorizontal,
} from "lucide-react";
import type { PointerEvent } from "react";
import { useState } from "react";

import { pageTitleVariants } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { ABOUT_COPY, SITE_META } from "@/content/copy";

// A ten-diamond pocket. Alternate rows are half a diamond narrower;
// the center strings sag farther than the ones tied to the sidewalls.
const pocket = Array.from({ length: 25 }, (_, row) => {
  const t = row / 24;
  const s = 1 - t;
  // Follow the cubic Bézier on the inside of the rail.
  const width =
    114 * s ** 3 + 3 * 116 * s * s * t + 3 * 30 * s * t * t + 19 * t ** 3;
  const y =
    6 * s ** 3 + 3 * 135 * s * s * t + 3 * 219 * s * t * t + 312 * t ** 3;
  return Array.from({ length: 11 - (row % 2) }, (_cell, column) => {
    const u = (column + (row % 2) / 2 - 5) / 5;
    const bow = -7 * s + 20 * Math.sin(t * Math.PI);
    return `${(width * u).toFixed(2)},${(y + bow * (1 - u * u)).toFixed(2)}`;
  });
});

const webbing = pocket
  .slice(1)
  .map((row, i) => {
    const [wide, narrow] = i % 2 ? [row, pocket[i]] : [pocket[i], row];
    return `M${narrow.map((p, j) => `${wide[j]} ${p}`).join(" ")} ${wide.at(-1)}`;
  })
  .join(" ");

const vertices = pocket.flat();
const nodes = vertices.map((point) => `M${point}h0`).join("");
// Each narrow row connects twice per vertex to each adjacent wide row.
const edges = pocket.filter((_, i) => i % 2).flat().length * 4;

const rim =
  "M-35 328 C-32 200 -120 145 -127 10 Q-130 -19 -102 -21 Q0 -35 102 -21 Q130 -19 127 10 C120 145 32 200 35 328 Q0 354 -35 328Z";
const rail =
  "M-19 340 L-19 312 C-30 219 -116 135 -114 6 Q-114 -8 -99 -7 Q0 -21 99 -7 Q114 -8 114 6 C116 135 30 219 19 312 L19 340Z";

const LacrosseHead = ({ wire }: { wire: boolean }) => (
  <svg
    aria-hidden="true"
    className="w-full motion-reduce:[--tilt-x:0] motion-reduce:[--tilt-y:0]"
    viewBox="0 0 580 440"
    fill="none"
  >
    <defs>
      <pattern
        id="draft-grid"
        width="24"
        height="24"
        patternUnits="userSpaceOnUse"
      >
        <path d="M24 0H0V24" className="stroke-info/30 dark:stroke-info/45" />
      </pattern>
      <radialGradient id="draft-fade">
        <stop offset=".2" className="[stop-color:var(--foreground)]" />
        <stop offset="1" stopOpacity="0" />
      </radialGradient>
      <mask id="draft-mask" className="[mask-type:alpha]">
        <rect width="580" height="440" fill="url(#draft-fade)" />
      </mask>
      <linearGradient id="frame" x2="1" y2="0.2">
        <stop className="[stop-color:var(--destructive)]" />
        <stop offset=".3" className="[stop-color:var(--primary)]" />
        <stop offset=".48" className="[stop-color:var(--warning)]" />
        <stop offset=".55" className="[stop-color:var(--primary)]" />
        <stop offset="1" className="[stop-color:var(--destructive)]" />
      </linearGradient>
      <linearGradient id="shaft">
        <stop className="[stop-color:var(--muted-foreground)]" />
        <stop offset=".4" className="[stop-color:var(--foreground)]" />
        <stop offset=".45" className="[stop-color:var(--muted-foreground)]" />
        <stop offset="1" className="[stop-color:var(--secondary)]" />
      </linearGradient>
      <linearGradient
        id="shaft-fade"
        gradientUnits="userSpaceOnUse"
        x1="0"
        x2="0"
        y1="380"
        y2="404"
      >
        <stop className="[stop-color:var(--foreground)]" />
        <stop offset="1" stopOpacity="0" />
      </linearGradient>
      <mask id="shaft-mask" className="[mask-type:alpha]">
        <rect x="-18" y="331" width="36" height="230" fill="url(#shaft-fade)" />
      </mask>
      <radialGradient id="backlight">
        <stop
          className={
            wire ? "[stop-color:var(--info)]" : "[stop-color:var(--primary)]"
          }
          stopOpacity=".25"
        />
        <stop offset="1" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect
      width="580"
      height="440"
      fill="url(#draft-grid)"
      mask="url(#draft-mask)"
      opacity={wire ? 1 : 0.6}
    />
    <rect
      width="580"
      height="440"
      fill="url(#backlight)"
      className="opacity-20 dark:opacity-100"
    />
    <g
      className="origin-center transition-transform duration-base ease-out"
      style={{
        transform:
          "perspective(1050px) rotateX(calc(var(--tilt-y,0) * -10deg)) rotateY(calc(var(--tilt-x,0) * 16deg)) rotateZ(calc(var(--tilt-x,0) * 3deg))",
      }}
    >
      <g transform="translate(376 104) rotate(37)" strokeLinejoin="round">
        <g mask="url(#shaft-mask)">
          <path
            d="M-16 332V560H16V332Z"
            fill={wire ? "none" : "url(#shaft)"}
            className="stroke-foreground/60"
          />
          <path d="M-6 347V560M8 347V560" className="stroke-foreground/30" />
        </g>
        <path
          d={`${rim} ${rail}`}
          fillRule="evenodd"
          style={{
            transform:
              "translate(calc(-4px - var(--tilt-x,0) * 4px), calc(6px - var(--tilt-y,0) * 4px))",
          }}
          className={`transition-transform duration-base ease-out ${wire ? "stroke-info" : "fill-destructive stroke-destructive"}`}
        />
        <path
          d={`${rim} ${rail}`}
          fill={wire ? "none" : "url(#frame)"}
          fillRule="evenodd"
          className="stroke-foreground/75"
        />
        <path
          d="M-35 318L-20 349V377H20V349L35 318Q0 336 -35 318Z"
          fill={wire ? "none" : "url(#frame)"}
          className="stroke-foreground/75"
        />
        <path
          d="M-18 366H18M-18 371H18M-29 331L0 343L29 331"
          className="stroke-background/70"
          strokeWidth="3"
        />
        <circle cy="354" r="4" className="fill-background stroke-foreground" />
        <path
          d={webbing}
          className={
            wire ? "stroke-info" : "stroke-primary dark:stroke-warning/85"
          }
          strokeWidth={wire ? 1 : 2.25}
        />
        {[1, -1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            {pocket
              .filter((_, i) => i % 2 === 0)
              .map(([point]) => (
                <g key={point} transform={`translate(${point})`}>
                  <circle
                    cx="-7"
                    r="4"
                    className={wire ? "stroke-info" : "fill-background"}
                  />
                  <path
                    d="M-8 0L0 -3L3 2L-8 1"
                    className="stroke-foreground"
                    strokeWidth={wire ? 1 : 2}
                  />
                </g>
              ))}
          </g>
        ))}
        {pocket[0].map((p) => (
          <path
            key={p}
            transform={`translate(${p})`}
            d="M-4 0L-5 -20H4L3 0"
            className="stroke-foreground"
            strokeWidth={wire ? 1 : 3}
          />
        ))}
        {wire ? (
          <g className="stroke-foreground/75">
            <path d={nodes} strokeLinecap="round" strokeWidth="3" />
            <path
              strokeDasharray="5 5"
              d="M0 -100V540 M-300 0H300M-300 308H300M-127 -100V440M127 -100V440"
            />
            <path d="M-127 10L-120 145M-35 328L-32 200M127 10L120 145M35 328L32 200" />
            {["-120 145", "-32 200", "120 145", "32 200"].map((point) => (
              <circle
                key={point}
                transform={`translate(${point})`}
                r="4"
                className="fill-primary"
              />
            ))}
          </g>
        ) : (
          [4, 6, 8].map((row) => (
            <g key={row}>
              <polyline
                points={pocket[row].join(" ")}
                className="stroke-background"
                strokeWidth="9"
              />
              <polyline
                points={pocket[row].join(" ")}
                className="stroke-foreground"
                strokeWidth="7"
              />
              <polyline
                points={pocket[row].join(" ")}
                className="stroke-muted-foreground/70"
                strokeWidth="7"
                strokeDasharray="1.5 4"
              />
            </g>
          ))
        )}
      </g>
    </g>
  </svg>
);

const tiltStick = ({
  currentTarget,
  clientX,
  clientY,
  pointerId,
}: PointerEvent<HTMLDivElement>) => {
  const { left, top, width, height } = currentTarget.getBoundingClientRect();
  const strength = currentTarget.hasPointerCapture(pointerId) ? 1.25 : 0.7;
  const tilt = (fraction: number) =>
    strength * Math.max(-1, Math.min(1, fraction * 2 - 1));
  currentTarget.style.setProperty(
    "--tilt-x",
    String(tilt((clientX - left) / width))
  );
  currentTarget.style.setProperty(
    "--tilt-y",
    String(tilt((clientY - top) / height))
  );
};

const resetStick = ({ currentTarget }: PointerEvent<HTMLDivElement>) => {
  currentTarget.style.removeProperty("--tilt-x");
  currentTarget.style.removeProperty("--tilt-y");
};

const StickStudy = () => {
  const [wire, setWire] = useState(false);
  return (
    <figure className="relative isolate">
      <div
        className="select-none motion-safe:cursor-grab motion-safe:touch-pan-y motion-safe:touch-pinch-zoom motion-safe:active:cursor-grabbing"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          tiltStick(event);
        }}
        onPointerMove={tiltStick}
        onLostPointerCapture={resetStick}
        onPointerLeave={resetStick}
      >
        <LacrosseHead wire={wire} />
      </div>
      <figcaption className="pointer-events-none absolute inset-0 flex items-end justify-between sm:inset-4">
        <span className="self-start font-mono text-micro text-foreground/80 sm:text-xs">
          {wire ? (
            <span className="grid gap-0.5">
              <span className="text-info">
                {ABOUT_COPY.stickStudy.meshLabel}
              </span>
              <span>
                {vertices.length} {ABOUT_COPY.stickStudy.verticesLabel}
              </span>
              <span>
                {edges} {ABOUT_COPY.stickStudy.edgesLabel}
              </span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 motion-reduce:hidden">
              <MoveHorizontal className="size-3.5" />{" "}
              {ABOUT_COPY.stickStudy.dragHint}
            </span>
          )}
        </span>
        <Button
          variant="outline"
          className="pointer-events-auto border-foreground/25 bg-background aria-pressed:border-info aria-pressed:bg-info/10 aria-pressed:text-foreground"
          aria-pressed={wire}
          onClick={() => setWire(!wire)}
        >
          <Box className="transition-transform duration-slow ease-glide motion-safe:group-aria-pressed/button:rotate-90" />{" "}
          {ABOUT_COPY.stickStudy.wireframeLabel}
        </Button>
      </figcaption>
    </figure>
  );
};

const EditorialLink = ({
  to,
  children,
}: {
  to: "/work" | "/playground";
  children: string;
}) => (
  <Link
    to={to}
    className="group relative mt-4 inline-flex items-center gap-1 font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-base after:ease-out hover:text-info hover:after:scale-x-100 focus-visible:text-info focus-visible:after:scale-x-100"
  >
    {children}
    <ArrowUpRight className="size-4 transition-transform duration-base ease-glide motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
  </Link>
);

const AboutPage = () => (
  <div className="mx-auto max-w-6xl">
    <header
      className="grid scroll-mt-24 items-center gap-9 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16"
      id="background"
    >
      <div>
        <h1 className={pageTitleVariants({ size: "lg" })}>
          {ABOUT_COPY.title}
        </h1>
        <p className="mt-6 max-w-xl text-xl text-pretty leading-relaxed sm:text-2xl">
          {ABOUT_COPY.lead}
        </p>
        <p className="mt-4 max-w-lg text-pretty text-muted-foreground leading-relaxed sm:text-lg">
          {ABOUT_COPY.sublead}
        </p>
        <div className="mt-7 flex flex-wrap gap-2">
          <Button
            nativeButton={false}
            render={
              <a
                aria-label={ABOUT_COPY.actions.email}
                href={SITE_META.links.email}
              />
            }
            size="lg"
          >
            <Mail /> {ABOUT_COPY.actions.email}
          </Button>
          <Button
            nativeButton={false}
            render={
              <a
                aria-label={ABOUT_COPY.actions.resume}
                download
                href={SITE_META.links.resume}
              />
            }
            variant="outline"
            size="lg"
          >
            <Download /> {ABOUT_COPY.actions.resume}
          </Button>
        </div>
      </div>
      <StickStudy />
    </header>
    <div className="mt-12 grid gap-10 border-t pt-8 sm:mt-16 sm:pt-10 md:grid-cols-2 lg:gap-20">
      <section id="working-style" className="scroll-mt-24">
        <h2 className="text-2xl font-medium sm:text-3xl">
          {ABOUT_COPY.sections.workingStyle.heading}
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground leading-relaxed sm:text-lg">
          {ABOUT_COPY.sections.workingStyle.body}
        </p>
        <EditorialLink to="/work">
          {ABOUT_COPY.sections.workingStyle.linkLabel}
        </EditorialLink>
      </section>
      <section id="toolkit" className="scroll-mt-24">
        <h2 className="text-2xl font-medium sm:text-3xl">
          {ABOUT_COPY.sections.toolkit.heading}
        </h2>
        <p className="mt-3 text-pretty text-muted-foreground leading-relaxed sm:text-lg">
          {ABOUT_COPY.sections.toolkit.body}
        </p>
        <EditorialLink to="/playground">
          {ABOUT_COPY.sections.toolkit.linkLabel}
        </EditorialLink>
      </section>
    </div>
  </div>
);

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      { title: ABOUT_COPY.meta.title },
      {
        content: ABOUT_COPY.meta.description,
        name: "description",
      },
    ],
  }),
});
