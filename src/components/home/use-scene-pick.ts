import { useState } from "react";
import type { PointerEvent } from "react";

/**
 * Which part of a scene is lit: the one under a mouse, else the one last
 * clicked or tapped. Picking the pinned part again lets go of it.
 */
export const useScenePick = <T extends string>() => {
  const [hovered, setHovered] = useState<T | null>(null);
  const [pinned, setPinned] = useState<T | null>(null);
  return {
    active: hovered ?? pinned,
    pickProps: (part: T) => ({
      "aria-pressed": pinned === part,
      onClick: () => {
        // A keyboard pick must win over a mouse resting on another part.
        setHovered(null);
        setPinned(pinned === part ? null : part);
      },
      onPointerEnter: (event: PointerEvent) => {
        if (event.pointerType === "mouse") {
          setHovered(part);
        }
      },
      onPointerLeave: () => {
        setHovered(null);
      },
    }),
  };
};
