import { useEffect, useRef } from "react";

import { SPRITE_BLOCKS, startBall } from "@/components/home/ball-physics";
import type { TowerHandle } from "@/components/home/commit-tower";

/**
 * A lacrosse ball in the tower's dither, lying on the tower's ground until it
 * is thrown. Fills the nearest positioned ancestor, which it bounces inside.
 */
export const LacrosseBall = ({
  onEngage,
  tower,
}: {
  onEngage?: () => void;
  tower: React.RefObject<TowerHandle | null>;
}) => {
  const ball = useRef<HTMLButtonElement>(null);
  const sprite = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (ball.current && sprite.current && overlay.current) {
      return startBall(ball.current, sprite.current, overlay.current, tower);
    }
  }, [tower]);

  return (
    <>
      <canvas
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 size-full [image-rendering:pixelated]"
        ref={overlay}
      />
      <button
        aria-label="Throw the lacrosse ball"
        className="absolute top-0 left-0 z-30 size-8 cursor-grab touch-none rounded-full opacity-0 outline-ring outline-offset-3 before:pointer-events-none before:absolute before:-inset-1 before:scale-75 before:rounded-full before:border before:border-foreground/40 before:opacity-0 before:transition-[opacity,scale] before:duration-fast after:absolute after:-inset-2 hover:before:scale-100 hover:before:opacity-100 focus-visible:outline-2 active:cursor-grabbing active:before:scale-110 active:before:opacity-0"
        data-testid="lacrosse-ball"
        inert
        onKeyDown={onEngage}
        onPointerDown={onEngage}
        ref={ball}
        type="button"
      >
        <canvas
          className="block size-full [image-rendering:pixelated]"
          height={SPRITE_BLOCKS}
          ref={sprite}
          width={SPRITE_BLOCKS}
        />
      </button>
    </>
  );
};
