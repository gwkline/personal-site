import { useAction, useQuery } from "convex/react";
import { useEffect, useState } from "react";

import { api } from "../../../convex/_generated/api";

// Must match REFRESH_INTERVAL_MS in convex/github.ts.
const SNAPSHOT_TTL_MS = 60 * 60 * 1000;
const SYNC_RETRY_BASE_MS = 15_000;
const SYNC_RETRY_MAX_MS = 5 * 60_000;

const syncRetryDelayMs = (attempt: number): number =>
  Math.min(SYNC_RETRY_BASE_MS * 2 ** attempt, SYNC_RETRY_MAX_MS);

/**
 * The cached GitHub snapshot: `undefined` while loading, `null` before the
 * first sync. Call it once per page; it also asks for a refresh when the
 * snapshot is missing, stale, or predates the contribution calendar.
 */
export const useGitHubSnapshot = () => {
  const snapshot = useQuery(api.github.getSnapshot);
  const sync = useAction(api.github.sync);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (snapshot === undefined) {
      return;
    }
    // The hourly cron is the primary refresher; this keeps the page alive for
    // visitors when the cron has not run (or failed) recently.
    const isFresh =
      snapshot !== null &&
      snapshot.contributions !== undefined &&
      Date.now() - snapshot.fetchedAt < SNAPSHOT_TTL_MS;
    if (isFresh) {
      return;
    }
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const run = async () => {
      try {
        await sync();
      } catch {
        if (!cancelled) {
          retryTimer = setTimeout(() => {
            setAttempt((value) => value + 1);
          }, syncRetryDelayMs(attempt));
        }
      }
    };
    void run();
    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
    };
  }, [snapshot, sync, attempt]);

  return snapshot;
};

export type GitHubSnapshot = NonNullable<ReturnType<typeof useGitHubSnapshot>>;
