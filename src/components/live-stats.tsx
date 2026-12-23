import { useMutation, useQuery } from "convex/react";
import { useRef, useEffect } from "react";

import { useCommentSidebar } from "@/components/comments-sidebar";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { api } from "../../convex/_generated/api";

const generateSessionId = () => {
  const stored = localStorage.getItem("session-id");
  if (stored) {
    return stored;
  }
  const id = crypto.randomUUID();
  localStorage.setItem("session-id", id);
  return id;
};
/** Heartbeat for the whole app; mounted once so routes without a footer count. */
export const PresenceHeartbeat = () => {
  const heartbeat = useMutation(api.presence.heartbeat);
  const sessionIdRef = useRef<string | null>(null);
  useEffect(() => {
    sessionIdRef.current = generateSessionId();
    // Initial heartbeat
    heartbeat({ sessionId: sessionIdRef.current });
    // Send heartbeat every 15 seconds
    const interval = setInterval(() => {
      if (sessionIdRef.current) {
        heartbeat({ sessionId: sessionIdRef.current });
      }
    }, 15_000);
    return () => clearInterval(interval);
  }, [heartbeat]);
  return null;
};
const Count = ({ children }: { children: number }) => (
  <span className="font-mono text-foreground tabular-nums">{children}</span>
);
export const LiveStats = () => {
  const stats = useQuery(api.presence.getStats);
  const recentComments = useQuery(api.comments.listRecent, { limit: 5 });
  const { toggle, isOpen } = useCommentSidebar();
  const commentCount = recentComments?.length ?? 0;
  return (
    <div
      className="flex flex-wrap items-center gap-x-5 gap-y-2 text-muted-foreground text-xs"
      data-testid="live-stats-nav"
    >
      <Tooltip>
        <TooltipTrigger
          render={<div className="flex cursor-help items-center gap-1.5" />}
        >
          <span
            aria-hidden="true"
            className="mr-0.5 size-1.5 rounded-full bg-primary"
          />
          <Count>{stats?.activeUsers ?? 0}</Count>
          online
        </TooltipTrigger>
        <TooltipContent>Users active in the last 30 seconds</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={<div className="flex cursor-help items-center gap-1.5" />}
        >
          <Count>{stats?.totalSessions ?? 0}</Count>
          visitors
        </TooltipTrigger>
        <TooltipContent>Total unique sessions all-time</TooltipContent>
      </Tooltip>

      <Button
        aria-expanded={isOpen}
        className="-mx-2.5 font-normal"
        onClick={toggle}
        size="sm"
        variant="ghost"
      >
        <span className="flex items-center gap-1.5 text-xs">
          <Count>{commentCount}</Count>
          {commentCount === 1 ? "comment" : "comments"}
        </span>
      </Button>
    </div>
  );
};
