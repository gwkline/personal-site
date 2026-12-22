import { v } from "convex/values";

import { internal } from "./_generated/api";
import {
  action,
  internalMutation,
  internalQuery,
  query,
} from "./_generated/server";
import {
  CONTRIBUTIONS_QUERY,
  parseContributionsGraphql,
  parseContributionsHtml,
} from "./lib/contributions";
import type { ContributionCalendar } from "./lib/contributions";

const SNAPSHOT_KEY = "public-activity";
const DEFAULT_USERNAME = "gwkline";
const REFRESH_INTERVAL_MS = 60 * 60 * 1000;
const MAX_EVENTS = 8;
const MAX_REPOS = 5;
const USER_AGENT = "gavinkline.com";

interface GitHubApiEvent {
  created_at?: string;
  id?: string;
  payload?: Record<string, unknown>;
  repo?: { name?: string };
  type?: string;
}

interface GitHubApiRepo {
  archived?: boolean;
  description?: string | null;
  fork?: boolean;
  html_url?: string;
  language?: string | null;
  name?: string;
  pushed_at?: string;
  stargazers_count?: number;
}

interface EventSummary {
  createdAt: number;
  id: string;
  kind: string;
  message: string;
  repo: string;
}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};

const asString = (value: unknown): string | undefined =>
  typeof value === "string" && value.length > 0 ? value : undefined;

const asNumber = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;

const asArray = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : [];

const describePullRequest = (
  payload: Record<string, unknown>
): { kind: string; message: string } | null => {
  const pullRequest = asRecord(payload.pull_request);
  const number = asNumber(pullRequest.number);
  if (asString(payload.action) === "opened") {
    return { kind: "pr", message: `Opened pull request #${number}` };
  }
  if (asString(payload.action) === "closed") {
    return pullRequest.merged === true
      ? { kind: "merge", message: `Merged pull request #${number}` }
      : { kind: "pr", message: `Closed pull request #${number}` };
  }
  return null;
};

const describeEvent = (
  event: GitHubApiEvent
): { kind: string; message: string } | null => {
  const repo = asString(event.repo?.name);
  if (!repo) {
    return null;
  }
  const payload = asRecord(event.payload);
  switch (event.type) {
    case "PushEvent": {
      const commits =
        asArray(payload.commits).length || asNumber(payload.size) || 1;
      const branch = (asString(payload.ref) ?? "main").replace(
        "refs/heads/",
        ""
      );
      return {
        kind: "push",
        message: `Pushed ${commits} commit${commits === 1 ? "" : "s"} to ${branch}`,
      };
    }
    case "PullRequestEvent": {
      return describePullRequest(payload);
    }
    case "IssuesEvent": {
      if (asString(payload.action) !== "opened") {
        return null;
      }
      const issue = asRecord(payload.issue);
      return {
        kind: "issue",
        message: `Opened issue #${asNumber(issue.number)}`,
      };
    }
    case "ReleaseEvent": {
      const release = asRecord(payload.release);
      return {
        kind: "release",
        message: `Released ${
          asString(release.tag_name) ?? asString(release.name) ?? "a version"
        }`,
      };
    }
    case "CreateEvent": {
      const refType = asString(payload.ref_type);
      if (refType === "repository") {
        return { kind: "create", message: "Created a new repository" };
      }
      if (refType === "branch") {
        return {
          kind: "branch",
          message: `Created branch ${asString(payload.ref)}`,
        };
      }
      return null;
    }
    case "WatchEvent": {
      return { kind: "star", message: "Starred the repo" };
    }
    case "ForkEvent": {
      return { kind: "fork", message: "Forked the repo" };
    }
    case "PublicEvent": {
      return { kind: "open-source", message: "Open-sourced the repo" };
    }
    default: {
      return null;
    }
  }
};

const normalizeEvents = (payload: unknown): EventSummary[] => {
  const seen = new Set<string>();
  const summaries: EventSummary[] = [];
  for (const raw of asArray(payload)) {
    const event = asRecord(raw) as GitHubApiEvent;
    const described = describeEvent(event);
    const repo = asString(event.repo?.name);
    if (!described || !repo) {
      continue;
    }
    const id = asString(event.id) ?? `${repo}-${event.type}`;
    if (seen.has(id)) {
      continue;
    }
    seen.add(id);
    summaries.push({
      createdAt: Date.parse(event.created_at ?? "") || Date.now(),
      id,
      kind: described.kind,
      message: described.message,
      repo,
    });
    if (summaries.length >= MAX_EVENTS) {
      break;
    }
  }
  return summaries;
};

const normalizeRepos = (payload: unknown) => {
  const repos = asArray(payload)
    .map((raw) => asRecord(raw) as GitHubApiRepo)
    .filter((repo) => repo.fork !== true && repo.archived !== true)
    .filter((repo) => Boolean(asString(repo.name) && asString(repo.html_url)))
    .toSorted(
      (a, b) => Date.parse(b.pushed_at ?? "") - Date.parse(a.pushed_at ?? "")
    )
    .slice(0, MAX_REPOS);

  return repos.map((repo) => ({
    description: asString(repo.description ?? undefined),
    language: asString(repo.language ?? undefined),
    name: asString(repo.name) ?? "",
    pushedAt: Date.parse(repo.pushed_at ?? "") || Date.now(),
    stars: asNumber(repo.stargazers_count) ?? 0,
    url: asString(repo.html_url) ?? "",
  }));
};

export const getFetchedAt = internalQuery({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("githubSnapshots")
      .withIndex("by_key", (q) => q.eq("key", SNAPSHOT_KEY))
      .unique();
    // A snapshot from before the contribution calendar was stored is refreshed
    // right away rather than at its next hourly turn.
    return existing?.contributions ? existing.fetchedAt : null;
  },
});

const fetchJson = async (url: string, init: RequestInit): Promise<unknown> => {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new Error(`GitHub responded ${response.status} for ${url}`);
  }
  return response.json();
};

/**
 * The contribution calendar is not in the REST API. With a token it comes from
 * GraphQL (which also counts private work when the token's owner allows it);
 * without one it is read from the public profile calendar.
 */
const fetchContributions = async (
  username: string,
  token: string | undefined
): Promise<ContributionCalendar> => {
  let calendar: ContributionCalendar | null = null;
  if (token) {
    calendar = parseContributionsGraphql(
      await fetchJson("https://api.github.com/graphql", {
        body: JSON.stringify({
          query: CONTRIBUTIONS_QUERY,
          variables: { login: username },
        }),
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "User-Agent": USER_AGENT,
        },
        method: "POST",
      })
    );
  } else {
    const response = await fetch(
      `https://github.com/users/${encodeURIComponent(username)}/contributions`,
      { headers: { "User-Agent": USER_AGENT } }
    );
    if (!response.ok) {
      throw new Error(`GitHub contributions responded ${response.status}`);
    }
    calendar = parseContributionsHtml(await response.text());
  }
  if (!calendar) {
    throw new Error("GitHub contribution calendar could not be read");
  }
  return calendar;
};

const settledValue = <T>(result: PromiseSettledResult<T>): T | undefined =>
  result.status === "fulfilled" ? result.value : undefined;

export const sync = action({
  args: {},
  handler: async (ctx) => {
    const fetchedAt = await ctx.runQuery(internal.github.getFetchedAt);
    if (fetchedAt !== null && Date.now() - fetchedAt < REFRESH_INTERVAL_MS) {
      return;
    }

    const username = process.env.GITHUB_USERNAME?.trim() || DEFAULT_USERNAME;
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": USER_AGENT,
      "X-GitHub-Api-Version": "2022-11-28",
    };
    const token = process.env.GITHUB_TOKEN?.trim() || undefined;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const user = `https://api.github.com/users/${encodeURIComponent(username)}`;
    // Each source is stored on its own, so one failing (a rate-limited REST
    // call, say) never blanks the parts of the page fed by the others.
    const [events, repos, contributions] = await Promise.allSettled([
      fetchJson(`${user}/events/public?per_page=30`, { headers }),
      fetchJson(`${user}/repos?sort=pushed&per_page=100`, { headers }),
      fetchContributions(username, token),
    ]);
    const failures = [events, repos, contributions].flatMap((result) =>
      result.status === "rejected" ? [String(result.reason)] : []
    );
    if (failures.length === 3) {
      throw new Error(`GitHub sync failed: ${failures.join("; ")}`);
    }

    const eventsPayload = settledValue(events);
    const reposPayload = settledValue(repos);
    await ctx.runMutation(internal.github.storeSnapshot, {
      contributions: settledValue(contributions),
      events:
        eventsPayload === undefined
          ? undefined
          : normalizeEvents(eventsPayload),
      // A partial sync keeps its old timestamp so the next visit retries it.
      fetchedAt: failures.length === 0 ? Date.now() : undefined,
      key: SNAPSHOT_KEY,
      repos:
        reposPayload === undefined ? undefined : normalizeRepos(reposPayload),
    });
    if (failures.length > 0) {
      throw new Error(`GitHub sync was partial: ${failures.join("; ")}`);
    }
  },
});

const contributionsValidator = v.object({
  counts: v.array(v.number()),
  start: v.string(),
  total: v.number(),
});

export const storeSnapshot = internalMutation({
  args: {
    contributions: v.optional(contributionsValidator),
    events: v.optional(
      v.array(
        v.object({
          createdAt: v.number(),
          id: v.string(),
          kind: v.string(),
          message: v.string(),
          repo: v.string(),
        })
      )
    ),
    fetchedAt: v.optional(v.number()),
    key: v.string(),
    repos: v.optional(
      v.array(
        v.object({
          description: v.optional(v.string()),
          language: v.optional(v.string()),
          name: v.string(),
          pushedAt: v.number(),
          stars: v.number(),
          url: v.string(),
        })
      )
    ),
  },
  handler: async (ctx, { key, ...fields }) => {
    const update = Object.fromEntries(
      Object.entries(fields).filter(([, value]) => value !== undefined)
    ) as typeof fields;
    const existing = await ctx.db
      .query("githubSnapshots")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, update);
      return;
    }
    await ctx.db.insert("githubSnapshots", {
      events: [],
      // Never synced in full: 0 reads as stale, so the next visit retries.
      fetchedAt: 0,
      repos: [],
      ...update,
      key,
    });
  },
});

export const getSnapshot = query({
  args: {},
  handler: (ctx) =>
    ctx.db
      .query("githubSnapshots")
      .withIndex("by_key", (q) => q.eq("key", SNAPSHOT_KEY))
      .unique(),
});
